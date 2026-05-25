import { useEffect, useMemo, useState, useCallback } from 'react'
import { listings as fallbackListings, stats as marketplaceStats } from '../data/marketplace'
import { geocodePlace, getListings, getSavedUserLocation, updateUserLocation } from '../services/marketplaceApi'

const LOCATION_PROMPT_KEY = 'supertaka_location_prompted'

function distanceMetres(from, coordinates) {
  if (!from || !coordinates) return null
  const [lng, lat] = coordinates
  if (!Number.isFinite(Number(lat)) || !Number.isFinite(Number(lng))) return null

  const earthRadius = 6371000
  const toRadians = (value) => (Number(value) * Math.PI) / 180
  const dLat = toRadians(lat - from.lat)
  const dLng = toRadians(lng - from.lng)
  const lat1 = toRadians(from.lat)
  const lat2 = toRadians(lat)
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2

  return Math.round(earthRadius * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)))
}

export function useMarketplace() {
  const [query, setQuery] = useState('')
  const [type, setType] = useState('All types')
  const [county, setCounty] = useState('All counties')
  const [locationQuery, setLocationQuery] = useState('')
  const [userLocation, setUserLocation] = useState(() => getSavedUserLocation())
  const [locationStatus, setLocationStatus] = useState(() => getSavedUserLocation() ? 'ready' : 'idle')
  const [volume, setVolume] = useState('Any volume')
  const [sortBy, setSortBy] = useState('match')
  const [listings, setListings] = useState([])
  const [stats] = useState(marketplaceStats)
  const [isLoading, setIsLoading] = useState(false)

  const fetchListings = useCallback(async ({ countyFilter, location } = {}) => {
    const params = { limit: 100, radiusKm: 100 }
    if (countyFilter && countyFilter !== 'All counties') params.county = countyFilter
    if (Number.isFinite(Number(location?.lat)) && Number.isFinite(Number(location?.lng))) {
      params.lat = location.lat
      params.lng = location.lng
    }

    try {
      const data = await getListings(params)
      setListings((data.listings || []).map((listing) => {
        const listingDistance = listing.distanceMetres ?? distanceMetres(location, listing.location?.coordinates || listing.coordinates)
        return listingDistance ? { ...listing, distanceMetres: listingDistance } : listing
      }))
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
      await fetchListings({ countyFilter: county, location: userLocation })
    })()
  }, [county, fetchListings, userLocation])

  const requestUserLocation = useCallback(async ({ rememberPrompt = true } = {}) => {
    if (!navigator.geolocation) {
      setLocationStatus('unsupported')
      return null
    }

    setLocationStatus('requesting')

    try {
      const position = await new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          maximumAge: 10 * 60 * 1000,
          timeout: 10000,
        })
      })
      const nextLocation = await updateUserLocation({
        lat: position.coords.latitude,
        lng: position.coords.longitude,
      })

      setUserLocation(nextLocation)
      setCounty('All counties')
      setLocationQuery(nextLocation.locationMeta?.formattedAddress || '')
      setLocationStatus('ready')
      if (rememberPrompt) sessionStorage.setItem(LOCATION_PROMPT_KEY, 'true')
      return nextLocation
    } catch {
      setLocationStatus('denied')
      if (rememberPrompt) sessionStorage.setItem(LOCATION_PROMPT_KEY, 'true')
      return null
    }
  }, [])

  useEffect(() => {
    if (userLocation || sessionStorage.getItem(LOCATION_PROMPT_KEY)) return
    void Promise.resolve().then(() => requestUserLocation())
  }, [requestUserLocation, userLocation])

  const searchLocation = useCallback(async () => {
    const trimmed = locationQuery.trim()
    if (!trimmed) {
      setCounty('All counties')
      return
    }

    setLocationStatus('searching')
    try {
      const location = await geocodePlace(trimmed)
      const nextLocation = {
        lat: location.lat,
        lng: location.lng,
        locationMeta: { formattedAddress: location.formattedAddress },
      }
      setUserLocation(nextLocation)
      setCounty('All counties')
      setLocationQuery(location.formattedAddress || trimmed)
      setLocationStatus('ready')
    } catch {
      setLocationStatus('not_found')
    }
  }, [locationQuery])

  const filteredListings = useMemo(() => {
    const normalised = query.trim().toLowerCase()

    return listings.filter((listing) => {
      const listingType = listing.wasteType || listing.type || ''
      const listingCounty = listing.locationMeta?.county || listing.location || ''
      const listingVolume = listing.volumeBand || listing.unit || ''
      const matchesType = type === 'All types' || listingType.toLowerCase() === type.toLowerCase()
      const matchesCounty =
        county === 'All counties' ||
        listingCounty.toLowerCase().includes(county.toLowerCase())
      const matchesVolume = volume === 'Any volume' || listingVolume === volume
      const matchesQuery =
        !normalised ||
        [
          listing.title,
          listingType,
          listing.description,
          listing.aiSubCategory,
          listingCounty,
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
      if (sortBy === 'distance') return (a.distanceMetres || (a.distanceKm || 999) * 1000) - (b.distanceMetres || (b.distanceKm || 999) * 1000)
      if (sortBy === 'newest') return new Date(a.createdAt || 0) - new Date(b.createdAt || 0)
      if (sortBy === 'price') return (Number(a.priceValue ?? a.price) || 0) - (Number(b.priceValue ?? b.price) || 0)
      if (a.distanceMetres && b.distanceMetres) return a.distanceMetres - b.distanceMetres
      return (b.aiConfidence || b.match || 0) - (a.aiConfidence || a.match || 0)
    })
  }, [filteredListings, sortBy])

  const clearFilters = useCallback(() => {
    setQuery('')
    setType('All types')
    setCounty('All counties')
    setLocationQuery('')
    setUserLocation(getSavedUserLocation())
    setLocationStatus(getSavedUserLocation() ? 'ready' : 'idle')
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
    locationQuery,
    locationStatus,
    query,
    requestUserLocation,
    searchLocation,
    setQuery,
    setCounty,
    setLocationQuery,
    setSortBy,
    stats,
    sortBy,
    type,
    setType,
    setVolume,
    userLocation,
    volume,
  }
}
