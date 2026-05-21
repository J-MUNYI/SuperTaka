import Listing from '../models/Listing.js'
import User from '../models/User.js'

// ─────────────────────────────────────────────────────────
// GET /api/impact/stats
// Returns real aggregated impact numbers computed from listings collection
// query params: county (optional filter)
// ─────────────────────────────────────────────────────────
export async function getImpactStats(req, res, next) {
  try {
    const { county } = req.query

    const match = { status: 'active' }
    if (county) match['locationMeta.county'] = { $regex: county, $options: 'i' }

    const listings = await Listing.find(match)
    const totalKg = listings.reduce((sum, l) => sum + (l.quantity || 0) * (l.unit === 'tonnes' ? 1000 : l.unit === 'litres' ? l.wasteType === 'organic' ? 1 : 0.92 : 1), 0)
    const tonnesDiverted = totalKg / 1000
    const counties = await Listing.distinct('locationMeta.county', match)
    const smeBuyers = await User.countDocuments({ businessType: 'sme', role: { $in: ['buyer', 'both'] } })
    const co2eAvoided = tonnesDiverted * 0.35 // Kenya-specific EF: ~0.35 t CO2e per t waste diverted (avg)

    res.status(200).json({
      success: true,
      stats: [
        { label: 'Waste diverted', value: `${tonnesDiverted.toFixed(1)} t`, unit: 'tonnes' },
        { label: 'CO2e avoided', value: `${co2eAvoided.toFixed(1)} t`, unit: 'tonnes' },
        { label: 'SME buyer matches', value: smeBuyers, unit: 'count' },
        { label: 'Counties covered', value: counties.length, unit: 'count' },
      ],
      countyBreakdown: counties.map((c) => {
        const countyListings = listings.filter(
          (l) => (l.locationMeta?.county || '').toLowerCase() === c.toLowerCase()
        )
        const cKg = countyListings.reduce((s, l) => s + (l.quantity || 0), 0)
        return {
          county: c,
          tonnesDiverted: Number((cKg / 1000).toFixed(1)),
          co2eAvoided: Number(((cKg / 1000) * 0.35).toFixed(1)),
        }
      }),
    })
  } catch (err) {
    next(err)
  }
}
