// Load environment settings before configuring the server.
require('dotenv').config()

const express = require('express')
const cors = require('cors')
const apiRoutes = require('./routes/apiRoutes')
const healthRepository = require('./utils/healthRepository')
const { attachUser } = require('./middlewares/auth')

const app = express()
const port = Number(process.env.PORT || 3000)

// Middleware: accept Vue requests and parse JSON request bodies.
const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:8080,http://127.0.0.1:8080')
  .split(',').map(origin => origin.trim()).filter(Boolean)

function isPrivateIPv4(hostname) {
  const parts = hostname.split('.')
  if (parts.length !== 4 || parts.some(part => !/^\d+$/.test(part))) return false
  const [first, second, third, fourth] = parts.map(Number)
  if ([first, second, third, fourth].some(part => part > 255)) return false
  return first === 10 ||
    (first === 172 && second >= 16 && second <= 31) ||
    (first === 192 && second === 168)
}

app.use(cors({
  origin(origin, callback) {
    let localDevelopmentOrigin = false
    if (origin && process.env.NODE_ENV !== 'production') {
      try {
        const parsedOrigin = new URL(origin)
        localDevelopmentOrigin = parsedOrigin.protocol === 'http:' &&
          (['localhost', '127.0.0.1', '[::1]'].includes(parsedOrigin.hostname) ||
            isPrivateIPv4(parsedOrigin.hostname))
      } catch (error) {
        localDevelopmentOrigin = false
      }
    }
    if (!origin || allowedOrigins.includes(origin) || localDevelopmentOrigin) return callback(null, true)
    console.warn('Blocked CORS origin:', origin)
    callback(new Error('Client origin is not allowed by CORS.'))
  },
  credentials: true
}))
app.use(express.json())

// All API URLs are declared in routes/apiRoutes.js.
app.use('/api', attachUser, apiRoutes)

// Convert unexpected errors into a simple JSON response.
app.use((error, req, res, next) => {
  console.error('API request failed:', error.code || error.message)
  res.status(error.status || 500).json({
    error: error.status ? error.message : 'Server error'
  })
})

// Confirm that MySQL is available before accepting API requests.
healthRepository.checkConnection().then(() => {
  app.listen(port, () => {
    console.log(`HappyZoo API listening on http://localhost:${port}`)
    console.log('Connected to MySQL.')
  })
}).catch(error => {
  console.error('Could not connect to MySQL:', error.code || error.message)
  process.exitCode = 1
})
