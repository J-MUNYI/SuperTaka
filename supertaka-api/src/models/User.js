import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'

const userSchema = new mongoose.Schema(
  {
    // ── Identity ─────────────────────────────────────────
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [80, 'Name too long'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
    },
    phone: {
      type: String,
      trim: true,
      match: [/^(\+254|0)[17]\d{8}$/, 'Please provide a valid Kenyan phone number'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false, // never returned in queries by default
    },
    avatar: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
    },

    // ── Role ─────────────────────────────────────────────
    // generator = posts waste | buyer = browses and buys | both = can do either
    role: {
      type: String,
      enum: ['generator', 'buyer', 'both'],
      default: 'generator',
    },

    // ── Business / org info ───────────────────────────────
    businessName: {
      type: String,
      trim: true,
      default: '',
    },
    businessType: {
      type: String,
      enum: ['individual', 'sme', 'ngo', 'cooperative', 'corporation', ''],
      default: '',
    },
    description: {
      type: String,
      maxlength: [500, 'Description too long'],
      default: '',
    },

    // ── Location ─────────────────────────────────────────
    // GeoJSON point — enables proximity queries
    location: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point',
      },
      coordinates: {
        // [longitude, latitude] — MongoDB GeoJSON order
        type: [Number],
        default: [0, 0],
      },
    },
    // Human-readable location data (populated from reverse geocoding)
    locationMeta: {
      county: { type: String, default: '' },        // e.g. "Nairobi"
      subCounty: { type: String, default: '' },     // e.g. "Westlands"
      town: { type: String, default: '' },          // e.g. "Parklands"
      formattedAddress: { type: String, default: '' },
    },

    // ── Trust & verification ─────────────────────────────
    isVerified: { type: Boolean, default: false },
    isEmailVerified: { type: Boolean, default: false },
    verificationToken: { type: String, select: false },

    // ── Stats ────────────────────────────────────────────
    listingsCount: { type: Number, default: 0 },
    dealsCount: { type: Number, default: 0 },
    totalKgDiverted: { type: Number, default: 0 },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    ratingCount: { type: Number, default: 0 },

    // ── Preferences ──────────────────────────────────────
    preferredWasteTypes: [{ type: String }], // for buyers: what they want
    notificationsEnabled: { type: Boolean, default: true },
  },
  {
    timestamps: true, // adds createdAt and updatedAt
  }
)

// ── Indexes ───────────────────────────────────────────────
userSchema.index({ location: '2dsphere' }) // enables geo queries
userSchema.index({ email: 1 })
userSchema.index({ role: 1 })
userSchema.index({ 'locationMeta.county': 1 })

// ── Hash password before save ────────────────────────────
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next()
  const salt = await bcrypt.genSalt(12)
  this.password = await bcrypt.hash(this.password, salt)
  next()
})

// ── Instance method: compare password ────────────────────
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password)
}

// ── Instance method: safe public profile ─────────────────
userSchema.methods.toPublicJSON = function () {
  return {
    id: this._id,
    name: this.name,
    email: this.email,
    phone: this.phone,
    avatar: this.avatar,
    role: this.role,
    businessName: this.businessName,
    businessType: this.businessType,
    description: this.description,
    locationMeta: this.locationMeta,
    isVerified: this.isVerified,
    listingsCount: this.listingsCount,
    dealsCount: this.dealsCount,
    totalKgDiverted: this.totalKgDiverted,
    rating: this.rating,
    ratingCount: this.ratingCount,
    createdAt: this.createdAt,
  }
}

const User = mongoose.model('User', userSchema)
export default User
