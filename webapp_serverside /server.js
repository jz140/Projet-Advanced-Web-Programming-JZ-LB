// Load environment settings before configuring the server.
require('dotenv').config()

const express = require('express')
const cors = require('cors')
const apiRoutes = require('./routes/apiRoutes')
const healthRepository = require('./utils/healthRepository')

const app = express()
const port = Number(process.env.PORT || 3000)

// Middleware: accept Vue requests and parse JSON request bodies.
const allowedOrigins = process.env.CLIENT_ORIGIN
  ? process.env.CLIENT_ORIGIN.split(',')
  : true
app.use(cors({ origin: allowedOrigins }))
app.use(express.json())

// All API URLs are declared in routes/apiRoutes.js.
app.use('/api', apiRoutes)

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
