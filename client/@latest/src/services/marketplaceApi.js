import { listings as fallbackListings } from '../data/marketplace'

const API_BASE = import.meta.env.VITE_API_BASE_URL || ''

async function getAuthHeaders() {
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

// ── Listings ────────────────────────────────────────────
export async function getListings(params = {}) {
  const query = new URLSearchParams()
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') query.set(k, v)
  })

  // Seed user location from localStorage (set at login / update-location)
  const savedUser = JSON.parse(localStorage.getItem('supertaka_user') || '{}')
  if (savedUser?.locationMeta?.county) query.set('county', savedUser.locationMeta.county)
  if (savedUser?.location?.coordinates) {
    const [lng, lat] = savedUser.location.coordinates
    if (!isNaN(lat) && !isNaN(lng)) {
      query.set('lat', String(lat))
      query.set('lng', String(lng))
    }
  }

  try {
    const res = await request('/api/listings?' + query.toString())
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return await res.json()
  } catch {
    return { success: true, total: fallbackListings.length, page: 1, pages: 1, listings: fallbackListings }
  }
}

// ── Impact stats ────────────────────────────────────────
export async function getImpactStats() {
  try {
    const res = await request('/api/impact/stats')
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
    const res = await request(`/api/insights?${query.toString()}`)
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
    const res = await request(`/api/listings/${id}`)
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return await res.json()
  } catch (err) {
    console.error('getListing failed:', err)
    return null
  }
}

// ── Express buyer interest ────────────────────────────
export async function expressInterest(listingId, message = '') {
  try {
    const res = await request(`/api/listings/${listingId}/interest`, {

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
    const res = await request('/api/auth/me')
    if (!res.ok) return null
    const data = await res.json()
    return data.success ? data.user : null
  } catch {
    return null
  }
}

// ── Auth: login ────────────────────────────────────────
export async function login(email, password) {
  const res = await request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })
  return res.json()
}

// ── Auth: register ─────────────────────────────────────
export async function register(payload) {
  const res = await request('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
  return res.json()
}
