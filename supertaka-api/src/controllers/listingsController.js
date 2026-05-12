import Listing from '../models/Listing.js'
import User from '../models/User.js'
import { reverseGeocode } from '../utils/geocoding.js'
import { classifyWasteFromText, classifyWasteFromPhoto } from '../utils/aiClassifier.js'
import { cloudinary } from '../config/cloudinary.js'

// ─────────────────────────────────────────────────────────────
// POST /api/listings/classify-text
// AI classifies waste from a text description (before posting)
// ─────────────────────────────────────────────────────────────
export async function classifyText(req, res, next) {
  try {
    const { description } = req.body
    if (!description || description.length < 5) {
      return res.status(400).json({ success: false, message: 'Please provide a description.' })
    }
    const result = await classifyWasteFromText(description)
    res.status(200).json({ success: true, classification: result })
  } catch (err) {
    next(err)
  }
}

// ─────────────────────────────────────────────────────────────
// POST /api/listings/classify-photo
// Upload photo → Cloudinary → AI classifies
// ─────────────────────────────────────────────────────────────
export async function classifyPhoto(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No photo uploaded.' })
    }
    const photoUrl = req.file.path  // Cloudinary URL from multer-storage-cloudinary
    const hint = req.body.hint || ''
    const result = await classifyWasteFromPhoto(photoUrl, hint)

    res.status(200).json({
      success: true,
      photoUrl,
      publicId: req.file.filename,
      classification: result,
    })
  } catch (err) {
    next(err)
  }
}

// ─────────────────────────────────────────────────────────────
// POST /api/listings
// Create a new waste listing
// ─────────────────────────────────────────────────────────────
export async function createListing(req, res, next) {
  try {
    const {
      title, description, wasteType, aiSubCategory, aiPotentialUses, aiConfidence,
      quantity, unit, frequency,
      price, priceUnit, isNegotiable,
      // Photos passed as array of {url, publicId} from prior classify-photo call
      photos,
      // Location
      latitude, longitude,
      pickupAvailable, deliveryAvailable, deliveryRadius,
      expiresInDays,
    } = req.body

    // Required fields
    if (!title || !description || !wasteType || !quantity) {
      return res.status(400).json({
        success: false,
        message: 'title, description, wasteType, and quantity are required.',
      })
    }
    if (!latitude || !longitude) {
      return res.status(400).json({
        success: false,
        message: 'Location (latitude/longitude) is required to post a listing.',
      })
    }

    const lat = parseFloat(latitude)
    const lng = parseFloat(longitude)

    // Reverse geocode listing location
    const geoMeta = await reverseGeocode(lat, lng)

    // Calculate expiry
    const days = parseInt(expiresInDays) || 30
    const expiresAt = new Date(Date.now() + days * 24 * 60 * 60 * 1000)

    const listing = await Listing.create({
      title: title.trim(),
      description: description.trim(),
      wasteType,
      aiSubCategory: aiSubCategory || '',
      aiPotentialUses: aiPotentialUses || [],
      aiConfidence: aiConfidence || 0,
      quantity: parseFloat(quantity),
      unit: unit || 'kg',
      frequency: frequency || 'one_off',
      price: parseFloat(price) || 0,
      priceUnit: priceUnit || 'per_kg',
      isNegotiable: isNegotiable !== false,
      photos: Array.isArray(photos) ? photos : [],
      location: { type: 'Point', coordinates: [lng, lat] },
      locationMeta: geoMeta,
      pickupAvailable: pickupAvailable !== false,
      deliveryAvailable: !!deliveryAvailable,
      deliveryRadius: parseFloat(deliveryRadius) || 0,
      postedBy: req.user._id,
      expiresAt,
    })

    // Increment user's listing count
    await User.findByIdAndUpdate(req.user._id, { $inc: { listingsCount: 1 } })

    // Populate poster info before returning
    await listing.populate('postedBy', 'name businessName avatar locationMeta rating')

    res.status(201).json({ success: true, listing })
  } catch (err) {
    next(err)
  }
}

