const { Model, DataTypes } = require('sequelize')
const { sequelize } = require('../util/db')

const currentYear = new Date().getFullYear()

class Blog extends Model {}

Blog.init({
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  author: {
    type: DataTypes.TEXT
  },
  url: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  title: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  likes: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  year: {
    type: DataTypes.INTEGER,
    validate: {
      isInt: {
        msg: 'Year must be an integer'
      },
      min: {
        args: [1991],
        msg: 'Year must be at least 1991'
      },
      max: {
        args: [currentYear],
        msg: `Year cannot be greater than ${currentYear}`
      }
    }
  }
}, {
  sequelize,
  underscored: true,
  timestamps: false,
  modelName: 'blog'
})

module.exports = Blog