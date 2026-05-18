import { Search } from 'lucide-react'
import { SuperTakaLogoFull, SuperTakaLogoHero } from '../ui/SuperTakaLogo'
import { wasteTypes } from '../../data/marketplace'

const cycleWords = ['superpower', 'revenue stream', 'buyer match', 'climate win']

export default function HeroSearch({ query, setQuery, type, setType }) {
  return (
    <section className="bg-brand px-4 sm:px-6 py-7">
      <div className="max-w-7xl mx-auto flex items-end justify-between gap-6">
        <div className="flex-1">
          <div className="inline-flex items-center gap-2 rounded-full border border-brand-light bg-brand-mid px-3 py-1 text-xs text-brand-mint mb-3">
            <span className="w-1.5 h-1.5 rounded-full bg-brand-leaf" />
            AI-powered matching · Kenya
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-white leading-tight max-w-xl">
            Your waste is someone&apos;s{' '}
            <span className="inline-grid h-11 overflow-hidden align-bottom text-brand-leaf">
              <span className="animate-[word-cycle_8s_ease-in-out_infinite]">
                {cycleWords.map((word) => (
                  <span key={word} className="block h-11">
                    {word}
                  </span>
                ))}
              </span>
            </span>
          </h1>
          <p className="mt-3 text-sm leading-6 text-brand-sky max-w-xl">
            SuperTaka connects waste generators with verified buyers and processors, powered by AI that finds the right match instantly.
          </p>
          <div className="mt-5 flex max-w-2xl overflow-hidden rounded-lg border border-brand-light bg-brand-mid">
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="min-w-0 flex-1 bg-transparent px-3 py-3 text-sm text-white outline-none placeholder:text-brand-leaf"
              placeholder="Describe your waste (e.g. sugarcane bagasse, HDPE)..."
            />
            <select
              value={type}
              onChange={(event) => setType(event.target.value)}
              className="hidden sm:block border-l border-brand-light bg-brand text-xs text-brand-mint outline-none px-3"
            >
              <option>All types</option>
              {wasteTypes.map((item) => (
                <option key={item.label}>{item.label}</option>
              ))}
            </select>
            <button className="bg-brand-leaf px-4 text-brand-darkest hover:bg-brand-mint" aria-label="Search listings">
              <Search size={18} />
            </button>
          </div>
        </div>
        <div className="hidden lg:flex flex-col items-center gap-1 shrink-0">
          <SuperTakaLogoHero className="w-48 h-28" />
          <span className="text-[10px] tracking-[0.2em] text-brand-leaf">SUPERTAKA</span>
        </div>
      </div>
    </section>
  )
}