// ─────────────────────────────────────────────────────────────
// GET /api/listings
// Browse listings with filters, sorting, and geo proximity
// ─────────────────────────────────────────────────────────────
export async function getListings(req, res, next) {
  try {
    const {
      type,          // wasteType filter
      county,        // county name filter
      minQty, maxQty,
      minPrice, maxPrice,
      sort = 'recent',
      page = 1,
      limit = 20,
      // Geo proximity filter (optional)
      lat, lng, radiusKm = 50,
      search,        // text search
    } = req.query

    const query = { status: 'active' }

    // Waste type filter
    if (type) query.wasteType = type

    // County filter (case-insensitive)
    if (county) query['locationMeta.county'] = { $regex: county, $options: 'i' }

    // Volume range
    if (minQty || maxQty) {
      query.quantity = {}
      if (minQty) query.quantity.$gte = parseFloat(minQty)
      if (maxQty) query.quantity.$lte = parseFloat(maxQty)
    }

    // Price range
    if (minPrice || maxPrice) {
      query.price = {}
      if (minPrice) query.price.$gte = parseFloat(minPrice)
      if (maxPrice) query.price.$lte = parseFloat(maxPrice)
    }

    // Text search in title/description
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { aiSubCategory: { $regex: search, $options: 'i' } },
      ]
    }

    // Sorting
    let sortObj = {}
    switch (sort) {
      case 'recent':     sortObj = { createdAt: -1 };  break
      case 'price_asc':  sortObj = { price: 1 };        break
      case 'price_desc': sortObj = { price: -1 };       break
      case 'volume':     sortObj = { quantity: -1 };    break
      default:           sortObj = { createdAt: -1 }
    }

    const skip = (parseInt(page) - 1) * parseInt(limit)

    let listings, total

    // Geo proximity search — if lat/lng provided, use $geoNear aggregation
    if (lat && lng) {
      const geoResults = await Listing.aggregate([
        {
          $geoNear: {
            near: { type: 'Point', coordinates: [parseFloat(lng), parseFloat(lat)] },
            distanceField: 'distanceMetres',
            maxDistance: parseFloat(radiusKm) * 1000,
            spherical: true,
            query,
          },
        },
        { $sort: sortObj },
        { $skip: skip },
        { $limit: parseInt(limit) },
        {
          $lookup: {
            from: 'users',
            localField: 'postedBy',
            foreignField: '_id',
            as: 'postedBy',
            pipeline: [{ $project: { name: 1, businessName: 1, avatar: 1, rating: 1, locationMeta: 1 } }],
          },
        },
        { $unwind: '$postedBy' },
      ])

      const countResult = await Listing.aggregate([
        {
          $geoNear: {
            near: { type: 'Point', coordinates: [parseFloat(lng), parseFloat(lat)] },
            distanceField: 'distanceMetres',
            maxDistance: parseFloat(radiusKm) * 1000,
            spherical: true,
            query,
          },
        },
        { $count: 'total' },
      ])

      listings = geoResults
      total = countResult[0]?.total || 0
    } else {
      // Standard query
      ;[listings, total] = await Promise.all([
        Listing.find(query)
          .sort(sortObj)
          .skip(skip)
          .limit(parseInt(limit))
          .populate('postedBy', 'name businessName avatar rating locationMeta'),
        Listing.countDocuments(query),
      ])
    }

    res.status(200).json({
      success: true,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
      listings,
    })
  } catch (err) {
    next(err)
  }
}

// ─────────────────────────────────────────────────────────────
// GET /api/listings/:id
// Single listing detail + increment views
// ─────────────────────────────────────────────────────────────
export async function getListing(req, res, next) {
  try {
    const listing = await Listing.findByIdAndUpdate(
      req.params.id,
      { $inc: { views: 1 } },
      { new: true }
    ).populate('postedBy', 'name businessName avatar rating locationMeta phone')

    if (!listing) {
      return res.status(404).json({ success: false, message: 'Listing not found.' })
    }

    res.status(200).json({ success: true, listing })
  } catch (err) {
    next(err)
  }
}

// ─────────────────────────────────────────────────────────────
// POST /api/listings/:id/interest
// Buyer expresses interest in a listing
// ─────────────────────────────────────────────────────────────
export async function expressInterest(req, res, next) {
  try {
    const listing = await Listing.findById(req.params.id)

    if (!listing) {
      return res.status(404).json({ success: false, message: 'Listing not found.' })
    }

    if (listing.postedBy.toString() === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: "You can't express interest in your own listing." })
    }

    // Check already expressed
    const alreadyInterested = listing.interestedBuyers.find(
      (b) => b.buyer.toString() === req.user._id.toString()
    )
    if (alreadyInterested) {
      return res.status(400).json({ success: false, message: 'You have already expressed interest in this listing.' })
    }

    listing.interestedBuyers.push({
      buyer: req.user._id,
      message: req.body.message || '',
    })
    await listing.save()

    res.status(200).json({ success: true, message: 'Interest registered. The seller will be in touch.' })
  } catch (err) {
    next(err)
  }
}

// ─────────────────────────────────────────────────────────────
// GET /api/listings/my
// Get current user's listings
// ─────────────────────────────────────────────────────────────
export async function getMyListings(req, res, next) {
  try {
    const listings = await Listing.find({ postedBy: req.user._id })
      .sort({ createdAt: -1 })
      .populate('interestedBuyers.buyer', 'name businessName avatar phone')

    res.status(200).json({ success: true, count: listings.length, listings })
  } catch (err) {
    next(err)
  }
}

// ─────────────────────────────────────────────────────────────
// PATCH /api/listings/:id
// Update listing (owner only)
// ─────────────────────────────────────────────────────────────
export async function updateListing(req, res, next) {
  try {
    const listing = await Listing.findById(req.params.id)

    if (!listing) return res.status(404).json({ success: false, message: 'Listing not found.' })
    if (listing.postedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorised to edit this listing.' })
    }

    const allowed = ['title', 'description', 'quantity', 'price', 'isNegotiable', 'status', 'pickupAvailable', 'deliveryAvailable']
    allowed.forEach((field) => {
      if (req.body[field] !== undefined) listing[field] = req.body[field]
    })

    await listing.save()
    res.status(200).json({ success: true, listing })
  } catch (err) {
    next(err)
  }
}

// ─────────────────────────────────────────────────────────────
// DELETE /api/listings/:id
// Delete listing (owner only)
// ─────────────────────────────────────────────────────────────
export async function deleteListing(req, res, next) {
  try {
    const listing = await Listing.findById(req.params.id)

    if (!listing) return res.status(404).json({ success: false, message: 'Listing not found.' })
    if (listing.postedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorised to delete this listing.' })
    }

    // Delete photos from Cloudinary
    for (const photo of listing.photos) {
      if (photo.publicId) {
        await cloudinary.uploader.destroy(photo.publicId).catch(() => {})
      }
    }

    await listing.deleteOne()
    await User.findByIdAndUpdate(req.user._id, { $inc: { listingsCount: -1 } })

    res.status(200).json({ success: true, message: 'Listing deleted.' })
  } catch (err) {
    next(err)
  }
}
