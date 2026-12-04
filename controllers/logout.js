const jwt = require('jsonwebtoken')
const router = require('express').Router()
const { SECRET } = require('../util/config')
const { Session } = require('../models')

const getTokenFrom = (req) => {
  const authorization = req.get('authorization')
  if (authorization && authorization.toLowerCase().startsWith('bearer ')) {
    return authorization.substring(7)
  }
  return null
}

router.delete('/', async (req, res, next) => {
  try {
    const token = getTokenFrom(req)

    if (!token) {
      return res.status(401).json({ error: 'token missing' })
    }

    jwt.verify(token, SECRET)

    await Session.destroy({
      where: { token }
    })

    return res.status(204).end()
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ error: 'token invalid' })
    }
    next(error)
  }
})

module.exports = router