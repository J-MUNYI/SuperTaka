import { useEffect, useMemo, useState } from 'react'
import { listings as fallbackListings, stats as fallbackStats } from '../data/marketplace'
import { getMarketplaceOverview } from '../services/marketplaceApi'

export function useMarketplace() {
  const [query, setQuery] = useState('')
  const [type, setType] = useState('All types')
  const [county, setCounty] = useState('All counties')
  const [volume, setVolume] = useState('Any volume')
  const [sortBy, setSortBy] = useState('match')
  const [listings, setListings] = useState(fallbackListings)
  const [stats, setStats] = useState(fallbackStats)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let mounted = true

    getMarketplaceOverview()
      .then((data) => {
        if (!mounted) return
        setListings(data.listings || fallbackListings)
        setStats(data.stats || fallbackStats)
      })
      .finally(() => {
        if (mounted) setIsLoading(false)
      })

    return () => {
      mounted = false
    }
  }, [])

  const filteredListings = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()

    const filtered = listings.filter((listing) => {
      const matchesType = type === 'All types' || listing.type === type
      const matchesCounty = county === 'All counties' || listing.location.toLowerCase().includes(county.toLowerCase())
      const matchesVolume = volume === 'Any volume' || listing.volumeBand === volume
      const matchesQuery =
        !normalizedQuery ||
        [listing.title, listing.quantity, listing.description, listing.seller, listing.location, listing.quality]
          .join(' ')
          .toLowerCase()
          .includes(normalizedQuery)

      return matchesType && matchesCounty && matchesVolume && matchesQuery
    })

    return [...filtered].sort((a, b) => {
      if (sortBy === 'distance') return a.distanceKm - b.distanceKm
      if (sortBy === 'newest') return a.postedRank - b.postedRank
      if (sortBy === 'price') return a.priceValue - b.priceValue
      return b.match - a.match
    })
  }, [county, listings, query, sortBy, type, volume])

  const clearFilters = () => {
    setQuery('')
    setType('All types')
    setCounty('All counties')
    setVolume('Any volume')
    setSortBy('match')
  }

  const activeFilters = [
    type !== 'All types' ? type : null,
    county !== 'All counties' ? county : null,
    volume !== 'Any volume' ? volume : null,
  ].filter(Boolean)

  return {
    activeFilters,
    clearFilters,
    county,
    filteredListings,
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
