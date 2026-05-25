import { useMemo, useRef, useState } from 'react'
import { ArrowUpRight, Camera, Loader2, Sparkles, TrendingUp } from 'lucide-react'
import { aiInsights } from '../../data/marketplace'
import { SuperTakaAiGreenCap } from '../ui/SuperTakaLogo'

const API_BASE = import.meta.env.VITE_API_BASE_URL || ''

function authHeaders() {
  const token = localStorage.getItem('supertaka_token')
  return token ? { Authorization: `Bearer ${token}` } : {}
}

export default function AiPanel({ listings = [], selectedFilters = [], topMatch, userLocation }) {
  const [message, setMessage] = useState('')
  const [response, setResponse] = useState('')
  const [isClassifying, setIsClassifying] = useState(false)
  const [error, setError] = useState('')
  const fileInputRef = useRef(null)
  const topMatchType = topMatch?.wasteType || topMatch?.type
  const locationName = userLocation?.locationMeta?.county || userLocation?.locationMeta?.formattedAddress

  const panelMessage = useMemo(() => {
    if (response) return response
    if (topMatch) {
      const distance = topMatch.distanceMetres
        ? ` It is about ${(topMatch.distanceMetres / 1000).toFixed(1)} km away.`
        : ''
      return `${topMatch.title} is your best match because it is nearby, active, and fits ${(topMatchType || 'current').toLowerCase()} buyer demand.${distance}`
    }
    return 'Hi! I can match waste to buyers, classify a photo, and suggest when to list.'
  }, [response, topMatch, topMatchType])

  function explainTopMatch() {
    setError('')
    if (!topMatch) {
      setResponse('I need at least one listing result before I can explain a top match. Try widening your filters.')
      return
    }

    const reasons = [
      topMatch.distanceMetres ? `nearest distance: ${(topMatch.distanceMetres / 1000).toFixed(1)} km` : null,
      topMatch.aiConfidence || topMatch.match ? `match confidence: ${topMatch.aiConfidence || topMatch.match}%` : null,
      topMatch.pickupAvailable ? 'pickup is available' : null,
      topMatch.locationMeta?.county ? `located in ${topMatch.locationMeta.county}` : null,
    ].filter(Boolean)

    setResponse(`${topMatch.title} leads because ${reasons.join(', ') || 'it best matches your active filters'}.`)
  }

  function suggestPrice() {
    setError('')
    if (!topMatch && listings.length === 0) {
      setResponse('Add a waste type or nearby location first, then I can estimate a price band from matching listings.')
      return
    }

    const prices = listings
      .map((listing) => Number(listing.priceValue ?? listing.price))
      .filter((price) => Number.isFinite(price) && price > 0)

    if (!prices.length) {
      setResponse('I do not have enough numeric price data in these results yet. For this listing, keep it negotiable and compare similar waste streams nearby.')
      return
    }

    const low = Math.min(...prices)
    const high = Math.max(...prices)
    const average = prices.reduce((sum, price) => sum + price, 0) / prices.length
    setResponse(`Based on ${prices.length} visible listing${prices.length === 1 ? '' : 's'}, try KES ${Math.round(low)}-${Math.round(high)} per unit, with KES ${average.toFixed(0)} as a starting anchor.`)
  }

  async function classifyPhoto(file) {
    if (!file) return
    setError('')
    setResponse('')
    setIsClassifying(true)

    try {
      const body = new FormData()
      body.append('hint', selectedFilters.join(', ') || topMatch?.title || '')
      body.append('photo', file)

      const res = await fetch(`${API_BASE}/api/listings/classify-photo`, {
        method: 'POST',
        headers: authHeaders(),
        body,
      })
      const data = await res.json()
      if (!res.ok || !data.success) throw new Error(data.message || 'Photo classification failed.')

      const result = data.classification
      setResponse(`That photo looks like ${result.wasteType || 'a waste stream'}${result.subCategory ? ` (${result.subCategory})` : ''}. Confidence: ${result.confidence || 0}%.`)
    } catch (err) {
      setError(err.message)
    } finally {
      setIsClassifying(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  function answerQuestion() {
    const trimmed = message.trim()
    if (!trimmed) return

    const typeHint = selectedFilters[0] || topMatchType || 'waste'
    const placeHint = locationName ? ` around ${locationName}` : ''
    setResponse(`For "${trimmed}", I would start by checking ${typeHint.toLowerCase()} listings${placeHint}, then compare distance, quantity, pickup options, and price before contacting the seller.`)
    setMessage('')
  }

  return (
    <aside className="lg:w-56 lg:min-w-56 border-t-0 lg:border-l border-brand-mint bg-brand-pale px-4 py-4">
      <div className="flex items-center gap-3 mb-3">
        <SuperTakaAiGreenCap size={120} className="shrink-0" />
        <span className="text-base font-medium text-brand-darkest">ST AI.</span>
      </div>
      <div className="rounded-lg border border-brand-mint bg-white p-3 text-xs leading-5 text-brand-light mb-3">
        {panelMessage}
      </div>
      {error && (
        <div className="mb-3 rounded-md border border-red-200 bg-red-50 p-3 text-[11px] leading-5 text-red-700">
          {error}
        </div>
      )}
      <div className="mb-3 grid gap-2">
        <button className="btn-primary flex items-center justify-center gap-2 px-3 py-2 text-xs" onClick={explainTopMatch}>
          <Sparkles size={14} />
          Explain top match
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(event) => classifyPhoto(event.target.files?.[0])}
        />
        <button
          className="btn-secondary flex items-center justify-center gap-2 px-3 py-2 text-xs"
          onClick={() => fileInputRef.current?.click()}
          disabled={isClassifying}
        >
          {isClassifying ? <Loader2 size={14} className="animate-spin" /> : <Camera size={14} />}
          {isClassifying ? 'Classifying...' : 'Classify photo'}
        </button>
        <button className="btn-secondary flex items-center justify-center gap-2 px-3 py-2 text-xs" onClick={suggestPrice}>
          <TrendingUp size={14} />
          Suggest price
        </button>
      </div>
      {selectedFilters.length > 0 && (
        <div className="mb-3 rounded-md border border-brand-leaf bg-white p-3 text-[11px] leading-5 text-brand-dark">
          Searching for {selectedFilters.join(', ')}. Remove one filter if matches feel too narrow.
        </div>
      )}
      <div className="space-y-2">
        {aiInsights.map((insight) => (
          <div key={insight.title} className="rounded-lg border border-brand-leaf bg-white p-3">
            <strong className="block text-xs font-medium text-brand-darkest mb-1">{insight.title}</strong>
            <p className="text-xs leading-5 text-stone-600">{insight.body}</p>
          </div>
        ))}
      </div>
      <div className="mt-3 flex gap-1.5">
        <input
          className="input-base py-1.5 text-xs"
          placeholder="Ask SuperTaka AI..."
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') answerQuestion()
          }}
        />
        <button className="rounded-md bg-brand px-2.5 text-brand-mint hover:bg-brand-light" aria-label="Send message" onClick={answerQuestion}>
          <ArrowUpRight size={16} />
        </button>
      </div>
    </aside>
  )
}
