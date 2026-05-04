import { counties, wasteTypes } from '../../data/marketplace'

const volumeOptions = ['Any', '<100 kg', '100-1000 kg', '>1 t']
const tagTone = {
  agri: 'bg-brand-mint text-brand-dark',
  plastic: 'bg-blue-100 text-blue-800',
  metal: 'bg-stone-200 text-stone-700',
  ewaste: 'bg-pink-100 text-pink-800',
  organic: 'bg-amber-200 text-amber-900',
}

export default function MarketplaceFilters({ type, setType }) {
  return (
    <aside className="lg:w-48 lg:min-w-48 border-b lg:border-b-0 lg:border-r border-brand-mint bg-brand-pale px-4 py-4">
      <div className="text-[10px] font-medium uppercase tracking-[0.18em] text-brand-light mb-3">Filters</div>
      <FilterGroup label="Waste type">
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
        {counties.map((county, index) => (
          <span key={county} className={`tag border-brand-leaf text-brand-light ${index === 0 ? 'tag-active' : 'bg-brand-pale'}`}>
            {county}
          </span>
        ))}
      </FilterGroup>
      <FilterGroup label="Volume">
        {volumeOptions.map((volume, index) => (
          <span key={volume} className={`tag border-brand-leaf text-brand-light ${index === 0 ? 'tag-active' : 'bg-brand-pale'}`}>
            {volume}
          </span>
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
