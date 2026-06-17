import { BadgeCheck, Bookmark, CalendarClock, Eye, MapPin, MessageCircle, PackageCheck, Truck } from 'lucide-react'
import LocationMap from './LocationMap'
import { useNavigate } from 'react-router-dom'
import { expressInterest } from '../services/marketplaceApi'
import { useState } from 'react';

const badgeTone = {
  agri: 'bg-brand-mint text-brand-dark',
  plastic: 'bg-blue-100 text-blue-800',
  metal: 'bg-stone-200 text-stone-700',
  ewaste: 'bg-pink-100 text-pink-800',
  organic: 'bg-amber-200 text-amber-900',
}

export default function ListingCard({ listing }) {
  const listingType = listing.type || listing.wasteType || 'Waste'
  const coordinates = listing.location?.coordinates || listing.coordinates
  const matchScore = listing.match || listing.aiConfidence || 0
  const priceLabel = typeof listing.price === 'number'
    ? `${listing.currency || 'KES'} ${listing.price}${listing.priceUnit ? ` ${listing.priceUnit.replace('_', ' ')}` : ''}`
    : listing.price
  const distanceLabel = listing.distanceMetres
    ? `${(listing.distanceMetres / 1000).toFixed(1)} km away`
    : listing.distance
  const sellerName = listing.seller || listing.postedBy?.businessName || listing.postedBy?.name || 'Verified seller'

  return (
    <article className={`card-base rounded-lg p-3 ${listing.featured ? 'border-brand-light border-2' : ''}`}>
      <div className="flex items-start justify-between gap-3 mb-2">
        <div>
          <h2 className="text-sm font-semibold text-brand-darkest">
            {listing.title} - {listing.quantity}
          </h2>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-[10px] text-stone-500">
            {listing.verified && (
              <span className="inline-flex items-center gap-1 text-brand-light">
                <BadgeCheck size={12} />
                Verified seller
              </span>
            )}
            <span>{listing.responseTime}</span>
            <span>{listing.trades} completed trades</span>
          </div>
        </div>
        <span className={`rounded-full px-2 py-1 text-[10px] ${badgeTone[listing.tone] || badgeTone[listingType.toLowerCase()] || 'bg-brand-pale text-brand-dark'}`}>
          {listingType}
        </span>
      </div>

      {/* ── Location map ─────────────────────────────── */}
      <div className="mb-2">
        <LocationMap
          locationMeta={listing.locationMeta}
          coordinates={coordinates}
          height={140}
        />
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mb-2 text-[11px] text-brand-accent">
        <span className="inline-flex items-center gap-1">
          <span className="h-1 w-1 rounded-full bg-brand-leaf" />
          {sellerName}
        </span>
        <span>{listing.posted}</span>
        {distanceLabel && <span>{distanceLabel}</span>}
      </div>
      <p className="text-xs leading-5 text-stone-600 mb-3">{listing.description}</p>
      <div className="mb-3 grid grid-cols-2 gap-2 text-[11px] text-brand-dark sm:grid-cols-4">
        <Info icon={PackageCheck} label={listing.minimumOrder} />
        <Info icon={Truck} label={listing.logistics} />
        <Info icon={CalendarClock} label={listing.expires} />
        <Info icon={BadgeCheck} label={listing.quality} />
      </div>
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-t border-brand-pale pt-3">
        <div>
          <div className="text-sm font-medium text-brand">{priceLabel}</div>
          <div className="text-[10px] text-stone-500 mt-0.5">{listing.terms}</div>
        </div>
        <div className="flex flex-col sm:items-end gap-2">
          <div className="flex items-center gap-2">
            <div className="h-1.5 w-10 rounded-full bg-brand-pale overflow-hidden">
              <div className="h-full rounded-full bg-brand-light" style={{ width: `${matchScore}%` }} />
            </div>
            <span className="text-[10px] text-brand-dark">{matchScore}% match</span>
          </div>
          <div className="flex gap-2">
            <button className="btn-secondary flex items-center gap-1 px-3 py-1.5 text-xs" title="Save listing">
              <Bookmark size={13} />
              Save
            </button>
            <button className="btn-secondary flex items-center gap-1 px-3 py-1.5 text-xs" title="View listing details">
              <Eye size={13} />
              Details
            </button>
            <button className="btn-primary flex items-center gap-1 px-3 py-1.5 text-xs" title="Contact seller">
              <MessageCircle size={13} />
              Contact
            </button>
          </div>
        </div>
      </div>
    </article>
  )
}

// eslint-disable-next-line no-unused-vars
function Info({ icon: Icon, label }) {
  return (
    <span className="inline-flex min-h-8 items-center gap-1.5 rounded-md border border-brand-pale bg-brand-foam px-2 py-1">
      <Icon size={13} className="shrink-0 text-brand-light" />
      {label}
    </span>
  )
}
