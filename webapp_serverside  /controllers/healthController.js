const db = require('../db')

async function checkDatabase(req, res, next) {
  try {
    await db.query('SELECT 1')
    res.json({ status: 'ok' })
  } catch (error) { next(error) }
}

module.exports = { checkDatabase }
