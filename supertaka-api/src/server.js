import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import rateLimit from 'express-rate-limit'
import mongoose from 'mongoose'
import xss from 'xss'
import cookieParser from 'cookie-parser'

import connectDB from './config/db.js'
import authRoutes from './routes/auth.js'
import listingsRoutes from './routes/listings.js'
import impactRoutes from './routes/impact.js'
import insightsRoutes from './routes/insights.js'
import geocodingRoutes from './routes/geocoding.js'
import smsRoutes from './routes/sms.js'
import { errorHandler, notFound } from './middleware/errorHandler.js'
import { getCacheStats } from './utils/aiClassifier.js'

// ── Ensure critical environment variables are set ──────────────
function assertRequiredEnv() {
  const required = ['MONGODB_URI', 'JWT_SECRET']
  // Optional but recommended: OPENCAGE_API_KEY, CLOUDINARY_API_KEY/SECRET, ANTHROPIC_API_KEY, ...
  const optional = ['CLIENT_URL', 'OPENCAGE_API_KEY', 'CLOUDINARY_API_KEY', 'CLOUDINARY_API_SECRET', 'GEMINI_API_KEY']
  const missingRequired = required.filter((k) => !process.env[k])
  if (missingRequired.length) {
    console.error(`❌ Missing required env vars: ${missingRequired.join(', ')}. Set these before starting.`)
    process.exit(1)
  }

  if (process.env.JWT_SECRET && process.env.JWT_SECRET.length < 32) {
    console.warn('⚠️  JWT_SECRET looks short — must be at least 32 chars for security.')
  }

  console.log(`🔧 Optional env var status:`)
  optional.forEach((k) => {
    const set = !!process.env[k]
    console.log(`   ${set ? '✅' : '⚪'}  ${k}${set ? '' : ' (not set — some features disabled)'}`)
  })
}

assertRequiredEnv()

// ── Connect to MongoDB ────────────────────────────────────────
connectDB()

const app = express()

// ── Security middleware ───────────────────────────────────────
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        // Report-Only: add violations to console so production can be hardened before enforcement
        // Use `report-uri` to collect in your SIEM / Cloudflare / Sentry dashboard
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", 'data:', 'https:'],
        fontSrc: ["'self'", 'data:'],
        connectSrc: ["'self'", 'https://api.opencagedata.com', 'https://api.anthropic.com', 'https://generativelanguage.googleapis.com'],
        frameSrc: ["'self'", 'https://www.openstreetmap.org'],
        objectSrc: ["'none'"],
        baseUri: ["'self'"],
        formAction: ["'self'"],
        frameAncestors: ["'none'"], // prevents clickjacking
      },
      reportOnly: true, // flip to false only after testing confirm valid violations
    },
    crossOriginResourcePolicy: { policy: 'same-site' },
    crossOriginEmbedderPolicy: false, // OpenStreetMap iframe embeds need cross-origin
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
  })
)

// ── Cookie parser ─────────────────────────────────────────────
app.use(cookieParser())

// ── XSS sanitization on ALL request bodies ──────────────────
// Runs after express.json — strips HTML/script tags from string values
app.use((req, res, next) => {
  const sanitize = (obj) => {
    if (typeof obj === 'string') return xss(obj)
    if (Array.isArray(obj)) return obj.map(sanitize)
    if (obj && typeof obj === 'object') {
      const out = {}
      for (const [k, v] of Object.entries(obj)) out[k] = sanitize(v)
      return out
    }
    return obj
  }

  if (req.body) req.body = sanitize(req.body)
  if (req.query) req.query = sanitize(req.query)
  next()
})

// ── CORS ──────────────────────────────────────────────────────
// SECURITY: CLIENT_URL whitelists which origins can call the API.
// Set it to your deployed frontend URL (e.g. https://app.supertaka.co.ke).
// During local development keep the express origin fallback to http://localhost:5173.
const allowedOrigin = process.env.CLIENT_URL || 'http://localhost:5173'

app.use(
  cors({
    origin: allowedOrigin,
    credentials: true,
    // tighten methods to only what the app needs — do NOT expose TRACE or CONNECT
    allowedMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
)

// ── Rate limiting ─────────────────────────────────────────────
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  message: { success: false, message: 'Too many requests, please try again later.' },
  standardHeaders: true,   // use standard RateLimit-* response headers, not legacy
})

// Stricter limit for auth routes to mitigate credential-stuffing
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,            // 10 attempts per 15 minutes per IP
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
    cache: getCacheStats(),
  })
})

// ── Routes ────────────────────────────────────────────────────
app.use('/api/auth', authRoutes)
app.use('/api/listings', listingsRoutes)
app.use('/api/impact', impactRoutes)
app.use('/api/insights', insightsRoutes)
app.use('/api/geocoding', geocodingRoutes)
app.use('/api/sms', smsRoutes)

// ── 404 + Error handler ───────────────────────────────────────
app.use(notFound)
app.use(errorHandler)

// ── Start server ──────────────────────────────────────────────
const PORT = process.env.PORT || 5000
const server = app.listen(PORT, () => {
  console.log(`\n🚀 SuperTaka API running on port ${PORT}`)
  console.log(`   Environment: ${process.env.NODE_ENV || 'development'}`)
  console.log(`   CORS allowed origin: ${allowedOrigin}`)
  console.log(`   Health: http://localhost:${PORT}/api/health\n`)
})

const shutdown = async (signal) => {
  try {
    console.log(`\n⚠️  Received ${signal} — shutting down server...`)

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
        console.error('Error closing MongoDB:', closeErr)
        process.exit(1)
      }
    })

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
