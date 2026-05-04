import { ArrowUpRight } from 'lucide-react'
import { aiInsights } from '../../data/marketplace'

export default function AiPanel() {
  return (
    <aside className="lg:w-56 lg:min-w-56 border-t lg:border-t-0 lg:border-l border-brand-mint bg-brand-pale px-4 py-4">
      <div className="flex items-center gap-2 mb-3">
        <div className="h-7 w-7 rounded-full bg-brand flex items-center justify-center font-display text-xs font-bold text-brand-mint">ST</div>
        <span className="text-sm font-medium text-brand-darkest">SuperTaka AI</span>
      </div>
      <div className="rounded-lg border border-brand-mint bg-white p-3 text-xs leading-5 text-brand-light mb-3">
        Hi! I can match your waste to buyers, classify a photo, or predict the best time to list.
      </div>
      <div className="space-y-2">
        {aiInsights.map((insight) => (
          <div key={insight.title} className="rounded-lg border border-brand-leaf bg-white p-3">
            <strong className="block text-xs font-medium text-brand-darkest mb-1">{insight.title}</strong>
            <p className="text-xs leading-5 text-stone-600">{insight.body}</p>
          </div>
        ))}
      </div>
      <div className="mt-3 flex gap-1.5">
        <input className="input-base py-1.5 text-xs" placeholder="Ask SuperTaka AI..." />
        <button className="rounded-md bg-brand px-2.5 text-brand-mint hover:bg-brand-light" aria-label="Send message">
          <ArrowUpRight size={16} />
        </button>
      </div>
    </aside>
  )
}
