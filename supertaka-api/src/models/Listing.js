import mongoose from 'mongoose'

const listingSchema = new mongoose.Schema(
  {
    // ── Core info ─────────────────────────────────────────
    title: {
      type: String,
      required: [true, 'Listing title is required'],
      trim: true,
      maxlength: [120, 'Title too long'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      maxlength: [1000, 'Description too long'],
    },

    // ── Waste classification ──────────────────────────────
    wasteType: {
      type: String,
      required: [true, 'Waste type is required'],
      enum: [
        'agricultural',
        'plastic',
        'metal',
        'ewaste',
        'organic',
        'construction',
        'textile',
        'paper',
        'glass',
        'chemical',
        'other',
      ],
    },
    // AI-generated sub-classification (e.g. "HDPE", "sugarcane bagasse")
    aiSubCategory: { type: String, default: '' },
    // AI-suggested potential uses (e.g. ["biomass fuel", "animal feed"])
    aiPotentialUses: [{ type: String }],
    // AI match score confidence 0-100
    aiConfidence: { type: Number, default: 0 },

    // ── Volume & unit ─────────────────────────────────────
    quantity: {
      type: Number,
      required: [true, 'Quantity is required'],
      min: [0.1, 'Quantity must be positive'],
    },
    unit: {
      type: String,
      required: true,
      enum: ['kg', 'tonnes', 'litres', 'pieces', 'bags', 'bales', 'cubic_metres'],
      default: 'kg',
    },
    // Is this a recurring supply or one-off?
    frequency: {
      type: String,
      enum: ['one_off', 'weekly', 'monthly', 'quarterly', 'on_demand'],
      default: 'one_off',
    },

    // ── Pricing ───────────────────────────────────────────
    price: {
      type: Number,
      default: 0, // 0 = free / give away
    },
    priceUnit: {
      type: String,
      enum: ['per_kg', 'per_tonne', 'per_litre', 'per_piece', 'per_bag', 'fixed', 'negotiable'],
      default: 'per_kg',
    },
    currency: { type: String, default: 'KES' },
    isNegotiable: { type: Boolean, default: true },

    // ── Photos ────────────────────────────────────────────
    photos: [
      {
        url: { type: String, required: true },
        publicId: { type: String, required: true },
      },
    ],

    // ── Location ─────────────────────────────────────────
    location: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point',
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        required: [true, 'Location coordinates are required'],
      },
    },
    locationMeta: {
      county: { type: String, default: '' },
      subCounty: { type: String, default: '' },
      town: { type: String, default: '' },
      formattedAddress: { type: String, default: '' },
    },

    // ── Logistics ─────────────────────────────────────────
    pickupAvailable: { type: Boolean, default: true },
    deliveryAvailable: { type: Boolean, default: false },
    deliveryRadius: { type: Number, default: 0 }, // km

    // ── Ownership ────────────────────────────────────────
    postedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    // ── Status ───────────────────────────────────────────
    status: {
      type: String,
      enum: ['active', 'pending_review', 'sold', 'expired', 'removed'],
      default: 'active',
    },

    // ── Engagement ───────────────────────────────────────
    views: { type: Number, default: 0 },
    interestedBuyers: [
      {
        buyer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        message: { type: String, default: '' },
        expressedAt: { type: Date, default: Date.now },
        status: {
          type: String,
          enum: ['pending', 'accepted', 'rejected'],
          default: 'pending',
        },
      },
    ],

    // ── Expiry ────────────────────────────────────────────
    expiresAt: {
      type: Date,
      default: () => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
    },
  },
  {
    timestamps: true,
  }
)

// ── Indexes ───────────────────────────────────────────────
listingSchema.index({ location: '2dsphere' })
listingSchema.index({ wasteType: 1 })
listingSchema.index({ status: 1 })
listingSchema.index({ postedBy: 1 })
listingSchema.index({ 'locationMeta.county': 1 })
listingSchema.index({ createdAt: -1 })
listingSchema.index({ price: 1 })

// ── Auto-expire listings ──────────────────────────────────
listingSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 })

const Listing = mongoose.model('Listing', listingSchema)
export default Listing
