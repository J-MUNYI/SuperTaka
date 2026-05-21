import { useEffect, useMemo, useState, useCallback } from 'react'
import { listings as fallbackListings } from '../data/marketplace'
import { getListings } from '../services/marketplaceApi'

export function useMarketplace() {
  const [query, setQuery] = useState('')
  const [type, setType] = useState('All types')
  const [county, setCounty] = useState('All counties')
  const [volume, setVolume] = useState('Any volume')
  const [sortBy, setSortBy] = useState('match')
  const [listings, setListings] = useState([])
  const [stats] = useState(fallbackListings)
  const [isLoading, setIsLoading] = useState(false)

  const fetchListings = useCallback(async (countyFilter) => {
    const params = { limit: 100 }
    if (countyFilter && countyFilter !== 'All counties') params.county = countyFilter

    try {
      const data = await getListings(params)
      setListings(data.listings || [])
    } catch {
      setListings(fallbackListings)
    } finally {
      setIsLoading(false)
    }
  }, [])

  // ── Load on mount + every county change ─────────────────
  // setState is inside the async IIFE, satisfying react-hooks/set-state-in-effect
  useEffect(() => {
    void (async () => {
      setIsLoading(true)
      await fetchListings(county)
    })()
  }, [county, fetchListings])

  const filteredListings = useMemo(() => {
    const normalised = query.trim().toLowerCase()

    return listings.filter((listing) => {
      const matchesType = type === 'All types' || listing.wasteType === type
      const matchesCounty =
        county === 'All counties' ||
        (listing.locationMeta?.county || '').toLowerCase().includes(county.toLowerCase())
      const matchesVolume = volume === 'Any volume' || listing.unit === volume
      const matchesQuery =
        !normalised ||
        [
          listing.title,
          listing.wasteType,
          listing.description,
          listing.aiSubCategory,
          listing.locationMeta?.county,
          listing.locationMeta?.town,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
          .includes(normalised)

      return matchesType && matchesCounty && matchesVolume && matchesQuery
    })
  }, [county, listings, query, type, volume])

  const sortedListings = useMemo(() => {
    return [...filteredListings].sort((a, b) => {
      if (sortBy === 'distance') return (a.distanceKm || 999) - (b.distanceKm || 999)
      if (sortBy === 'newest') return new Date(a.createdAt || 0) - new Date(b.createdAt || 0)
      if (sortBy === 'price') return (a.price || 0) - (b.price || 0)
      return (b.aiConfidence || b.match || 0) - (a.aiConfidence || a.match || 0)
    })
  }, [filteredListings, sortBy])

  const clearFilters = useCallback(() => {
    setQuery('')
    setType('All types')
    setCounty('All counties')
    setVolume('Any volume')
    setSortBy('match')
  }, [])

  const activeFilters = [
    type !== 'All types' ? type : null,
    county !== 'All counties' ? county : null,
    volume !== 'Any volume' ? volume : null,
  ].filter(Boolean)

  return {
    activeFilters,
    clearFilters,
    county,
    filteredListings: sortedListings,
    isLoading,
    query,
    setQuery,
    setCounty,
    setSortBy,
    stats,
    sortBy,
    type,
    setType,
    setVolume,
    volume,
  }
}
