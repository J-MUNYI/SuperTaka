import { SlidersHorizontal, X } from 'lucide-react'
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
  onClose,
  setCounty,
  setType,
  setVolume,
  type,
  volume,
}) {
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
        {['All counties', ...counties].map((item) => (
          <button
            key={item}
            onClick={() => setCounty(item)}
            className={`tag border-brand-leaf ${county === item ? 'tag-active' : 'bg-white text-brand-light'}`}
          >
            {item}
          </button>
        ))}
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
