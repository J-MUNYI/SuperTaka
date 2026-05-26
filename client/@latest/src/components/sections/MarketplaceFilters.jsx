import { useState, useMemo, useRef, useEffect } from 'react'
import { Loader2, LocateFixed, MapPin, Search, SlidersHorizontal, X } from 'lucide-react'
import { counties, volumeOptions, wasteTypes } from '../../data/marketplace'

const tagTone = {
  agri: 'bg-brand-mint text-brand-dark',
  plastic: 'bg-blue-100 text-blue-800',
  metal: 'bg-stone-200 text-stone-700',
  ewaste: 'bg-pink-100 text-pink-800',
  organic: 'bg-amber-200 text-amber-900',
}

export default function MarketplaceFilters({
  county,
  isOpen,
  locationQuery,
  locationStatus,
  onClose,
  onLocationSearch,
  onUseMyLocation,
  setCounty,
  setLocationQuery,
  setType,
  setVolume,
  type,
  userLocation,
  volume,
}) {
  const isLocating = locationStatus === 'requesting' || locationStatus === 'searching'
  const locationLabel = userLocation?.locationMeta?.formattedAddress || userLocation?.locationMeta?.county

  return (
    <aside
      className={`${
        isOpen ? 'block' : 'hidden'
      } lg:block lg:w-56 lg:min-w-56 border-b lg:border-b-0 lg:border-r border-brand-mint bg-brand-pale px-4 py-4`}
    >
      <div className="mb-3 flex items-center justify-between">
        <div className="inline-flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.18em] text-brand-light">
          <SlidersHorizontal size={13} />
          Filters
        </div>
        <button className="lg:hidden rounded-md p-1 text-brand-light hover:bg-white" onClick={onClose} aria-label="Close filters">
          <X size={16} />
        </button>
      </div>
      <FilterGroup label="Waste type">
        <button
          onClick={() => setType('All types')}
          className={`tag ${type === 'All types' ? 'tag-active' : 'bg-white text-brand-light border-brand-leaf'}`}
        >
          All types
        </button>
        {wasteTypes.map((item) => (
          <button
            key={item.label}
            onClick={() => setType(type === item.label ? 'All types' : item.label)}
            className={`tag ${type === item.label ? 'tag-active' : tagTone[item.tone]}`}
          >
            {item.label}
          </button>
        ))}
      </FilterGroup>
      <FilterGroup label="Location">
        <div className="grid w-full gap-2">
          <div className="flex overflow-hidden rounded-md border border-brand-leaf bg-white">
            <input
              className="min-w-0 flex-1 px-2.5 py-2 text-xs text-brand-dark outline-none placeholder:text-stone-400"
              value={locationQuery}
              onChange={(event) => setLocationQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') onLocationSearch()
              }}
              placeholder="Search any town or area"
            />
            <button
              type="button"
              className="grid w-9 place-items-center text-brand-light hover:bg-brand-foam"
              onClick={onLocationSearch}
              aria-label="Search location"
              disabled={isLocating}
            >
              {locationStatus === 'searching' ? <Loader2 size={14} className="animate-spin" /> : <Search size={14} />}
            </button>
          </div>
          <button
            type="button"
            className="tag border-brand-leaf bg-white text-brand-light"
            onClick={onUseMyLocation}
            disabled={isLocating}
          >
            {locationStatus === 'requesting' ? <Loader2 size={13} className="animate-spin" /> : <LocateFixed size={13} />}
            Use my location
          </button>
          {locationLabel && (
            <div className="inline-flex items-start gap-1.5 rounded-md border border-brand-mint bg-white px-2 py-1.5 text-[10px] leading-4 text-brand-dark">
              <MapPin size={12} className="mt-0.5 shrink-0 text-brand-light" />
              <span>{locationLabel}</span>
            </div>
          )}
          {locationStatus === 'denied' && (
            <p className="text-[10px] leading-4 text-red-700">Location permission was not granted. You can still search a place manually.</p>
          )}
          {locationStatus === 'not_found' && (
            <p className="text-[10px] leading-4 text-red-700">I could not find that place. Try a nearby town or fuller address.</p>
          )}
        </div>
        <CountySelect county={county} setCounty={setCounty} />
      </FilterGroup>
      <FilterGroup label="Volume">
        {volumeOptions.map((item) => (
          <button
            key={item}
            onClick={() => setVolume(item)}
            className={`tag border-brand-leaf ${volume === item ? 'tag-active' : 'bg-white text-brand-light'}`}
          >
            {item}
          </button>
        ))}
      </FilterGroup>
    </aside>
  )
}

function FilterGroup({ label, children }) {
  return (
    <div className="mb-5">
      <div className="text-xs font-medium text-brand-dark mb-2">{label}</div>
      <div className="flex flex-wrap gap-1.5">{children}</div>
    </div>
  )
}

function CountySelect({ county, setCounty }) {
  const [isOpen, setIsOpen] = useState(false)
  const [search, setSearch] = useState('')
  const containerRef = useRef(null)

  const filteredCounties = useMemo(() => {
    const allOptions = ['All counties', ...counties]
    if (!search) return allOptions
    return allOptions.filter(c => c.toLowerCase().includes(search.toLowerCase()))
  }, [search])

  const selected = county || 'All counties'

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false)
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [isOpen])

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === 'Escape') setIsOpen(false)
    }
    if (isOpen) {
      document.addEventListener('keydown', handleEscape)
    }
    return () => document.removeEventListener('keydown', handleEscape)
  }, [isOpen])

  return (
    <div className="relative mt-1" ref={containerRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex w-full items-center justify-between rounded-md border border-brand-leaf bg-white px-2.5 py-2 text-xs text-brand-dark hover:bg-brand-pale"
      >
        <span className="truncate">{selected}</span>
        <svg className={`h-3 w-3 text-brand-light transition-transform ${isOpen ? 'rotate-180' : ''}`} viewBox="0 0 12 12" fill="none" stroke="currentColor">
          <path d="M3 4.5L6 7.5L9 4.5" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {isOpen && (
        <div className="absolute left-0 top-full z-20 mt-1 w-full rounded-md border border-brand-mint bg-white shadow-md max-h-60 overflow-y-auto">
          <div className="p-2">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search county..."
              className="w-full rounded-md border border-brand-leaf bg-white px-2 py-1.5 text-xs text-brand-dark outline-none placeholder:text-stone-400"
              autoFocus
            />
          </div>
          <div className="max-h-48 overflow-y-auto px-1 pb-1">
            {filteredCounties.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => { setCounty(c); setIsOpen(false); setSearch('') }}
                className={`w-full truncate rounded px-2.5 py-1.5 text-left text-xs hover:bg-brand-pale ${
                  county === c ? 'bg-brand-mint text-brand-darkest font-medium' : 'text-brand-dark'
                }`}
              >
                {c}
              </button>
            ))}
            {filteredCounties.length === 0 && (
              <p className="px-2.5 py-2 text-[10px] text-stone-500">No counties found</p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}