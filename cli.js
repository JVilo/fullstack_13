require('dotenv').config()
const { Sequelize, QueryTypes } = require('sequelize')

const sequelize = new Sequelize(process.env.DATABASE_URL, {
  dialect: 'postgres'
})

const main = async () => {
  try {
    await sequelize.authenticate()
    const blogs = await sequelize.query('SELECT * FROM blogs', {
      type: QueryTypes.SELECT
    })

    for (const blog of blogs) {
      const author = blog.author || 'Unknown author'
      console.log(`${author}: '${blog.title}', ${blog.likes} likes`)
    }

    await sequelize.close()
  } catch (error) {
    console.error('Unable to connect to the database:', error)
  }
}

main()