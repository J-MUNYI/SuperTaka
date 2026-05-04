import { useEffect, useMemo, useState } from 'react'
import { listings as fallbackListings, stats as fallbackStats } from '../data/marketplace'
import { getMarketplaceOverview } from '../services/marketplaceApi'

export function useMarketplace() {
  const [query, setQuery] = useState('')
  const [type, setType] = useState('All types')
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

    return listings.filter((listing) => {
      const matchesType = type === 'All types' || listing.type === type
      const matchesQuery =
        !normalizedQuery ||
        [listing.title, listing.quantity, listing.description, listing.seller, listing.location]
          .join(' ')
          .toLowerCase()
          .includes(normalizedQuery)

      return matchesType && matchesQuery
    })
  }, [listings, query, type])

  return {
    filteredListings,
    isLoading,
    query,
    setQuery,
    stats,
    type,
    setType,
  }
}
