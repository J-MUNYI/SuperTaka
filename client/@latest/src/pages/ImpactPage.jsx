import { BarChart3, Leaf, MapPinned, Recycle } from 'lucide-react'

const metrics = [
  ['52 t', 'Waste diverted'],
  ['18.4 t', 'CO2e avoided'],
  ['142', 'SME buyer matches'],
  ['12', 'Counties covered'],
]

const countyImpact = [
  ['Nairobi', 88],
  ['Kisumu', 72],
  ['Mombasa', 54],
  ['Nakuru', 41],
]

export default function ImpactPage() {
  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-6">
        <div className="text-xs uppercase tracking-[0.2em] text-brand-accent mb-2">Impact dashboard</div>
        <h1 className="font-display text-3xl font-bold text-brand-darkest">Circular economy momentum</h1>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {metrics.map(([value, label]) => (
          <div key={label} className="card-base rounded-lg">
            <div className="font-display text-3xl text-brand">{value}</div>
            <div className="mt-2 text-sm text-stone-600">{label}</div>
          </div>
        ))}
      </div>
      <div className="mt-5 grid gap-4 lg:grid-cols-[1fr_340px]">
        <section className="card-base rounded-lg">
          <div className="mb-4 flex items-center gap-2">
            <BarChart3 size={18} className="text-brand-light" />
            <h2 className="text-base font-semibold text-brand-darkest">Waste diverted by county</h2>
          </div>
          <div className="space-y-3">
            {countyImpact.map(([county, value]) => (
              <div key={county}>
                <div className="mb-1 flex justify-between text-xs text-brand-dark">
                  <span>{county}</span>
                  <span>{value}% of target</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-brand-pale">
                  <div className="h-full rounded-full bg-brand-light" style={{ width: `${value}%` }} />
                </div>
              </div>
            ))}
          </div>
        </section>
        <section className="grid gap-3">
          <MiniImpact icon={Recycle} title="Top stream" value="Agricultural waste" />
          <MiniImpact icon={Leaf} title="Best climate gain" value="Biomass reuse" />
          <MiniImpact icon={MapPinned} title="Fastest growing county" value="Kisumu" />
        </section>
      </div>
    </section>
  )
}

function MiniImpact({ icon: Icon, title, value }) {
  return (
    <div className="rounded-md border border-brand-mint bg-white p-4">
      <Icon size={18} className="mb-3 text-brand-light" />
      <div className="text-xs text-stone-500">{title}</div>
      <div className="mt-1 text-sm font-semibold text-brand-darkest">{value}</div>
    </div>
  )
}
