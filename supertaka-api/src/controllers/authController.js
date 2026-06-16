import User from '../models/User.js'
import { generateToken } from '../utils/jwt.js'
import { reverseGeocode } from '../utils/geocoding.js'

/**
 * Build the standard auth response object and set HTTP-only cookie
 */
function sendTokenResponse(res, user) {
  const token = generateToken(user._id)
  res.cookie('token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  })
  return {
    success: true,
    user: user.toPublicJSON(),
  }
}

// ─────────────────────────────────────────────────────────────
// POST /api/auth/register
// ─────────────────────────────────────────────────────────────
export async function register(req, res, next) {
  try {
    const {
      name,
      email,
      password,
      phone,
      role,
      businessName,
      businessType,
      // Location from device GPS (frontend sends these)
      latitude,
      longitude,
    } = req.body

    // Basic required field check
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, email and password are required.',
      })
    }

    // Check email not already taken
    const existing = await User.findOne({ email: email.toLowerCase().trim() })
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.',
      })
    }

    // Build location data
    let locationData = {
      location: { type: 'Point', coordinates: [0, 0] },
      locationMeta: { county: '', subCounty: '', town: '', formattedAddress: '' },
    }

    if (latitude && longitude) {
      const lat = parseFloat(latitude)
      const lng = parseFloat(longitude)

      if (!isNaN(lat) && !isNaN(lng)) {
        const geoMeta = await reverseGeocode(lat, lng)
        locationData = {
          location: { type: 'Point', coordinates: [lng, lat] }, // GeoJSON: [lng, lat]
          locationMeta: geoMeta,
        }
      }
    }

    // Create user
    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password,
      phone: phone?.trim(),
      role: role || 'generator',
      businessName: businessName?.trim(),
      businessType: businessType || '',
      ...locationData,
    })

    res.status(201).json(sendTokenResponse(res, user))
  } catch (err) {
    next(err)
  }
}

// ─────────────────────────────────────────────────────────────
// POST /api/auth/login
// ─────────────────────────────────────────────────────────────
export async function login(req, res, next) {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required.',
      })
    }

    // Find user — explicitly select password (it's hidden by default)
    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password')

    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      })
    }

    res.status(200).json(sendTokenResponse(res, user))
  } catch (err) {
    next(err)
  }
}

// ─────────────────────────────────────────────────────────────
// GET /api/auth/me  (protected)
// ─────────────────────────────────────────────────────────────
export async function getMe(req, res) {
  res.status(200).json({
    success: true,
    user: req.user.toPublicJSON(),
  })
}

// ─────────────────────────────────────────────────────────────
// PATCH /api/auth/update-location  (protected)
// Lets frontend push updated GPS coordinates after login
// ─────────────────────────────────────────────────────────────
export async function updateLocation(req, res, next) {
  try {
    const { latitude, longitude } = req.body

    if (!latitude || !longitude) {
      return res.status(400).json({ success: false, message: 'latitude and longitude required.' })
    }

    const lat = parseFloat(latitude)
    const lng = parseFloat(longitude)

    const geoMeta = await reverseGeocode(lat, lng)

    req.user.location = { type: 'Point', coordinates: [lng, lat] }
    req.user.locationMeta = geoMeta
    await req.user.save()

    res.status(200).json({
      success: true,
      message: 'Location updated.',
      locationMeta: geoMeta,
    })
  } catch (err) {
    next(err)
  }
}

// ─────────────────────────────────────────────────────────────
// PATCH /api/auth/update-profile  (protected)
// ─────────────────────────────────────────────────────────────
export async function updateProfile(req, res, next) {
  try {
    const allowed = ['name', 'phone', 'businessName', 'businessType', 'description', 'preferredWasteTypes', 'notificationsEnabled']
    const updates = {}

    allowed.forEach((field) => {
      if (req.body[field] !== undefined) updates[field] = req.body[field]
    })

    const user = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true,
    })

    res.status(200).json({ success: true, user: user.toPublicJSON() })
  } catch (err) {
    next(err)
  }
}

// ─────────────────────────────────────────────────────────────
// POST /api/auth/logout  (protected)
// ─────────────────────────────────────────────────────────────
export function logout(req, res) {
  res.clearCookie('token', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
  })
  res.status(200).json({ success: true, message: 'Logged out successfully' })
}