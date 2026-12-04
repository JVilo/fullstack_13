module.exports = {
  up: async ({ context: queryInterface }) => {
    await queryInterface.sequelize.query('ALTER TABLE "blogs" DROP COLUMN IF EXISTS "created_at";')
    await queryInterface.sequelize.query('ALTER TABLE "blogs" DROP COLUMN IF EXISTS "updated_at";')
  },
  down: async ({ context: queryInterface }) => {
    const { DataTypes } = require('sequelize')
    await queryInterface.addColumn('blogs', 'created_at', {
      type: DataTypes.DATE,
      allowNull: false
    })
    await queryInterface.addColumn('blogs', 'updated_at', {
      type: DataTypes.DATE,
      allowNull: false
    })
  }
}