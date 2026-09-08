import { listings as fallbackListings } from '../data/marketplace'

const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api'

function getAuthHeaders() {
  const token = localStorage.getItem('supertaka_token')
  return token ? { Authorization: `Bearer ${token}` } : {}
}

function request(path, options = {}) {
  return fetch(`${API_BASE}${path}`, {
    ...options,
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...getAuthHeaders(), ...(options.headers || {}) },
  })
}

export function getSavedUserLocation() {
  const savedUser = JSON.parse(localStorage.getItem('supertaka_user') || '{}')
  const coordinates = savedUser?.location?.coordinates
  const [lng, lat] = Array.isArray(coordinates) ? coordinates : []

  if (!Number.isNaN(Number(lat)) && !Number.isNaN(Number(lng))) {
    if (Number(lat) === 0 && Number(lng) === 0) return null

    return {
      lat: Number(lat),
      lng: Number(lng),
      locationMeta: savedUser.locationMeta || null,
    }
  }

  return null
}

// ── Listings ────────────────────────────────────────────
export async function getListings(params = {}) {
  const query = new URLSearchParams()
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') query.set(k, v)
  })

  const savedLocation = getSavedUserLocation()
  if (!query.has('lat') && !query.has('lng') && savedLocation) {
    query.set('lat', String(savedLocation.lat))
    query.set('lng', String(savedLocation.lng))
  }

  try {
    const res = await request('/listings?' + query.toString())
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return await res.json()
  } catch {
    return { success: true, total: fallbackListings.length, page: 1, pages: 1, listings: fallbackListings }
  }
}

export async function updateUserLocation({ lat, lng }) {
  const res = await request('/auth/update-location', {
    method: 'PATCH',
    body: JSON.stringify({ latitude: lat, longitude: lng }),
  })
  const data = await res.json()
  if (!res.ok || !data.success) throw new Error(data.message || 'Could not update your location.')

  const savedUser = JSON.parse(localStorage.getItem('supertaka_user') || '{}')
  const nextUser = {
    ...savedUser,
    location: { type: 'Point', coordinates: [lng, lat] },
    locationMeta: data.locationMeta,
  }
  localStorage.setItem('supertaka_user', JSON.stringify(nextUser))

  return {
    lat,
    lng,
    locationMeta: data.locationMeta,
  }
}

export async function geocodePlace(query) {
  const res = await request(`/geocoding/forward?q=${encodeURIComponent(query)}`)
  const data = await res.json()
  if (!res.ok || !data.success) throw new Error(data.message || 'Location not found.')
  return data.location
}

// ── Impact stats ────────────────────────────────────────
export async function getImpactStats() {
  try {
    const res = await request('/impact/stats')
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return await res.json()
  } catch {
    // Fall back to — seed data matches the DB shape aggregated at query time
    return {
      success: true,
      stats: [
        { label: 'Waste diverted', value: '52 t', unit: 'tonnes' },
        { label: 'CO2e avoided', value: '18.4 t', unit: 'tonnes' },
        { label: 'SME buyer matches', value: 142, unit: 'count' },
        { label: 'Counties covered', value: 12, unit: 'count' },
      ],
      countyBreakdown: [
        { county: 'Nairobi', tonnesDiverted: 22, co2eAvoided: 7.8 },
        { county: 'Kisumu', tonnesDiverted: 12, co2eAvoided: 4.2 },
        { county: 'Mombasa', tonnesDiverted: 8, co2eAvoided: 2.9 },
        { county: 'Nakuru', tonnesDiverted: 10, co2eAvoided: 3.5 },
      ],
    }
  }
}

// ── AI Insights ────────────────────────────────────────
export async function getInsights(params = {}) {
  const query = new URLSearchParams()
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') query.set(k, String(v))
  })

  try {
    const res = await request(`/insights?${query.toString()}`)
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return await res.json()
  } catch {
    return {
      success: true,
      insights: [
        { title: 'Hot demand this week', body: 'Biomass processors near Kisumu are actively seeking sugarcane bagasse.' },
        { title: 'Price insight', body: 'HDPE offcuts are trading 12% above average this week.' },
        { title: 'Classify my waste', body: 'Upload a photo and SuperTaka AI can identify type, quality, and buyer fit.' },
      ],
    }
  }
}

// ── Single listing ─────────────────────────────────────
export async function getListing(id) {
  try {
    const res = await request(`/listings/${id}`)
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return await res.json()
  } catch (err) {
    console.error('getListing failed:', err)
    return null
  }
}

export async function getMyListings() {
  try {
    const res = await request('/listings/my')
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return await res.json()
  } catch (err) {
    console.error('getMyListings failed:', err)
    return { success: true, listings: [] }
  }
}

// ── Express buyer interest ────────────────────────────
export async function expressInterest(listingId, message = '') {
  try {
    const res = await request(`/listings/${listingId}/interest`, {

      method: 'POST',
      body: JSON.stringify({ message }),
    })
    return await res.json()
  } catch (err) {
    console.error('expressInterest failed:', err)
    return { success: false, message: err.message }
  }
}

// ── Auth: current user ─────────────────────────────────
export async function getCurrentUser() {
  try {
    const res = await request('/auth/me')
    if (!res.ok) return null
    const data = await res.json()
    return data.success ? data.user : null
  } catch {
    return null
  }
}

// ── Auth: login ────────────────────────────────────────
export async function login(email, password) {
  const res = await request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })
  return res.json()
}

export async function register(payload) {
  const res = await request('/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
  return res.json()
}

// ── SMS ─────────────────────────────────────────────────────
export async function sendSMS(message, recipients, senderId) {
  const res = await request('/sms/send/bulk', {
    method: 'POST',
    body: JSON.stringify({ message, recipients, senderId }),
  })
  return res.json()
}

export async function sendTestSMS(message, recipients, senderId) {
  const res = await request('/sms/send/test', {
    method: 'POST',
    body: JSON.stringify({ message, recipients, senderId }),
  })
  return res.json()
}
