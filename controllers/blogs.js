const jwt = require('jsonwebtoken')
const router = require('express').Router()
const { Op } = require('sequelize')

const { SECRET } = require('../util/config')
const { Blog, User } = require('../models')

const getTokenFrom = (req) => {
  const authorization = req.get('authorization')
  if (authorization && authorization.toLowerCase().startsWith('bearer ')) {
    return authorization.substring(7)
  }
  return null
}

const blogFinder = async (req, res, next) => {
  try {
    req.blog = await Blog.findByPk(req.params.id)
    if (!req.blog) {
      return res.status(404).end()
    }
    next()
  } catch (error) {
    next(error)
  }
}


router.get('/', async (req, res, next) => {
  try {
    const where = {}

    if (req.query.search) {
      where[Op.or] = [
        {
          title: {
            [Op.iLike]: `%${req.query.search}%`
          }
        },
        {
          author: {
            [Op.iLike]: `%${req.query.search}%`
          }
        }
      ]
    }

    const blogs = await Blog.findAll({
      attributes: { exclude: ['userId'] },
      include: {
        model: User,
        attributes: ['id', 'username', 'name']
      },
      where,
      order: [['likes', 'DESC']]
    })
    res.json(blogs)
  } catch (error) {
    next(error)
  }
})

router.post('/', async (req, res, next) => {
  try {
    const token = getTokenFrom(req)
    if (!token) {
      return res.status(401).json({ error: 'token missing' })
    }

    const decodedToken = jwt.verify(token, SECRET)
    if (!decodedToken.id) {
      return res.status(401).json({ error: 'token invalid' })
    }

    const user = await User.findByPk(decodedToken.id)
    if (!user) {
      return res.status(401).json({ error: 'user not found' })
    }

    const blog = await Blog.create({
      ...req.body,
      userId: user.id
    })

    return res.status(201).json(blog)
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ error: 'token invalid' })
    }
    next(error)
  }
})

router.delete('/:id', blogFinder, async (req, res, next) => {
  try {
    const token = getTokenFrom(req)
    if (!token) {
      return res.status(401).json({ error: 'token missing' })
    }

    const decodedToken = jwt.verify(token, SECRET)
    if (!decodedToken.id) {
      return res.status(401).json({ error: 'token invalid' })
    }

    const user = await User.findByPk(decodedToken.id)
    if (!user) {
      return res.status(401).json({ error: 'user not found' })
    }

    if (req.blog.userId !== user.id) {
      return res.status(403).json({ error: 'only the creator can delete a blog' })
    }

    await req.blog.destroy()
    res.status(204).end()
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ error: 'token invalid' })
    }
    next(error)
  }
})

router.put('/:id', blogFinder, async (req, res, next) => {
  try {
    if (req.body.likes !== undefined) {
      req.blog.likes = req.body.likes
    }
    if (req.body.year !== undefined) {
      req.blog.year = req.body.year
    }
    await req.blog.save()
    res.json(req.blog)
  } catch (error) {
    next(error)
  }
})

module.exports = router