import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import rateLimit from 'express-rate-limit'
import mongoose from 'mongoose'

import connectDB from './config/db.js'
import authRoutes from './routes/auth.js'
import listingsRoutes from './routes/listings.js'
import { errorHandler, notFound } from './middleware/errorHandler.js'

// ── Ensure critical environment variables are set ──────────────
function assertRequiredEnv() {
  const required = ['MONGODB_URI', 'JWT_SECRET', 'CLOUDINARY_API_KEY', 'CLOUDINARY_API_SECRET']
  const missing = required.filter((k) => !process.env[k])
  if (missing.length) {
    console.error(`❌ Missing required environment variables: ${missing.join(', ')}`)
    console.error('Please set these in your deployment environment or .env file (do not commit secrets).')
    process.exit(1)
  }

  if (process.env.JWT_SECRET && process.env.JWT_SECRET.length < 32) {
    console.warn('⚠️  JWT_SECRET appears short — use a cryptographically strong, long secret (>=32 chars).')
  }
}

assertRequiredEnv()

// ── Connect to MongoDB ────────────────────────────────────────
connectDB()

const app = express()

// ── Security middleware ───────────────────────────────────────
app.use(helmet())

// ── CORS ──────────────────────────────────────────────────────
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  })
)

// ── Rate limiting ─────────────────────────────────────────────
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  message: { success: false, message: 'Too many requests, please try again later.' },
})

// Stricter limit for auth routes
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { success: false, message: 'Too many login attempts, please try again in 15 minutes.' },
})

app.use('/api', limiter)
app.use('/api/auth/login', authLimiter)
app.use('/api/auth/register', authLimiter)

// ── Body parsing ──────────────────────────────────────────────
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

// ── Logging (dev only) ────────────────────────────────────────
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'))
}

// ── Health check ──────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  const states = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  }

  const dbState = mongoose.connection.readyState

  res.json({
    success: true,
    message: '🌿 SuperTaka API is live',
    environment: process.env.NODE_ENV,
    timestamp: new Date().toISOString(),
    db: {
      state: states[dbState] || 'unknown',
      code: dbState,
    },
  })
})

// ── Routes ────────────────────────────────────────────────────
app.use('/api/auth', authRoutes)
app.use('/api/listings', listingsRoutes)

// ── 404 + Error handler ───────────────────────────────────────
app.use(notFound)
app.use(errorHandler)

// ── Start server ──────────────────────────────────────────────
const PORT = process.env.PORT || 5000
const server = app.listen(PORT, () => {
  console.log(`\n🚀 SuperTaka API running on port ${PORT}`)
  console.log(`   Environment: ${process.env.NODE_ENV || 'development'}`)
  console.log(`   Health: http://localhost:${PORT}/api/health\n`)
})

const shutdown = async (signal) => {
  try {
    console.log(`\n⚠️  Received ${signal} - shutting down server...`)

    // Stop accepting new connections
    server.close(async (err) => {
      if (err) {
        console.error('Error closing server:', err)
        process.exit(1)
      }

      try {
        await mongoose.connection.close(false)
        console.log('✅ MongoDB connection closed.')
        process.exit(0)
      } catch (closeErr) {
        console.error('Error closing MongoDB connection:', closeErr)
        process.exit(1)
      }
    })

    // Force exit if graceful shutdown takes too long
    setTimeout(() => {
      console.error('Forcing shutdown after timeout.')
      process.exit(1)
    }, 10000).unref()
  } catch (e) {
    console.error('Shutdown error:', e)
    process.exit(1)
  }
}

process.on('SIGINT', () => shutdown('SIGINT'))
process.on('SIGTERM', () => shutdown('SIGTERM'))

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason)
  shutdown('unhandledRejection')
})

process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err)
  shutdown('uncaughtException')
})

export default app
