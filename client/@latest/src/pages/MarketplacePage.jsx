import AiPanel from '../components/sections/AiPanel'
import HeroSearch from '../components/sections/HeroSearch'
import ListingCard from '../components/sections/ListingCard'
import MarketplaceFilters from '../components/sections/MarketplaceFilters'
import StatsStrip from '../components/sections/StatsStrip'
import { useMarketplace } from '../hooks/useMarketplace'

export default function MarketplacePage() {
  const marketplace = useMarketplace()

  return (
    <>
      <HeroSearch
        query={marketplace.query}
        setQuery={marketplace.setQuery}
        type={marketplace.type}
        setType={marketplace.setType}
      />
      <StatsStrip stats={marketplace.stats} />
      <section className="max-w-7xl mx-auto flex flex-col lg:flex-row bg-[#f9fdf5] min-h-[520px]">
        <MarketplaceFilters type={marketplace.type} setType={marketplace.setType} />
        <div className="flex-1 px-4 py-4">
          <div className="flex items-center justify-between gap-3 mb-3">
            <span className="text-sm font-medium text-brand-darkest">
              {marketplace.filteredListings.length} results near you
            </span>
            <div className="inline-flex items-center gap-2 rounded-md border border-brand-leaf bg-brand-pale px-2.5 py-1 text-[11px] text-brand-dark">
              <span className="h-2 w-2 rounded-full bg-brand-light" />
              SuperTaka AI matched
            </div>
          </div>
          <div className="space-y-3">
            {marketplace.isLoading ? (
              <div className="card-base text-sm text-brand-light">Loading marketplace matches...</div>
            ) : (
              marketplace.filteredListings.map((listing) => <ListingCard key={listing.id} listing={listing} />)
            )}
          </div>
        </div>
        <AiPanel />
      </section>
    </>
  )
}
