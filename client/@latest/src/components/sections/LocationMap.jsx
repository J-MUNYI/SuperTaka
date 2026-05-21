import { useState } from 'react'
import { MapPin, ExternalLink } from 'lucide-react'

/**
 * LocationMap — shows an embedded OSM map for a listing's geo coordinates.
 * No API key required; uses OpenStreetMap tiles via free iframe embed.
 * Falls back to a "View on OpenCage" link when coordinates are absent.
 */
export default function LocationMap({ locationMeta, coordinates, height = 160 }) {
  const [show, setShow] = useState(false)

  // coordinates: [longitude, latitude]  (MongoDB GeoJSON order)
  const lng = coordinates?.[0]
  const lat = coordinates?.[1]
  const hasCoords = !isNaN(lat) && !isNaN(lng)

  const address = [
    locationMeta?.town,
    locationMeta?.subCounty,
    locationMeta?.county,
  ].filter(Boolean).join(', ') || locationMeta?.formattedAddress || 'Location unavailable'

  // OpenStreetMap embed URL (no key required)
  const osmEmbed = hasCoords
    ? `https://www.openstreetmap.org/export/embed.html?bbox=${lng - 0.01},${lat - 0.01},${lng + 0.01},${lat + 0.01}&layer=mapnik&marker=${lat},${lng}`
    : `https://www.openstreetmap.org/search?query=${encodeURIComponent(address)}`

  if (!hasCoords && !locationMeta?.formattedAddress) {
    return (
      <div className="rounded-md border border-brand-pale bg-brand-foam px-3 py-2 flex items-center gap-2 text-[11px] text-stone-500">
        <MapPin size={13} />
        {address}
      </div>
    )
  }

  return (
    <div className="rounded-md border border-brand-mint overflow-hidden">
      {!show && (
        <button
          type="button"
          className="flex w-full items-center justify-between px-3 py-2 text-[11px] text-brand-light bg-brand-foam hover:bg-brand-pale transition-colors"
          onClick={() => setShow(true)}
        >
          <span className="inline-flex items-center gap-1.5">
            <MapPin size={13} />
            {address}
          </span>
          <ExternalLink size={12} />
        </button>
      )}
      {show && (
        <>
          <button
            type="button"
            className="flex w-full items-center justify-between px-3 py-1.5 text-[10px] text-brand-light bg-brand-foam hover:bg-brand-pale transition-colors border-b border-brand-mint"
            onClick={() => setShow(false)}
          >
            <span className="inline-flex items-center gap-1.5">
              <MapPin size={12} />
              {address}
            </span>
            ✕ Hide map
          </button>
          <div style={{ height }}>
            <iframe
              title="Listing location"
              src={osmEmbed}
              width="100%"
              height={height}
              style={{ border: 0, display: 'block' }}
              loading="lazy"
              allowFullScreen
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </>
      )}
    </div>
  )
}
