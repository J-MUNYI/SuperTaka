import { TrendingUp } from 'lucide-react'
import { aiInsights, counties, wasteTypes } from '../data/marketplace'

export default function InsightsPage() {
  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-6">
        <div className="text-xs uppercase tracking-[0.2em] text-brand-accent mb-2">Market intelligence</div>
        <h1 className="font-display text-3xl font-bold text-brand-darkest">Waste streams worth watching</h1>
      </div>
      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        <select className="input-base">
          <option>All counties</option>
          {counties.map((county) => (
            <option key={county}>{county}</option>
          ))}
        </select>
        <select className="input-base">
          <option>All waste types</option>
          {wasteTypes.map((type) => (
            <option key={type.label}>{type.label}</option>
          ))}
        </select>
        <button className="btn-primary flex items-center justify-center gap-2">
          <TrendingUp size={16} />
          Refresh forecast
        </button>
      </div>
      <div className="grid gap-3">
        {aiInsights.map((insight) => (
          <article key={insight.title} className="card-base rounded-lg">
            <h2 className="text-base font-medium text-brand-darkest">{insight.title}</h2>
            <p className="mt-2 text-sm leading-6 text-stone-600">{insight.body}</p>
          </article>
        ))}
      </div>
    </section>
  )
}
