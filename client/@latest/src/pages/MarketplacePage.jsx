import { useState } from 'react'
import { Filter, RotateCcw } from 'lucide-react'
import AiPanel from '../components/sections/AiPanel'
import HeroSearch from '../components/sections/HeroSearch'
import ListingCard from '../components/sections/ListingCard'
import MarketplaceFilters from '../components/sections/MarketplaceFilters'
import StatsStrip from '../components/sections/StatsStrip'
import TestimonialsTabs from '../components/sections/TestimonialsTabs'
import { useMarketplace } from '../hooks/useMarketplace'
import { sortOptions, tickerItems } from '../data/marketplace'

export default function MarketplacePage() {
  const marketplace = useMarketplace()
  const [filtersOpen, setFiltersOpen] = useState(false)

  return (
    <>
      <HeroSearch
        query={marketplace.query}
        setQuery={marketplace.setQuery}
        type={marketplace.type}
        setType={marketplace.setType}
      />
      <StatsStrip stats={marketplace.stats} />
      <Ticker items={tickerItems} />


      <section className="w-full mx-0 flex flex-col lg:flex-row bg-[#f9fdf5] min-h-[calc(100vh-240px)]">
        <MarketplaceFilters
          county={marketplace.county}
          isOpen={filtersOpen}
          locationQuery={marketplace.locationQuery}
          locationStatus={marketplace.locationStatus}
          onClose={() => setFiltersOpen(false)}
          onLocationSearch={marketplace.searchLocation}
          onUseMyLocation={marketplace.requestUserLocation}
          setCounty={marketplace.setCounty}
          setLocationQuery={marketplace.setLocationQuery}
          setType={marketplace.setType}
          setVolume={marketplace.setVolume}
          type={marketplace.type}
          userLocation={marketplace.userLocation}
          volume={marketplace.volume}
        />
        <div className="flex-1 px-4 py-4 min-h-0">
          <div className="mb-3 flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="text-sm font-semibold text-brand-darkest">
                  {marketplace.filteredListings.length} results {marketplace.userLocation ? 'near you' : 'available'}
                </span>
                <div className="mt-1 flex flex-wrap gap-1.5">
                  {marketplace.activeFilters.length > 0 ? (
                    marketplace.activeFilters.map((filter) => (
                      <span key={filter} className="rounded-full bg-brand-pale px-2 py-1 text-[10px] text-brand-light">
                        {filter}
                      </span>
                    ))
                  ) : (
                    <span className="text-[11px] text-stone-500">All listings, ranked by buyer fit</span>
                  )}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button className="btn-secondary flex items-center gap-2 px-3 py-2 text-xs lg:hidden" onClick={() => setFiltersOpen(true)}>
                  <Filter size={14} />
                  Filters
                </button>
                <select
                  className="input-base w-auto py-2 text-xs"
                  value={marketplace.sortBy}
                  onChange={(event) => marketplace.setSortBy(event.target.value)}
                  aria-label="Sort listings"
                >
                  {sortOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <button className="btn-secondary flex items-center gap-1 px-3 py-2 text-xs" onClick={marketplace.clearFilters}>
                  <RotateCcw size={13} />
                  Clear
                </button>
                <div className="inline-flex items-center gap-2 rounded-md border border-brand-leaf bg-brand-pale px-2.5 py-2 text-[11px] text-brand-dark">
                  <span className="h-2 w-2 rounded-full bg-brand-light animate-soft-pulse" />
                  SuperTaka AI matched
                </div>
              </div>
            </div>
          </div>
          <div className="space-y-3">
            {marketplace.isLoading ? (
              <div className="card-base text-sm text-brand-light">Loading marketplace matches...</div>
            ) : marketplace.filteredListings.length === 0 ? (
              <div className="card-base rounded-lg p-6 text-center">
                <h2 className="text-base font-semibold text-brand-darkest">No listings match those filters</h2>
                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-stone-600">
                  Try removing a location, widening the volume range, or post the waste stream so buyers can come to you.
                </p>
                <div className="mt-4 flex justify-center gap-2">
                  <button className="btn-secondary" onClick={marketplace.clearFilters}>Reset filters</button>
                  <a className="btn-primary" href="/post">Post waste</a>
                </div>
              </div>
            ) : (
              marketplace.filteredListings.map((listing) => <ListingCard key={listing.id} listing={listing} />)
            )}
          </div>
        </div>
        <AiPanel
          listings={marketplace.filteredListings}
          selectedFilters={marketplace.activeFilters}
          topMatch={marketplace.filteredListings[0]}
          userLocation={marketplace.userLocation}
        />
      </section>
      <TestimonialsTabs />
    </>
  )
}

function Ticker({ items }) {
  const repeatedItems = [...items, ...items]

  return (
    <div className="overflow-hidden border-y border-brand-mint bg-white">
      <div className="flex w-max animate-marquee gap-8 px-4 py-2 text-xs font-medium text-brand-light">
        {repeatedItems.map((item, index) => (
          <span key={`${item}-${index}`} className="inline-flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-leaf" />
            {item}
          </span>
        ))}
      </div>
    </div>
  )
}
