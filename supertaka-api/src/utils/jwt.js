import jwt from 'jsonwebtoken'

/**
 * Generate a signed JWT for a user
 * @param {string} userId - MongoDB _id
 * @returns {string} signed token
 */
export function generateToken(userId) {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  })
}

/**
 * Verify and decode a JWT
 * @param {string} token
 * @returns {object} decoded payload
 */
export function verifyToken(token) {
  return jwt.verify(token, process.env.JWT_SECRET)
}
