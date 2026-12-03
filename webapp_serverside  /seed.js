require('dotenv').config()
const fs = require('fs')
const path = require('path')
const mysql = require('mysql2/promise')
const bcrypt = require('bcrypt')

const assetsDir = process.env.SEED_DATA_DIR || path.resolve(__dirname, '../webapp_clientside   /src/assets')
const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'zoo',
  decimalNumbers: true
})

function readAsset(name) {
  return JSON.parse(fs.readFileSync(path.join(assetsDir, name), 'utf8'))
}

async function insertRows(connection, table, rows) {
  if (!rows.length) return
  const columns = Object.keys(rows[0])
  const sql = `INSERT IGNORE INTO \`${table}\` (${columns.map(c => `\`${c}\``).join(', ')}) VALUES ${rows.map(() => `(${columns.map(() => '?').join(', ')})`).join(', ')}`
  await connection.execute(sql, rows.flatMap(row => columns.map(column => row[column] ?? null)))
}

async function seed() {
  const connection = await pool.getConnection()
  try {
    await connection.beginTransaction()
    await insertRows(connection, 'ZONE', readAsset('ZONE.json'))
    await insertRows(connection, 'ANIMAL', readAsset('ANIMAL.json'))
    await insertRows(connection, 'FOOD', readAsset('FOOD.json'))
    const users = await Promise.all(readAsset('USER.json').map(async user => ({
      ...user,
      password_user: await bcrypt.hash(user.password_user, 10)
    })))
    await insertRows(connection, 'USER', users)
    await insertRows(connection, 'EAT', readAsset('EAT.json').map(({ id_animal, id_food }) => ({ id_animal, id_food })))
    await insertRows(connection, 'TICKET', readAsset('TICKET.json'))
    await connection.commit()
    console.log('HappyZoo sample data imported.')
  } catch (error) {
    await connection.rollback()
    throw error
  } finally {
    connection.release()
    await pool.end()
  }
}

seed().catch(error => { console.error(error); process.exitCode = 1 })
