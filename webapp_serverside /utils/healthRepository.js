const db = require('../db')

async function checkConnection() {
  await db.execute('SELECT 1')
  return { status: 'ok' }
}

module.exports = { checkConnection }
