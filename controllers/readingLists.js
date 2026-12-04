const router = require('express').Router()
const { ReadingList, User, Blog } = require('../models')
const { tokenExtractor } = require('../util/middleware')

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
    const readingList = await ReadingList.findByPk(req.params.id)
    if (!readingList) {
      return res.status(404).json({ error: ['reading list entry not found'] })
    }

    if (readingList.userId !== req.user.id) {
      return res.status(401).json({ error: 'only the owner can update this reading list item' })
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