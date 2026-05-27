/**
 * Geocoding utilities for SuperTaka
 *
 * Uses OpenCage Geocoding API 
 * Sign up at: https://opencagedata.com/api
 *
 * Why OpenCage over Google Maps?
 *  - Free tier is generous
 *  - No credit card needed to start
 *  - Returns Kenyan county data reliably
 */

const OPENCAGE_BASE = 'https://api.opencagedata.com/geocode/v1/json'

/**
 * Reverse geocode: coordinates → human-readable location
 * @param {number} lat
 * @param {number} lng
 * @returns {Promise<{county, subCounty, town, formattedAddress}>}
 */
export async function reverseGeocode(lat, lng) {
  try {
    const key = process.env.OPENCAGE_API_KEY

    // Validate numeric inputs
    const latitude = Number(lat)
    const longitude = Number(lng)
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
      console.warn('Geocoding: invalid coordinates provided')
      return emptyLocation()
    }

    // If no key configured, return graceful fallback
    if (!key || key === 'your_opencage_key_here') {
      console.warn('⚠️  OPENCAGE_API_KEY not set — location metadata will be empty')
      return emptyLocation()
    }

    const url = `${OPENCAGE_BASE}?q=${latitude}%20${longitude}&key=${key}&language=en&limit=1&no_annotations=1`

    const response = await fetch(url)
    if (!response.ok) throw new Error(`OpenCage HTTP ${response.status}`)

    const data = await response.json()

    if (!data.results?.length) return emptyLocation()

    const components = data.results[0].components
    const formatted = data.results[0].formatted

    return {
      // OpenCage returns Kenyan counties as "state_district" or "county"
      county: components.state_district || components.county || components.state || '',
      subCounty: components.suburb || components.city_district || '',
      town: components.city || components.town || components.village || '',
      formattedAddress: formatted || '',
    }
  } catch (err) {
    console.error('Geocoding error:', err.message)
    return emptyLocation()
  }
}

/**
 * Forward geocode: place name → coordinates
 * Useful for search ("listings near Kisumu")
 * @param {string} placeName
 * @returns {Promise<{lat, lng, formattedAddress}>}
 */
export async function forwardGeocode(placeName) {
  try {
    const key = process.env.OPENCAGE_API_KEY
    if (!key || key === 'your_opencage_key_here') return null

    const encoded = encodeURIComponent(placeName)
    const url = `${OPENCAGE_BASE}?q=${encoded}&key=${key}&language=en&limit=1&no_annotations=1`

    const response = await fetch(url)
    if (!response.ok) {
      throw new Error(`OpenCage HTTP ${response.status}`)
    }
    const data = await response.json()

    if (!data.results?.length) return null

    const { lat, lng } = data.results[0].geometry
    return {
      lat,
      lng,
      formattedAddress: data.results[0].formatted,
    }
  } catch (err) {
    console.error('Forward geocoding error:', err.message)
    return null
  }
}

function emptyLocation() {
  return { county: '', subCounty: '', town: '', formattedAddress: '' }
}
