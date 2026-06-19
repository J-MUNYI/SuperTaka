import { Router } from 'express'
import { body, validationResult } from 'express-validator'
import { protect } from '../middleware/auth.js'
import { uploadWastePhoto } from '../config/cloudinary.js'
import {
  classifyText,
  classifyPhoto,
  createListing,
  getListings,
  getListing,
  expressInterest,
  getMyListings,
  updateListing,
  deleteListing,
} from '../controllers/listingsController.js'

const router = Router()

const validate = (req, res, next) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() })
  }
  next()
}

const createListingValidation = [
  body('title').trim().isLength({ min: 1, max: 120 }).withMessage('Title required (max 120 chars)'),
  body('description').trim().isLength({ min: 5, max: 1000 }).withMessage('Description required (5-1000 chars)'),
  body('wasteType').isIn(['agricultural', 'plastic', 'metal', 'ewaste', 'organic', 'construction', 'textile', 'paper', 'glass', 'chemical', 'other']).withMessage('Valid wasteType required'),
  body('quantity').isFloat({ min: 0.1 }).withMessage('Quantity must be at least 0.1'),
  body('unit').optional().isIn(['kg', 'tonnes', 'litres', 'pieces', 'bags', 'bales', 'cubic_metres']).withMessage('Invalid unit'),
  body('price').optional().isFloat({ min: 0 }).withMessage('Price must be non-negative'),
  body('latitude').isFloat({ min: -90, max: 90 }).withMessage('Valid latitude required'),
  body('longitude').isFloat({ min: -180, max: 180 }).withMessage('Valid longitude required'),
  validate,
]

const updateListingValidation = [
  body('title').optional().trim().isLength({ max: 120 }).withMessage('Title too long'),
  body('description').optional().trim().isLength({ max: 1000 }).withMessage('Description too long'),
  body('quantity').optional().isFloat({ min: 0.1 }).withMessage('Quantity must be at least 0.1'),
  body('price').optional().isFloat({ min: 0 }).withMessage('Price must be non-negative'),
  body('status').optional().isIn(['active', 'pending_review', 'sold', 'expired', 'removed']).withMessage('Invalid status'),
  validate,
]

// ── AI classification (protected — must be logged in to classify) ──
router.post('/classify-text', protect, classifyText)
router.post('/classify-photo', protect, uploadWastePhoto, classifyPhoto)

// ── CRUD ──────────────────────────────────────────────────────────
router.get('/', getListings)
router.get('/my', protect, getMyListings)
router.get('/:id', getListing)
router.post('/', protect, createListingValidation, createListing)
router.patch('/:id', protect, updateListingValidation, updateListing)
router.delete('/:id', protect, deleteListing)

// ── Buyer interest ─────────────────────────────────────────────────
router.post('/:id/interest', protect, expressInterest)

export default router
