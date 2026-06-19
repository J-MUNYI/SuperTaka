import { Router } from 'express'
import { body, validationResult } from 'express-validator'
import { protect } from '../middleware/auth.js'
import {
  register,
  login,
  getMe,
  updateLocation,
  updateProfile,
  logout,
} from '../controllers/authController.js'

const router = Router()

const validate = (req, res, next) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() })
  }
  next()
}

const registerValidation = [
  body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Name must be 2-80 characters'),
  body('email').isEmail().withMessage('Valid email required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('phone').optional().matches(/^(\+254|0)[17]\d{8}$/).withMessage('Invalid Kenyan phone'),
  body('role').optional().isIn(['generator', 'buyer', 'both']).withMessage('Invalid role'),
  body('businessName').optional().trim().isLength({ max: 100 }).withMessage('Business name too long'),
  body('latitude').optional().isFloat({ min: -90, max: 90 }).withMessage('Invalid latitude'),
  body('longitude').optional().isFloat({ min: -180, max: 180 }).withMessage('Invalid longitude'),
  validate,
]

const loginValidation = [
  body('email').isEmail().withMessage('Valid email required'),
  body('password').notEmpty().withMessage('Password required'),
  validate,
]

const updateProfileValidation = [
  body('name').optional().trim().isLength({ min: 2, max: 80 }).withMessage('Name must be 2-80 characters'),
  body('phone').optional().matches(/^(\+254|0)[17]\d{8}$/).withMessage('Invalid Kenyan phone'),
  body('businessName').optional().trim().isLength({ max: 100 }).withMessage('Business name too long'),
  body('description').optional().trim().isLength({ max: 500 }).withMessage('Description too long'),
  body('notificationsEnabled').optional().isBoolean().withMessage('Must be boolean'),
  validate,
]

// Public
router.post('/register', registerValidation, register)
router.post('/login', loginValidation, login)

// Protected
router.get('/me', protect, getMe)
router.post('/logout', protect, logout)
router.patch('/update-location', protect, updateLocation)
router.patch('/update-profile', protect, updateProfileValidation, updateProfile)

export default router
