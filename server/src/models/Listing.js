const mongoose = require('mongoose')

const listingSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    quantity: { type: String, required: true },
    type: { type: String, required: true },
    seller: { type: String, required: true },
    location: { type: String, required: true },
    description: { type: String, required: true },
    price: { type: String, required: true },
    match: { type: Number, default: 0 },
  },
  { timestamps: true },
)

module.exports = mongoose.model('Listing', listingSchema)
