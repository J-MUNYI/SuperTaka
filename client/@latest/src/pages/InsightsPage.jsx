import { useState, useEffect, useCallback } from 'react'
import { TrendingUp } from 'lucide-react'
import { counties, wasteTypes } from '../data/marketplace'

const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api'

function authHeaders() {
  const token = localStorage.getItem('supertaka_token')
  return token ? { Authorization: `Bearer ${token}` } : {}
}

export default function InsightsPage() {
  const [insights, setInsights] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [selectedCounty, setSelectedCounty] = useState('')
  const [selectedType, setSelectedType] = useState('')
  const [error, setError] = useState('')

  const loadInsights = useCallback(async () => {
    const params = {}
    if (selectedCounty) params.county = selectedCounty
    if (selectedType) params.type = selectedType

    const res = await fetch(`${API_BASE}/insights?${new URLSearchParams(params)}`, {
      headers: authHeaders(),
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const data = await res.json()
    setInsights(data.insights || [])
  }, [selectedCounty, selectedType])

  useEffect(() => {
    let mounted = true
    // setState is inside the async IIFE so the effect body itself is side-effect-free
    void (async () => {
      setIsLoading(true)
      try {
        await loadInsights()
      } catch {
        if (mounted) setError('Could not load insights.')
      } finally {
        if (mounted) setIsLoading(false)
      }
    })()
    return () => { mounted = false }
  }, [loadInsights])

  async function handleRefresh() {
    setRefreshing(true)
    try {
      await loadInsights()
    } finally {
      setRefreshing(false)
    }
  }

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-6">
        <div className="text-xs uppercase tracking-[0.2em] text-brand-accent mb-2">Market intelligence</div>
        <h1 className="font-display text-3xl font-bold text-brand-darkest">Waste streams worth watching</h1>
      </div>
      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        <select
          className="input-base"
          value={selectedCounty}
          onChange={(e) => setSelectedCounty(e.target.value)}
        >
          <option value="">All counties</option>
          {counties.map((county) => (
            <option key={county} value={county}>{county}</option>
          ))}
        </select>
        <select
          className="input-base"
          value={selectedType}
          onChange={(e) => setSelectedType(e.target.value)}
        >
          <option value="">All waste types</option>
          {wasteTypes.map((type) => (
            <option key={type.label} value={type.label}>{type.label}</option>
          ))}
        </select>
        <button
          className="btn-primary flex items-center justify-center gap-2"
          onClick={handleRefresh}
          disabled={refreshing || isLoading}
        >
          <TrendingUp size={16} className={refreshing ? 'animate-spin' : ''} />
          {refreshing ? 'Refreshing…' : 'Refresh forecast'}
        </button>
      </div>

      {error && (
        <div className="mb-4 rounded-md border border-red-200 bg-red-50 p-3 text-xs text-red-700">
          {error}
        </div>
      )}

      <div className="grid gap-3">
        {isLoading
          ? Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="card-base rounded-lg p-4 animate-pulse">
                <div className="h-4 w-2/3 rounded bg-brand-pale mb-2" />
                <div className="h-3 w-full rounded bg-brand-pale" />
                <div className="h-3 w-4/5 rounded bg-brand-pale mt-1" />
              </div>
            ))
          : insights.map((insight) => (
              <article key={insight.title} className="card-base rounded-lg">
                <h2 className="text-base font-medium text-brand-darkest">{insight.title}</h2>
                <p className="mt-2 text-sm leading-6 text-stone-600">{insight.body}</p>
              </article>
            ))}
      </div>
    </section>
  )
}
