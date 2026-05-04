const metrics = [
  ['52 t', 'Waste diverted'],
  ['18.4 t', 'CO2e avoided'],
  ['142', 'SME buyer matches'],
  ['12', 'Counties covered'],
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
    </section>
  )
}
