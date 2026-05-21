import { useState, useEffect, useMemo } from 'react'
import { BarChart3, Leaf, MapPinned, Recycle } from 'lucide-react'
import { getImpactStats } from '../services/marketplaceApi'

const TOP_STREAMS = ['Agricultural waste', 'Biomass reuse']
const FASTEST_COUNTY_DEFAULT = 'Kisumu'

export default function ImpactPage() {
  const [stats, setStats] = useState([])
  const [countyBreakdown, setCountyBreakdown] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let mounted = true

    getImpactStats()
      .then((data) => {
        if (!mounted) return
        setStats((data.stats || []).slice(0, 4))
        setCountyBreakdown((data.countyBreakdown || []).slice(0, 8))
      })
      .catch(() => { if (mounted) setError('Impact data unavailable.') })
      .finally(() => { if (mounted) setIsLoading(false) })

    return () => { mounted = false }
  }, [])

  const topStream = useMemo(() => TOP_STREAMS[0], [])
  const bestClimate = useMemo(() => TOP_STREAMS[1], [])
  const fastestCounty = useMemo(() => {
    if (countyBreakdown.length === 0) return FASTEST_COUNTY_DEFAULT
    const sorted = [...countyBreakdown].sort((a, b) => b.tonnesDiverted - a.tonnesDiverted)
    return sorted[0]?.county || FASTEST_COUNTY_DEFAULT
  }, [countyBreakdown])

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-6">
        <div className="text-xs uppercase tracking-[0.2em] text-brand-accent mb-2">Impact dashboard</div>
        <h1 className="font-display text-3xl font-bold text-brand-darkest">Circular economy momentum</h1>
      </div>

      {error && (
        <div className="mb-4 rounded-md border border-red-200 bg-red-50 p-3 text-xs text-red-700">{error}</div>
      )}

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {isLoading
          ? Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="card-base rounded-lg p-4 animate-pulse">
                <div className="h-8 w-16 rounded bg-brand-pale mb-2" />
                <div className="h-3 w-20 rounded bg-brand-pale" />
              </div>
            ))
          : stats.map((s) => (
              <div key={s.label} className="card-base rounded-lg">
                <div className="font-display text-3xl text-brand">{s.value}</div>
                <div className="mt-2 text-sm text-stone-600">{s.label}</div>
              </div>
            ))}
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-[1fr_340px]">
        <section className="card-base rounded-lg">
          <div className="mb-4 flex items-center gap-2">
            <BarChart3 size={18} className="text-brand-light" />
            <h2 className="text-base font-semibold text-brand-darkest">Waste diverted by county</h2>
          </div>
          {isLoading
            ? Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="mb-3">
                  <div className="h-3 w-24 rounded bg-brand-pale mb-1" />
                  <div className="h-2 rounded-full bg-brand-pale" />
                </div>
              ))
            : (
              <div className="space-y-3">
                {countyBreakdown.map((c) => (
                  <div key={c.county}>
                    <div className="mb-1 flex justify-between text-xs text-brand-dark">
                      <span>{c.county}</span>
                      <span>{c.tonnesDiverted} t diverted</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-brand-pale">
                      <div
                        className="h-full rounded-full bg-brand-light transition-all"
                        style={{ width: `${Math.min(100, (c.tonnesDiverted / Math.max(1, Math.max(...countyBreakdown.map((x) => x.tonnesDiverted))) * 100))}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
        </section>
        <section className="grid gap-3">
          <MiniImpact icon={Recycle} title="Top stream" value={topStream} />
          <MiniImpact icon={Leaf} title="Best climate gain" value={bestClimate} />
          <MiniImpact icon={MapPinned} title="Fastest growing county" value={fastestCounty} />
        </section>
      </div>
    </section>
  )
}

// eslint-disable-next-line no-unused-vars
function MiniImpact({ icon: Icon, title, value }) {
  return (
    <div className="rounded-md border border-brand-mint bg-white p-4">
      <Icon size={18} className="mb-3 text-brand-light" />
      <div className="text-xs text-stone-500">{title}</div>
      <div className="mt-1 text-sm font-semibold text-brand-darkest">{value}</div>
    </div>
  )
}
