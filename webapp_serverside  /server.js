// 1. Load .env before importing the database connection.
require('dotenv').config()

const express = require('express')
const cors = require('cors')
const db = require('./db')
const apiRoutes = require('./routes/apiRoutes')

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
    error: error.status ? error.message : 'Server or database error'
  })
})

// Start the HTTP server and report whether MySQL is reachable.
app.listen(port, async () => {
  console.log(`HappyZoo API listening on http://localhost:${port}`)
  try {
    await db.query('SELECT 1')
    console.log(`Connected to MySQL database: ${process.env.DB_NAME || 'zoo'}`)
  } catch (error) {
    console.error('MySQL connection failed:', error.code || error.message)
  }
})
