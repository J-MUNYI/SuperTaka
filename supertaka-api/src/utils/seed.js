/**
 * Seed script — populates MongoDB with test users and listings
 * Run with: npm run seed
 */

import 'dotenv/config'
import mongoose from 'mongoose'
import User from '../models/User.js'
import Listing from '../models/Listing.js'

const USERS = [
  {
    name: 'Joan Njoroge',
    email: 'joan@supertaka.co.ke',
    password: 'password123',
    phone: '0712345678',
    role: 'generator',
    businessName: 'Green Farms Ltd',
    businessType: 'sme',
    location: { type: 'Point', coordinates: [36.8219, -1.2921] },
    locationMeta: { county: 'Nairobi', subCounty: 'Westlands', town: 'Parklands', formattedAddress: 'Parklands, Nairobi, Kenya' },
  },
  {
    name: 'Kamau Recyclers',
    email: 'kamau@recycle.co.ke',
    password: 'password123',
    role: 'buyer',
    businessName: 'Kamau Recyclers Ltd',
    businessType: 'corporation',
    location: { type: 'Point', coordinates: [37.0833, -0.1] },
    locationMeta: { county: 'Murang\'a', subCounty: '', town: 'Thika', formattedAddress: 'Thika, Murang\'a, Kenya' },
  },
  {
    name: 'Atieno Farm',
    email: 'atieno@farm.co.ke',
    password: 'password123',
    role: 'generator',
    businessName: 'Atieno Sugar Farm',
    businessType: 'cooperative',
    location: { type: 'Point', coordinates: [34.7617, -0.0917] },
    locationMeta: { county: 'Kisumu', subCounty: '', town: 'Kisumu', formattedAddress: 'Kisumu, Kenya' },
  },
]

const LISTINGS = (userIds) => [
  {
    title: 'Sugarcane bagasse — 2,000 kg',
    description: 'Dry bagasse from sugar processing. Good for biomass energy, animal feed, or composting. Available weekly.',
    wasteType: 'agricultural',
    aiSubCategory: 'Sugarcane bagasse',
    aiPotentialUses: ['Biomass fuel', 'Animal feed', 'Composting'],
    aiConfidence: 92,
    quantity: 2000, unit: 'kg', frequency: 'weekly',
    price: 4, priceUnit: 'per_kg', isNegotiable: true,
    location: { type: 'Point', coordinates: [34.7617, -0.0917] },
    locationMeta: { county: 'Kisumu', town: 'Kisumu', formattedAddress: 'Kisumu, Kenya' },
    pickupAvailable: true,
    postedBy: userIds[2],
    status: 'active',
  },
  {
    title: 'HDPE plastic offcuts — 500 kg',
    description: 'Clean HDPE offcuts from pipe manufacturing. Sorted and baled. Suitable for recycling into new pellets.',
    wasteType: 'plastic',
    aiSubCategory: 'HDPE plastic',
    aiPotentialUses: ['Recycled pellets', 'New pipe production', 'Plastic lumber'],
    aiConfidence: 88,
    quantity: 500, unit: 'kg', frequency: 'monthly',
    price: 28, priceUnit: 'per_kg', isNegotiable: false,
    location: { type: 'Point', coordinates: [36.8336, -1.3031] },
    locationMeta: { county: 'Nairobi', subCounty: 'Industrial Area', town: 'Nairobi', formattedAddress: 'Industrial Area, Nairobi' },
    pickupAvailable: true,
    postedBy: userIds[0],
    status: 'active',
  },
  {
    title: 'Used cooking oil — 800 L',
    description: 'Mixed vegetable oil from restaurant chain. Collected monthly. Ideal for biodiesel production or soap making.',
    wasteType: 'organic',
    aiSubCategory: 'Used cooking oil',
    aiPotentialUses: ['Biodiesel production', 'Soap making', 'Animal feed additive'],
    aiConfidence: 95,
    quantity: 800, unit: 'litres', frequency: 'monthly',
    price: 35, priceUnit: 'per_litre', isNegotiable: true,
    location: { type: 'Point', coordinates: [36.7825, -1.2697] },
    locationMeta: { county: 'Nairobi', subCounty: 'Westlands', town: 'Westlands', formattedAddress: 'Westlands, Nairobi' },
    pickupAvailable: false, deliveryAvailable: true, deliveryRadius: 20,
    postedBy: userIds[0],
    status: 'active',
  },
  {
    title: 'Scrap copper wire — 120 kg',
    description: 'Stripped copper wire from electrical projects. High purity, ready for smelting.',
    wasteType: 'metal',
    aiSubCategory: 'Copper wire',
    aiPotentialUses: ['Copper smelting', 'Cable recycling', 'Raw material'],
    aiConfidence: 91,
    quantity: 120, unit: 'kg', frequency: 'one_off',
    price: 450, priceUnit: 'per_kg', isNegotiable: true,
    location: { type: 'Point', coordinates: [39.6682, -4.0435] },
    locationMeta: { county: 'Mombasa', town: 'Mombasa', formattedAddress: 'Mombasa, Kenya' },
    pickupAvailable: true,
    postedBy: userIds[0],
    status: 'active',
  },
]

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI)
    console.log('✅ Connected to MongoDB')

    // Clear existing data
    await User.deleteMany({})
    await Listing.deleteMany({})
    console.log('🗑️  Cleared existing data')

    // Create users
    const users = await User.create(USERS)
    const userIds = users.map((u) => u._id)
    console.log(`✅ Created ${users.length} users`)

    // Create listings
    const listings = await Listing.create(LISTINGS(userIds))
    console.log(`✅ Created ${listings.length} listings`)

    console.log('\n📧 Test credentials:')
    USERS.forEach((u) => console.log(`   ${u.email} / ${u.password}  [${u.role}]`))
    console.log('\n🌿 Database seeded successfully!\n')

    process.exit(0)
  } catch (err) {
    console.error('❌ Seed error:', err)
    process.exit(1)
  }
}

seed()
