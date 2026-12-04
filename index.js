const express = require('express')
const app = express()

const { PORT } = require('./util/config')
const { connectToDatabase, runMigrations } = require('./util/db')
const { errorHandler } = require('./util/middleware')
const blogsRouter = require('./controllers/blogs')
const usersRouter = require('./controllers/users')
const loginRouter = require('./controllers/login')
const logoutRouter = require('./controllers/logout')
const authorsRouter = require('./controllers/authors')
const resetRouter = require('./controllers/reset')
const readingListsRouter = require('./controllers/readingLists')

app.use(express.json())

app.get('/', (req, res) => {
  res.sendStatus(200)
})

app.use('/api/blogs', blogsRouter)
app.use('/api/users', usersRouter)
app.use('/api/authors', authorsRouter)
app.use('/api/login', loginRouter)
app.use('/api/logout', logoutRouter)
app.use('/api/reset', resetRouter)
app.use('/api/readinglists', readingListsRouter)
app.use(errorHandler)

const start = async () => {
  await connectToDatabase()
  await runMigrations()
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`)
  })
}

start()