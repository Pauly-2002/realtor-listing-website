const express = require('express')
const cors = require('cors')
const helmet = require('helmet')
const rateLimit = require('express-rate-limit')
require('dotenv').config()

const authRoutes = require('./routes/auth')
const listingsRoutes = require('./routes/listings')
const teamRoutes = require('./routes/team')
const contactRoutes = require('./routes/contact')
const blogsRoutes = require('./routes/blogs')

const app = express()
const PORT = process.env.PORT || 5001
const isProd = process.env.NODE_ENV === 'production'

// Security headers
app.use(helmet())

// CORS — allow local dev origins and the configured frontend URL
const allowedOrigins = [
  process.env.CLIENT_URL,
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:3000',
  'http://127.0.0.1:3000'
].filter(Boolean)

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin) || /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
      callback(null, true)
      return
    }
    callback(new Error('Not allowed by CORS'))
  },
  credentials: true
}))

// Body parsing with size limits (prevent large payload attacks)
app.use(express.json({ limit: '2mb' }))
app.use(express.urlencoded({ extended: true, limit: '2mb' }))

// Global rate limit — 200 requests per 15 minutes per IP
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests, please try again later.' }
})
app.use('/api', globalLimiter)

// Strict rate limit for contact form — 10 submissions per hour per IP
const contactLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 10,
  message: { error: 'Too many messages sent. Please try again in an hour.' }
})
app.use('/api/contact', contactLimiter)

app.use('/api/auth', authRoutes)
app.use('/api/listings', listingsRoutes)
app.use('/api/team', teamRoutes)
app.use('/api/contact', contactRoutes)
app.use('/api/blogs', blogsRoutes)

app.get('/api/health', (req, res) => res.json({ status: 'OK' }))

// Global error handler — never expose raw errors in production
app.use((err, req, res, next) => {
  console.error(err.stack)
  res.status(500).json({
    error: isProd ? 'Internal server error' : err.message
  })
})

app.listen(PORT, () => console.log(`Server running on port ${PORT}`))
