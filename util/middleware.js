const jwt = require('jsonwebtoken')
const { SECRET } = require('./config')
const { Session, User } = require('../models')

const tokenExtractor = async (req, res, next) => {
  const authorization = req.get('authorization')
  if (!authorization || !authorization.toLowerCase().startsWith('bearer ')) {
    return res.status(401).json({ error: 'token missing' })
  }

  const token = authorization.substring(7)

  try {
    const decodedToken = jwt.verify(token, SECRET)
    if (!decodedToken.id) {
      return res.status(401).json({ error: 'token invalid' })
    }

    const session = await Session.findOne({ where: { token } })
    if (!session) {
      return res.status(401).json({ error: 'session expired or invalid' })
    }

    const user = await User.findByPk(decodedToken.id)
    if (!user || user.disabled) {
      return res.status(401).json({ error: 'user disabled or not found' })
    }

    req.decodedToken = decodedToken
    req.user = user
    next()
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ error: 'token invalid' })
    }
    next(error)
  }
}

const errorHandler = (error, req, res, next) => {
  console.error(error.name, error.message)

  if (
    error.name === 'SequelizeValidationError' ||
    error.name === 'SequelizeDatabaseError' ||
    error.name === 'SequelizeUniqueConstraintError'
  ) {
    const messages = Array.isArray(error.errors) && error.errors.length > 0
      ? error.errors.map((e) => e.message)
      : [error.message]
    return res.status(400).json({ error: messages })
  }

  return res.status(500).json({ error: ['Internal server error'] })
}

module.exports = {
  tokenExtractor,
  errorHandler
}