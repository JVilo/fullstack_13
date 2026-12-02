const errorHandler = (error, req, res, next) => {
  console.error(error.name, error.message)

  if (
    error.name === 'SequelizeValidationError' ||
    error.name === 'SequelizeDatabaseError' ||
    error.name === 'SequelizeUniqueConstraintError'
  ) {
    const messages = Array.isArray(error.errors)
      ? error.errors.map((e) => e.message)
      : [error.message]
    return res.status(400).json({ error: messages })
  }

  if (error.name === 'SequelizeDatabaseError') {
    return res.status(400).json({ error: [error.message] })
  }

  return res.status(500).json({ error: ['Internal server error'] })
}

module.exports = {
  errorHandler
}