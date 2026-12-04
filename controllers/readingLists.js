const jwt = require('jsonwebtoken')
const router = require('express').Router()
const { SECRET } = require('../util/config')
const { ReadingList, User, Blog } = require('../models')

const tokenExtractor = (req, res, next) => {
  const authorization = req.get('authorization')
  if (authorization && authorization.toLowerCase().startsWith('bearer ')) {
    try {
      req.decodedToken = jwt.verify(authorization.substring(7), SECRET)
    } catch {
      return res.status(401).json({ error: 'token invalid' })
    }
  } else {
    return res.status(401).json({ error: 'token missing' })
  }
  next()
}

router.post('/', async (req, res, next) => {
  try {
    const { blogId, userId } = req.body

    if (!blogId || !userId) {
      return res.status(400).json({ error: ['blogId and userId are required'] })
    }

    const user = await User.findByPk(userId)
    if (!user) {
      return res.status(404).json({ error: ['user not found'] })
    }

    const blog = await Blog.findByPk(blogId)
    if (!blog) {
      return res.status(404).json({ error: ['blog not found'] })
    }

    const reading = await ReadingList.create({
      userId,
      blogId
    })

    return res.status(201).json(reading)
  } catch (error) {
    next(error)
  }
})

router.put('/:id', tokenExtractor, async (req, res, next) => {
  try {
    const user = await User.findByPk(req.decodedToken.id)
    if (!user) {
      return res.status(401).json({ error: 'user not found' })
    }

    const readingList = await ReadingList.findByPk(req.params.id)
    if (!readingList) {
      return res.status(404).json({ error: ['reading list entry not found'] })
    }

    if (readingList.userId !== user.id) {
      return res.status(403).json({ error: 'only the owner can update this reading list item' })
    }

    if (typeof req.body.read !== 'boolean') {
      return res.status(400).json({ error: ['read must be a boolean'] })
    }

    readingList.read = req.body.read
    await readingList.save()

    return res.json(readingList)
  } catch (error) {
    next(error)
  }
})

module.exports = router