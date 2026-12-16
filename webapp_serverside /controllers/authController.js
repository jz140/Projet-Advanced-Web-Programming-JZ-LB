const userRepository = require('../utils/authRepository')
const { clearSession, issueSession } = require('../middlewares/auth')

function normalizedEmail(value) {
  return typeof value === 'string' ? value.trim().toLowerCase() : ''
}

function validEmail(value) {
  return value.length <= 150 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
}

async function register(req, res, next) {
  const name = typeof req.body?.name_user === 'string' ? req.body.name_user.trim() : ''
  const email = normalizedEmail(req.body?.email_user)
  const password = typeof req.body?.password_user === 'string' ? req.body.password_user : ''
  const functionUser = req.body?.function_user

  if (!name || name.length > 100 || !validEmail(email) || password.length < 8 || password.length > 128 || !['Client', 'Employee'].includes(functionUser)) {
    return res.status(400).json({ error: 'Enter a name, a valid email address, a password between 8 and 128 characters, and choose Client or Employee.' })
  }

  try {
    const user = await userRepository.createAccount({ name, email, password, functionUser })
    issueSession(res, user)
    res.status(201).json({ user })
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'An account with this email already exists.' })
    next(error)
  }
}

async function login(req, res, next) {
  const email = normalizedEmail(req.body?.email_user)
  const password = typeof req.body?.password_user === 'string' ? req.body.password_user : ''
  if (!validEmail(email) || !password || password.length > 128) {
    return res.status(400).json({ error: 'Enter your email address and password.' })
  }

  try {
    const account = await userRepository.getByEmail(email)
    if (!account) return res.status(401).json({ error: 'Email or password is incorrect.' })

    const verification = await userRepository.verifyPassword(password, account.password_user)
    if (!verification.valid) return res.status(401).json({ error: 'Email or password is incorrect.' })

    if (verification.needsUpgrade) await userRepository.updatePasswordHash(account.id_user, password)
    const user = userRepository.publicUser(account)
    issueSession(res, user)
    res.json({ user })
  } catch (error) {
    next(error)
  }
}

function me(req, res) {
  if (!req.user) return res.status(401).json({ error: 'You are not signed in.' })
  res.json({ user: req.user })
}

function logout(req, res) {
  clearSession(res)
  res.status(204).end()
}

module.exports = { login, logout, me, register }
