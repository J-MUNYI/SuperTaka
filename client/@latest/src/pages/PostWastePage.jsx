import { useState, useRef, useCallback } from 'react'
import { Camera, CheckCircle2, MapPin, Sparkles, Truck, Loader2, AlertCircle } from 'lucide-react'
import { wasteTypes } from '../data/marketplace'
import { geocodePlace, updateUserLocation } from '../services/marketplaceApi'

const API_BASE = import.meta.env.VITE_API_BASE_URL || ''

function authHeaders() {
  const token = localStorage.getItem('supertaka_token')
  return token ? { Authorization: `Bearer ${token}` } : {}
}

export default function PostWastePage() {
  // ── Form state ───────────────────────────────────────
  const [title, setTitle] = useState('')
  const [wasteType, setWasteType] = useState('')
  const [quantity, setQuantity] = useState('')
  const [condition, setCondition] = useState('')
  const [description, setDescription] = useState('')
  const [pickupLocation, setPickupLocation] = useState('')
  const [locationCoords, setLocationCoords] = useState(null)
  const [locationStatus, setLocationStatus] = useState('idle')
  const [specificLocation, setSpecificLocation] = useState('')
  const [price, setPrice] = useState('')
  const [minOrder, setMinOrder] = useState('')
  const [pickup, setPickup] = useState(true)
  const [delivery, setDelivery] = useState(false)
  const [recurring, setRecurring] = useState(false)

  // ── Photos & AI ──────────────────────────────────────
  const [photos, setPhotos] = useState([]) // { url, publicId }[]
  const fileInputRef = useRef(null)

  // ── AI classification result ─────────────────────────
  const [aiResult, setAiResult] = useState(null)
  const [aiLoading, setAiLoading] = useState(false)
  const [aiError, setAiError] = useState('')

  // ── Submit state ─────────────────────────────────────
  const [submitting, setSubmitting] = useState(false)
  const [submitMsg, setSubmitMsg] = useState(null) // { type: 'ok'|'err', text: string }

  // ── Geocode lat/lng ──────────────────────────────────
  const getCurrentPosition = useCallback(() => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) return reject(new Error('Location is not supported by this browser.'))
      navigator.geolocation.getCurrentPosition(
        (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        () => reject(new Error('Location permission was not granted.')),
        { enableHighAccuracy: true, timeout: 10000 }
      )
    })
  }, [])

  async function handleUseCurrentLocation() {
    setLocationStatus('requesting')
    try {
      const current = await getCurrentPosition()
      const location = await updateUserLocation(current)
      setLocationCoords(current)
      setPickupLocation(location.locationMeta?.formattedAddress || 'Current location')
      setLocationStatus('ready')
    } catch (err) {
      setLocationStatus('error')
      setSubmitMsg({ type: 'err', text: err.message })
    }
  }

  async function handleGeocodePickupLocation() {
    const query = [specificLocation, pickupLocation].filter(Boolean).join(', ')
    if (!query.trim()) {
      setSubmitMsg({ type: 'err', text: 'Enter a pickup town, estate, or address first.' })
      return null
    }

    setLocationStatus('searching')
    try {
      const location = await geocodePlace(query)
      const coords = { lat: location.lat, lng: location.lng }
      setLocationCoords(coords)
      setPickupLocation(location.formattedAddress || pickupLocation)
      setLocationStatus('ready')
      return coords
    } catch (err) {
      setLocationStatus('error')
      setSubmitMsg({ type: 'err', text: err.message })
      return null
    }
  }

  // ── AI classify text ─────────────────────────────────
  async function handleClassify() {
    const desc = description || condition || title
    if (!desc.trim()) {
      setAiError('Add a description or condition note first.')
      return
    }
    setAiError('')
    setAiLoading(true)
    setAiResult(null)
    try {
      const res = await fetch(`${API_BASE}/api/listings/classify-text`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify({ description: `${title}. ${condition}. ${description}`.trim() }),
      })
      const data = await res.json()
      if (!res.ok || !data.success) throw new Error(data.message || 'AI classification failed')
      setAiResult(data.classification)
    } catch (err) {
      setAiError(err.message)
    } finally {
      setAiLoading(false)
    }
  }

  // ── Upload photo ─────────────────────────────────────
  async function handlePhotoUpload(files) {
    for (const file of files) {
      try {
        const res = await fetch(`${API_BASE}/api/listings/classify-photo`, {
          method: 'POST',
          headers: authHeaders(),
          body: (() => { const fd = new FormData(); fd.append('hint', title); fd.append('photo', file); return fd })(),
        })
        const data = await res.json()
        if (res.ok && data.success && data.photoUrl) {
          setPhotos((prev) => [...prev, { url: data.photoUrl, publicId: data.publicId }])
        }
      } catch { /* skip individual failed uploads */ }
    }
  }

  // ── Publish listing ──────────────────────────────────
  async function handlePublish(e) {
    e.preventDefault()
    setSubmitMsg(null)

    if (!title.trim() || !description.trim() || !wasteType || !quantity.trim()) {
      setSubmitMsg({ type: 'err', text: 'Fill in all required fields.' })
      return
    }

    setSubmitting(true)
    try {
      const coords = locationCoords || await handleGeocodePickupLocation() || await getCurrentPosition()

      const res = await fetch(`${API_BASE}/api/listings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          wasteType,
          aiSubCategory: aiResult?.subCategory || '',
          aiPotentialUses: aiResult?.potentialUses || [],
          aiConfidence: aiResult?.confidence || 0,
          quantity: parseFloat(quantity) || 0,
          unit: 'kg',
          frequency: recurring ? 'weekly' : 'one_off',
          price: parseFloat(price) || 0,
          priceUnit: 'negotiable',
          isNegotiable: true,
          photos,
          latitude: coords.lat,
          longitude: coords.lng,
          pickupAvailable: pickup,
          deliveryAvailable: delivery,
          deliveryRadius: 20,
          expiresInDays: 30,
        }),
      })

      const data = await res.json()
      if (!res.ok || !data.success) throw new Error(data.message || 'Failed to publish listing')

      setSubmitMsg({ type: 'ok', text: 'Listing published successfully!' })
      // Reset form
      setTitle(''); setDescription(''); setQuantity(''); setCondition(''); setSpecificLocation('')
      setPhotos([]); setAiResult(null); setAiError('')
    } catch (err) {
      setSubmitMsg({ type: 'err', text: err.message })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-6">
        <div className="text-xs uppercase tracking-[0.2em] text-brand-accent mb-2">Create listing</div>
        <h1 className="font-display text-3xl font-bold text-brand-darkest">List a waste stream</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-stone-600">
          Structured listings help SuperTaka match the right buyers and reduce back-and-forth before collection.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_280px]">
        <form className="card-base rounded-lg grid gap-5" onSubmit={handlePublish}>

          {/* Step 1 – Waste details */}
          <Step title="1. Waste details">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Waste title">
                <input className="input-base" placeholder="Sugarcane bagasse" value={title} onChange={(e) => setTitle(e.target.value)} />
              </Field>
              <Field label="Waste type">
                <select className="input-base" value={wasteType} onChange={(e) => setWasteType(e.target.value)}>
                  <option value="" disabled>Select type</option>
                  {wasteTypes.map((type) => (
                    <option key={type.label} value={type.label}>{type.label}</option>
                  ))}
                </select>
              </Field>
              <Field label="Quantity">
                <input className="input-base" placeholder="2,000 kg" value={quantity} onChange={(e) => setQuantity(e.target.value)} />
              </Field>
              <Field label="Condition">
                <input className="input-base" placeholder="Dry, clean, sorted, baled…" value={condition} onChange={(e) => setCondition(e.target.value)} />
              </Field>
            </div>
            <Field label="Description">
              <textarea className="input-base min-h-28 resize-y" placeholder="Quality, collection cadence, storage, and buyer notes" value={description} onChange={(e) => setDescription(e.target.value)} />
            </Field>
          </Step>

          {/* Step 2 – Logistics */}
          <Step title="2. Logistics">
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Pickup area">
                <input className="input-base" placeholder="Nairobi, Thika, Eldoret, Kampala..." value={pickupLocation} onChange={(e) => setPickupLocation(e.target.value)} />
              </Field>
              <Field label="Specific location">
                <input className="input-base" placeholder="Industrial Area" value={specificLocation} onChange={(e) => setSpecificLocation(e.target.value)} />
              </Field>
              <Field label="Available from">
                <input className="input-base" type="date" />
              </Field>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <button type="button" className="btn-secondary flex items-center justify-center gap-2" onClick={handleGeocodePickupLocation} disabled={locationStatus === 'searching'}>
                {locationStatus === 'searching' ? <Loader2 size={16} className="animate-spin" /> : <MapPin size={16} />}
                Pin typed location
              </button>
              <button type="button" className="btn-secondary flex items-center justify-center gap-2" onClick={handleUseCurrentLocation} disabled={locationStatus === 'requesting'}>
                {locationStatus === 'requesting' ? <Loader2 size={16} className="animate-spin" /> : <MapPin size={16} />}
                Use my current location
              </button>
            </div>
            {locationCoords && (
              <div className="rounded-md border border-brand-mint bg-brand-foam px-3 py-2 text-xs text-brand-dark">
                Location pinned: {locationCoords.lat.toFixed(5)}, {locationCoords.lng.toFixed(5)}
              </div>
            )}
            <div className="grid gap-3 sm:grid-cols-3">
              {['Pickup available', 'Delivery negotiable', 'Recurring supply'].map((item) => (
                <label key={item} className="flex items-center gap-2 rounded-md border border-brand-mint bg-brand-foam px-3 py-2 text-sm text-brand-dark">
                  <input
                    type="checkbox"
                    className="accent-brand-light"
                    checked={item === 'Pickup available' ? pickup : item === 'Delivery negotiable' ? delivery : recurring}
                    onChange={(e) => {
                      if (item === 'Pickup available') setPickup(e.target.checked)
                      else if (item === 'Delivery negotiable') setDelivery(e.target.checked)
                      else setRecurring(e.target.checked)
                    }}
                  />
                  {item}
                </label>
              ))}
            </div>
          </Step>

          {/* Step 3 – Price */}
          <Step title="3. Price and contact">
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Asking price">
                <input className="input-base" placeholder="KES 4/kg" value={price} onChange={(e) => setPrice(e.target.value)} />
              </Field>
              <Field label="Minimum order">
                <input className="input-base" placeholder="500 kg" value={minOrder} onChange={(e) => setMinOrder(e.target.value)} />
              </Field>
              <Field label="Contact preference">
                <select className="input-base">
                  <option>In-app message</option>
                  <option>Phone call</option>
                  <option>Email</option>
                </select>
              </Field>
            </div>
          </Step>

          {/* Step 4 – Photos & AI */}
          <Step title="4. Photos and review">
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/*"
              className="hidden"
              onChange={(e) => handlePhotoUpload(Array.from(e.target.files || []))}
            />
            <button
              type="button"
              className="flex min-h-28 items-center justify-center gap-2 rounded-md border border-dashed border-brand-leaf bg-brand-foam text-sm font-medium text-brand-light"
              onClick={() => fileInputRef.current?.click()}
            >
              <Camera size={18} />
              Upload waste photos {photos.length > 0 && `(${photos.length})`}
            </button>

            {photos.length > 0 && (
              <div className="flex gap-2 flex-wrap">
                {photos.map((p, i) => (
                  <img key={p.publicId || i} src={p.url} alt={`upload-${i}`} className="h-16 w-16 rounded object-cover border border-brand-mint" />
                ))}
              </div>
            )}

            {aiError && (
              <div className="flex items-start gap-2 rounded-md bg-red-50 border border-red-200 p-3 text-xs text-red-700">
                <AlertCircle size={14} className="mt-0.5 shrink-0" />{aiError}
              </div>
            )}
            {aiResult && (
              <div className="rounded-md bg-brand-foam border border-brand-mint p-3 text-xs text-brand-dark">
                <strong className="block mb-1">AI classification: {aiResult.wasteType}</strong>
                <p>Sub-category: {aiResult.subCategory}</p>
                <p>Confidence: {aiResult.confidence}%</p>
              </div>
            )}

            <div className="flex flex-col gap-2 sm:flex-row">
              <button
                type="button"
                className={`btn-secondary flex items-center justify-center gap-2 ${aiLoading ? 'opacity-60' : ''}`}
                onClick={handleClassify}
                disabled={aiLoading}
              >
                {aiLoading ? <><Loader2 size={16} className="animate-spin" /> Classifying…</> : <><Sparkles size={16} /> Let AI improve listing</>}
              </button>
              <button
                type="submit"
                className={`btn-accent flex items-center justify-center gap-2 ${submitting ? 'opacity-60' : ''}`}
                disabled={submitting}
              >
                {submitting ? <><Loader2 size={16} className="animate-spin" /> Publishing…</> : <><CheckCircle2 size={16} /> Publish listing</>}
              </button>
            </div>

            {submitMsg && (
              <div className={`rounded-md p-3 text-xs ${submitMsg.type === 'ok' ? 'bg-green-50 border border-green-200 text-green-700' : 'bg-red-50 border border-red-200 text-red-700'}`}>
                {submitMsg.text}
              </div>
            )}
          </Step>
        </form>

        <aside className="space-y-3">
          <HelpCard icon={Sparkles} title="AI pricing">
            SuperTaka can suggest price bands from type, quantity, location, and current buyer demand.
          </HelpCard>
          <HelpCard icon={MapPin} title="Better matches">
            Specific pickup location and availability improve distance ranking and collection planning.
          </HelpCard>
          <HelpCard icon={Truck} title="Fewer messages">
            Logistics and minimum order details reduce basic questions before a buyer contacts you.
          </HelpCard>
        </aside>
      </div>
    </section>
  )
}

function Step({ title, children }) {
  return (
    <section className="grid gap-3 border-b border-brand-pale pb-5 last:border-b-0 last:pb-0">
      <h2 className="text-sm font-semibold text-brand-darkest">{title}</h2>
      {children}
    </section>
  )
}

function Field({ label, children }) {
  return (
    <label className="grid gap-2 text-sm font-medium text-brand-dark">
      {label}
      {children}
    </label>
  )
}

// eslint-disable-next-line no-unused-vars
function HelpCard({ icon: Icon, title: IconTitle, children }) {
  return (
    <div className="rounded-md border border-brand-mint bg-white p-4">
      <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-brand-darkest">
        <Icon size={16} className="text-brand-light" />
        <span>{IconTitle}</span>
      </div>
      <p className="text-xs leading-5 text-stone-600">{children}</p>
    </div>
  )
}
