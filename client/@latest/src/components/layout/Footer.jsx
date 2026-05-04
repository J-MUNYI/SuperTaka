export default function Footer() {
  return (
    <footer className="bg-brand-dark px-4 sm:px-6 py-4">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
        <span className="font-display text-base font-bold text-brand-pale">
          Super<span className="text-brand-leaf">Taka</span>
        </span>
        <div className="flex flex-wrap justify-center gap-x-5 gap-y-2 text-xs text-brand-sky">
          <a href="/marketplace" className="hover:text-white">About</a>
          <a href="/marketplace" className="hover:text-white">How it works</a>
          <a href="/marketplace" className="hover:text-white">For buyers</a>
          <a href="/impact" className="hover:text-white">Impact report</a>
          <a href="/marketplace" className="hover:text-white">Contact</a>
        </div>
        <span className="text-[10px] tracking-[0.2em] text-brand-accent">WASTE. REIMAGINED.</span>
      </div>
    </footer>
  )
}
