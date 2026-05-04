import { Bookmark, MapPin, Send } from 'lucide-react'

const badgeTone = {
  agri: 'bg-brand-mint text-brand-dark',
  plastic: 'bg-blue-100 text-blue-800',
  metal: 'bg-stone-200 text-stone-700',
  ewaste: 'bg-pink-100 text-pink-800',
  organic: 'bg-amber-200 text-amber-900',
}

export default function ListingCard({ listing }) {
  return (
    <article className={`card-base rounded-lg p-3 ${listing.featured ? 'border-brand-light border-2' : ''}`}>
      <div className="flex items-start justify-between gap-3 mb-2">
        <h2 className="text-sm font-medium text-brand-darkest">
          {listing.title} - {listing.quantity}
        </h2>
        <span className={`rounded-full px-2 py-1 text-[10px] ${badgeTone[listing.tone]}`}>
          {listing.type}
        </span>
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mb-2 text-[11px] text-brand-accent">
        <span className="inline-flex items-center gap-1">
          <span className="h-1 w-1 rounded-full bg-brand-leaf" />
          {listing.seller}
        </span>
        <span className="inline-flex items-center gap-1">
          <MapPin size={12} />
          {listing.location} · {listing.distance}
        </span>
        <span>{listing.posted}</span>
      </div>
      <p className="text-xs leading-5 text-stone-600 mb-3">{listing.description}</p>
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-t border-brand-pale pt-3">
        <div>
          <div className="text-sm font-medium text-brand">{listing.price}</div>
          <div className="text-[10px] text-stone-500 mt-0.5">{listing.terms}</div>
        </div>
        <div className="flex flex-col sm:items-end gap-2">
          <div className="flex items-center gap-2">
            <div className="h-1.5 w-10 rounded-full bg-brand-pale overflow-hidden">
              <div className="h-full rounded-full bg-brand-light" style={{ width: `${listing.match}%` }} />
            </div>
            <span className="text-[10px] text-brand-dark">{listing.match}% match</span>
          </div>
          <div className="flex gap-2">
            <button className="btn-secondary flex items-center gap-1 px-3 py-1.5 text-xs">
              <Bookmark size={13} />
              Save
            </button>
            <button className="btn-primary flex items-center gap-1 px-3 py-1.5 text-xs">
              <Send size={13} />
              Interest
            </button>
          </div>
        </div>
      </div>
    </article>
  )
}
