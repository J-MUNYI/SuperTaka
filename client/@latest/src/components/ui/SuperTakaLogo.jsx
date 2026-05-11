// SuperTakaLogo.jsx
// We intentionally use a direct dev-server path for the logo to avoid any bundler/path issues
// that can cause <img> to fail and show the alt text.
//
// Dev path confirmed for static assets. Place the provided PNG at
// `/src/assets/supertaka-logo.png` so the app can load the default logo.
const NEW_LOGO_SRC = '/src/assets/supertaka-logo.png'
const AI_LOGO_SRC = '/src/assets/supertaka-ai-logo.svg'

// Hero variant: use the AI SVG (no white outline) for the animated hero area.
export function SuperTakaLogoHero({ className = '' }) {
  return (
    <img
      className={className}
      src={AI_LOGO_SRC}
      alt="SuperTaka logo"
      role="img"
      draggable={false}
    />
  )
}

// The attached logo SVG is: hero(character) + wordmark/tagline in one wide SVG (viewBox 0..680).
// To keep “green cap hero” look (no wordmark) we crop the LEFT side using overflow-hidden + scaling.
const HERO_ONLY_VIEWBOX_RATIO = 280 / 680 // hero area width / total width (approx)

// Green-cap hero only — used ONLY for “SuperTaka AI”
export function SuperTakaAiGreenCap({ size = 28, className = '' }) {
  return (
    <div
      className={className}
      style={{
        width: size,
        height: size,
        overflow: 'hidden',
        borderRadius: 9999,
        flex: '0 0 auto',
      }}
      aria-label="SuperTaka AI logo"
      role="img"
    >
      <img
        src={AI_LOGO_SRC}
        alt=""
        draggable={false}
        style={{
          width: size / HERO_ONLY_VIEWBOX_RATIO,
          height: 'auto',
          transform: 'translateX(0px)',
          display: 'block',
        }}
      />
    </div>
  )
}

// Full “new” SuperTaka logo (attached svg): used in the hero/header spots
export function SuperTakaLogoFull({ className = '' }) {
  return (
    <img
      className={className}
      src={NEW_LOGO_SRC}
      alt="SuperTaka logo"
      role="img"
      draggable={false}
    />
  )
}

// Navbar compact icon: crop to hero character only (prevents wordmark squishing)
export function SuperTakaIcon({ size = 32, className = '' }) {
  return (
    <div
      className={className}
      style={{
        width: size,
        height: size,
        overflow: 'hidden',
        borderRadius: 8,
        flex: '0 0 auto',
      }}
    >
      <img
        src={NEW_LOGO_SRC}
        alt="SuperTaka icon"
        draggable={false}
        style={{
          width: size / HERO_ONLY_VIEWBOX_RATIO,
          height: 'auto',
          transform: 'translateX(0px)',
          display: 'block',
        }}
      />
    </div>
  )
}

// Nav wordmark: keep it simple + non-squished
export function SuperTakaNavLogo() {
  return (
    <div className="flex items-center gap-2">
      <SuperTakaIcon size={34} />
      <span className="font-display text-white text-lg font-semibold tracking-tight">SuperTaka</span>
    </div>
  )
}
