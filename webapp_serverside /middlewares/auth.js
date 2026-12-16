const crypto = require('crypto')
const userRepository = require('../utils/authRepository')

const COOKIE_NAME = 'happyzoo_session'
const SESSION_SECONDS = 7 * 24 * 60 * 60
const SESSION_SECRET = process.env.SESSION_SECRET || (process.env.NODE_ENV === 'production' ? '' : 'happyzoo-local-development-secret-change-me')

if (!SESSION_SECRET) {
  throw new Error('SESSION_SECRET must be set in production.')
}

function signature(payload) {
  return crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url')
}

function issueSession(res, user) {
  const payload = Buffer.from(JSON.stringify({ uid: user.id_user, exp: Date.now() + SESSION_SECONDS * 1000 })).toString('base64url')
  const token = `${payload}.${signature(payload)}`
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : ''
  res.setHeader('Set-Cookie', `${COOKIE_NAME}=${token}; Path=/; Max-Age=${SESSION_SECONDS}; HttpOnly; SameSite=Lax${secure}`)
}

function clearSession(res) {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : ''
  res.setHeader('Set-Cookie', `${COOKIE_NAME}=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax${secure}`)
}

function readCookie(req) {
  const cookieHeader = req.headers.cookie || ''
  const part = cookieHeader.split(';').map(value => value.trim()).find(value => value.startsWith(COOKIE_NAME + '='))
  return part ? part.slice(COOKIE_NAME.length + 1) : ''
}

function verifySession(token) {
  const parts = token.split('.')
  if (parts.length !== 2) return null
  const [payload, suppliedSignature] = parts
  const expectedSignature = signature(payload)
  const supplied = Buffer.from(suppliedSignature)
  const expected = Buffer.from(expectedSignature)
  if (supplied.length !== expected.length || !crypto.timingSafeEqual(supplied, expected)) return null

  try {
    const session = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'))
    if (!Number.isInteger(Number(session.uid)) || !Number.isFinite(session.exp) || session.exp <= Date.now()) return null
    return session
  } catch (error) {
    return null
  }
}

async function attachUser(req, res, next) {
  const session = verifySession(readCookie(req))
  if (!session) return next()

  try {
    req.user = await userRepository.getPublicById(session.uid)
    if (!req.user) clearSession(res)
    next()
  } catch (error) {
    next(error)
  }
}

function requireAuth(req, res, next) {
  if (!req.user) return res.status(401).json({ error: 'Please sign in to continue.' })
  next()
}

function requireEmployee(req, res, next) {
  if (!req.user) return res.status(401).json({ error: 'Please sign in to continue.' })
  if (req.user.function_user !== 'Employee') return res.status(403).json({ error: 'This action is for employee accounts.' })
  next()
}

function requireClient(req, res, next) {
  if (!req.user) return res.status(401).json({ error: 'Please sign in to continue.' })
  if (req.user.function_user !== 'Client') return res.status(403).json({ error: 'Only client accounts can buy tickets.' })
  next()
}

module.exports = { attachUser, clearSession, issueSession, requireAuth, requireEmployee, requireClient }
