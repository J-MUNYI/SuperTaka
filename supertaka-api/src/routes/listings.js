import { Router } from 'express'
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

// ── AI classification (protected — must be logged in to classify) ──
router.post('/classify-text', protect, classifyText)
router.post('/classify-photo', protect, uploadWastePhoto, classifyPhoto)

// ── CRUD ──────────────────────────────────────────────────────────
router.get('/', getListings)                               // public browse
router.get('/my', protect, getMyListings)                  // my listings
router.get('/:id', getListing)                             // single listing (public)
router.post('/', protect, createListing)                   // create
router.patch('/:id', protect, updateListing)               // update
router.delete('/:id', protect, deleteListing)              // delete

// ── Buyer interest ────────────────────────────────────────────────
router.post('/:id/interest', protect, expressInterest)

export default router
