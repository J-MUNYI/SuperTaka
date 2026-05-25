export default function StatsStrip({ stats = [] }) {
  return (
    <section className="bg-brand-darkest border-b border-brand-mid">
      <div className="max-w-7xl mx-auto grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5">
        {stats.map((stat, index) => (
          <div key={stat.label || index} className="text-center px-3 py-3 border-r border-brand-mid/70 last:border-r-0">
            <div className="font-display text-lg text-brand-leaf">{stat.value}</div>
            <div className="mt-1 text-[11px] text-brand-sky">{stat.label}</div>
          </div>
        ))}
      </div>
    </section>
  )
}
