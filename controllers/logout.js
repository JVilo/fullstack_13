const router = require('express').Router()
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

    await Session.destroy({
      where: { token }
    })

    return res.status(204).end()
  } catch (error) {
    next(error)
  }
})

module.exports = router