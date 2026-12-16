const crypto = require('crypto')
const { promisify } = require('util')
const db = require('../db')

const scrypt = promisify(crypto.scrypt)
const KEY_LENGTH = 64

function safeEqual(left, right) {
  const a = Buffer.from(String(left))
  const b = Buffer.from(String(right))
  return a.length === b.length && crypto.timingSafeEqual(a, b)
}

async function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex')
  const key = await scrypt(password, salt, KEY_LENGTH)
  return `scrypt$${salt}$${key.toString('hex')}`
}

async function verifyPassword(password, storedPassword) {
  if (!storedPassword) return { valid: false, needsUpgrade: false }

  const [algorithm, salt, hash] = storedPassword.split('$')
  if (algorithm === 'scrypt' && salt && hash) {
    if (!/^[0-9a-f]{128}$/i.test(hash)) return { valid: false, needsUpgrade: false }
    const expected = Buffer.from(hash, 'hex')
    const actual = await scrypt(password, salt, expected.length)
    return {
      valid: expected.length === actual.length && crypto.timingSafeEqual(expected, actual),
      needsUpgrade: false
    }
  }

  // The provided SQL seed contains legacy plain-text passwords. Upgrade one
  // to a salted scrypt hash after its owner successfully signs in.
  return { valid: safeEqual(password, storedPassword), needsUpgrade: true }
}

function publicUser(row) {
  if (!row) return null
  return {
    id_user: row.id_user,
    function_user: normalizeFunction(row.function_user),
    name_user: row.name_user,
    email_user: row.email_user
  }
}

function normalizeFunction(value) {
  const role = String(value || '').trim().toLowerCase()
  if (role === 'client' || role === 'visitor') return 'Client'
  if (['employee', 'veterinarian', 'keeper', 'biologist', 'zoo manager', 'cleaner', 'security officer', 'nutritionist', 'guide', 'maintenance worker'].includes(role)) return 'Employee'
  return 'Client'
}

async function getByEmail(email) {
  const [rows] = await db.execute(
    'SELECT id_user, function_user, name_user, email_user, password_user FROM `USER` WHERE LOWER(email_user) = ? LIMIT 1',
    [email]
  )
  return rows[0] || null
}

async function getPublicById(id) {
  const [rows] = await db.execute(
    'SELECT id_user, function_user, name_user, email_user FROM `USER` WHERE id_user = ? LIMIT 1',
    [id]
  )
  return publicUser(rows[0] || null)
}

async function createAccount({ name, email, password, functionUser }) {
  const passwordHash = await hashPassword(password)
  const [result] = await db.execute(
    'INSERT INTO `USER` (function_user, name_user, email_user, password_user) VALUES (?, ?, ?, ?)',
    [functionUser, name, email, passwordHash]
  )
  return getPublicById(result.insertId)
}

async function updatePasswordHash(id, password) {
  const passwordHash = await hashPassword(password)
  await db.execute('UPDATE `USER` SET password_user = ? WHERE id_user = ?', [passwordHash, id])
}

module.exports = { createAccount, getByEmail, getPublicById, publicUser, updatePasswordHash, verifyPassword }
