import { Router } from 'express'
import { protect } from '../middleware/auth.js'
import {
  register,
  login,
  getMe,
  updateLocation,
  updateProfile,
} from '../controllers/authController.js'

const router = Router()

// Public
router.post('/register', register)
router.post('/login', login)

// Protected
router.get('/me', protect, getMe)
router.patch('/update-location', protect, updateLocation)
router.patch('/update-profile', protect, updateProfile)

export default router
