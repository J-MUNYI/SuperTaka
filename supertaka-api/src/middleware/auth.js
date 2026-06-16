import { verifyToken } from '../utils/jwt.js'
import User from '../models/User.js'

/**
 * Protect middleware
 * Attaches req.user if token is valid
 * Checks HTTP-only cookie first, then Authorization header for backward compatibility
 */
export async function protect(req, res, next) {
  try {
    let token

    // Check HTTP-only cookie first (preferred), then Authorization header
    if (req.cookies?.token) {
      token = req.cookies.token
    } else if (req.headers.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1]
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Not authenticated. Please log in.',
      })
    }

    // Verify token
    const decoded = verifyToken(token)

    // Check user still exists
    const user = await User.findById(decoded.id)
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User no longer exists.',
      })
    }

    req.user = user
    next()
  } catch (err) {
    if (err.name === 'JsonWebTokenError') {
      return res.status(401).json({ success: false, message: 'Invalid token.' })
    }
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ success: false, message: 'Token expired. Please log in again.' })
    }
    next(err)
  }
}

/**
 * Role guard — use after protect()
 * Usage: restrictTo('generator', 'both')
 */
export function restrictTo(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. This action requires role: ${roles.join(' or ')}.`,
      })
    }
    next()
  }
}
