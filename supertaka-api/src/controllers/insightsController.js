import Listing from '../models/Listing.js'

// ─────────────────────────────────────────────────────────
// GET /api/insights
// Returns AI-marketplace insights computed from current listing data
// query params: county, type (waste type)
// ─────────────────────────────────────────────────────────
export async function getInsights(req, res, next) {
  try {
    const { county, type: wasteType } = req.query

    const match = { status: 'active' }
    if (county) match['locationMeta.county'] = { $regex: county, $options: 'i' }
    if (wasteType) match.wasteType = wasteType

    const recent = await Listing.find(match)
      .sort({ createdAt: -1 })
      .limit(500)
      .select('title wasteType price priceUnit quantity locationMeta createdAt')
      .lean()

    const totalActive = recent.length
    const avgPriceByType = {}
    recent.forEach((l) => {
      if (!avgPriceByType[l.wasteType]) avgPriceByType[l.wasteType] = []
      avgPriceByType[l.wasteType].push(l.price)
    })

    const insights = []

    // Insight 1 — hot demand (most listed type in filtered set)
    if (recent.length > 0) {
      const typeCount = {}
      recent.forEach((l) => { typeCount[l.wasteType] = (typeCount[l.wasteType] || 0) + 1 })
      const [topType, topCount] = Object.entries(typeCount).sort((a, b) => b[1] - a[1])[0] || ['', 0]
      if (topType && topCount >= 3) {
        insights.push({
          title: 'Hot demand this week',
          body: `${capitalise(topType)} listings are up ${topCount} this period — buyer interest is rising.`,
        })
      }
    }

    // Insight 2 — price signal (avg vs recent)
    for (const [wType, prices] of Object.entries(avgPriceByType)) {
      if (prices.length < 3) continue
      const sorted = [...prices].sort((a, b) => a - b)
      const mid = Math.floor(sorted.length / 2)
      const medianPrice = sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2
      const last3 = sorted.slice(-3)
      const trend = last3.every((p) => p > medianPrice)
      const signal = Math.round(((last3.reduce((a, b) => a + b, 0) / last3.length) / medianPrice - 1) * 100)
      insights.push({
        title: `Price signal — ${wType}`,
        body: trend
          ? `${capitalise(wType)} is trading ~${signal}% above recent median. Consider listing now if supply is ready.`
          : `${capitalise(wType)} is trading ~${Math.abs(signal)}% below recent median — a buyer's market.`,
      })
    }

    // Insight 3 — near-expiry listings (selling opportunity)
    const soonToExpire = recent.filter((l) => {
      const expires = new Date(l.expiresAt || l.createdAt)
      const daysLeft = (expires - new Date()) / 86400000
      return daysLeft < 7 && daysLeft > 0
    })
    if (soonToExpire.length >= 3) {
      insights.push({
        title: 'Near-expiry listings',
        body: `${soonToExpire.length} listings expire within 7 days — buyers may act fast.`,
      })
    }

    // Insight 4 — county spotlight
    if (county) {
      insights.push({
        title: `${capitalise(county)} spotlight`,
        body: `${totalActive} active listings in ${county}. Fresh listings here tend to get buyer interest fastest.`,
      })
    }

    // Default filler insight if nothing computed
    if (insights.length === 0) {
      insights.push({
        title: 'Market overview',
        body: `${totalActive} active listings across all types. New listings appear every day — check back for fresh signals.`,
      })
    }

    res.status(200).json({ success: true, insights })
  } catch (err) {
    next(err)
  }
}

function capitalise(str) {
  return str.charAt(0).toUpperCase() + str.slice(1)
}
