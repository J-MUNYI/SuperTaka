import { listings as fallbackListings, stats as fallbackStats } from '../data/marketplace'

const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api'

async function request(path) {
  const response = await fetch(`${API_BASE}${path}`)

  if (!response.ok) {
    throw new Error(`SuperTaka API request failed: ${response.status}`)
  }

  return response.json()
}

export async function getMarketplaceOverview() {
  try {
    return await request('/marketplace')
  } catch {
    return {
      listings: fallbackListings,
      stats: fallbackStats,
    }
  }
}
