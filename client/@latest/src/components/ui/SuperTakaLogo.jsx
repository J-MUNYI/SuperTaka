// SuperTakaLogo.jsx
// The standing masked superhero with recycling chest emblem and ST cape

export function SuperTakaLogoFull({ className = '' }) {
  return (
    <svg
      className={className}
      viewBox="0 0 320 160"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="SuperTaka logo"
    >
      {/* --- HERO CHARACTER --- */}
      {/* Cape behind body */}
      <path d="M62 68 C48 60 36 72 32 90 C40 90 50 84 56 78 C52 92 50 110 54 124 C62 112 66 96 66 82Z" fill="#3B6D11"/>
      <path d="M78 68 C92 60 104 72 108 90 C100 90 90 84 84 78 C88 92 90 110 86 124 C78 112 74 96 74 82Z" fill="#3B6D11"/>
      {/* Cape inner lighter */}
      <path d="M63 70 C51 63 40 74 37 90 C44 90 53 85 58 80 C54 93 52 110 56 123 C63 112 67 97 67 83Z" fill="#97C459"/>
      <path d="M77 70 C89 63 100 74 103 90 C96 90 87 85 82 80 C86 93 88 110 84 123 C77 112 73 97 73 83Z" fill="#97C459"/>
      {/* ST on cape */}
      <text x="55" y="104" fontFamily="Georgia,serif" fontSize="11" fontWeight="700" fill="#EAF3DE" transform="rotate(-5,55,104)">ST</text>

      {/* Body / torso */}
      <rect x="58" y="66" width="24" height="36" rx="5" fill="#1A4D0A"/>
      {/* Suit center line highlight */}
      <rect x="69" y="68" width="3" height="30" rx="1.5" fill="#2E7D1A"/>
      {/* Chest recycling emblem */}
      <circle cx="70" cy="79" r="9" fill="#C0DD97"/>
      <path d="M70 71.5L73 76H71V80.5H69V76H67Z" fill="#173404"/>
      <path d="M64 82L65 77L66.5 79L69 77L70.5 79.5L67.5 81.5L68.5 83Z" fill="#173404"/>
      <path d="M76 82L75 77L73.5 79L71 77L69.5 79.5L72.5 81.5L71.5 83Z" fill="#173404"/>
      {/* Belt */}
      <rect x="58" y="98" width="24" height="4" rx="2" fill="#C0DD97"/>
      <rect x="67" y="97" width="6" height="6" rx="1.5" fill="#173404"/>

      {/* Left arm */}
      <path d="M58 70 C50 74 46 84 47 94" stroke="#1A4D0A" strokeWidth="9" strokeLinecap="round" fill="none"/>
      {/* Right arm */}
      <path d="M82 70 C90 74 94 84 93 94" stroke="#1A4D0A" strokeWidth="9" strokeLinecap="round" fill="none"/>
      {/* Left glove */}
      <ellipse cx="47" cy="96" rx="6" ry="5" fill="#173404"/>
      {/* Right glove */}
      <ellipse cx="93" cy="96" rx="6" ry="5" fill="#173404"/>

      {/* Legs */}
      <rect x="62" y="102" width="10" height="24" rx="4" fill="#1A4D0A"/>
      <rect x="68" y="102" width="10" height="24" rx="4" fill="#1A4D0A" transform="translate(0,0)"/>
      {/* Boots */}
      <rect x="60" y="122" width="13" height="8" rx="4" fill="#173404"/>
      <rect x="67" y="122" width="13" height="8" rx="4" fill="#173404"/>

      {/* Head */}
      <ellipse cx="70" cy="48" rx="14" ry="15" fill="#F5C5A3"/>
      {/* Hair */}
      <path d="M56 44 C57 34 62 27 70 26 C78 27 83 34 84 44 C80 38 76 36 70 36 C64 36 60 38 56 44Z" fill="#2C1810"/>
      {/* Mask over eyes */}
      <rect x="56" y="43" width="28" height="8" rx="3.5" fill="#2E7D1A"/>
      <path d="M56 43 C57 35 62 29 70 28 C78 29 83 35 84 43 L82 42 C81 36 77 31 70 30 C63 31 59 36 58 42Z" fill="#2E7D1A"/>
      {/* Eyes */}
      <ellipse cx="64" cy="46" rx="4" ry="3" fill="white"/>
      <ellipse cx="76" cy="46" rx="4" ry="3" fill="white"/>
      <ellipse cx="65" cy="47" rx="2" ry="2" fill="#173404"/>
      <ellipse cx="77" cy="47" rx="2" ry="2" fill="#173404"/>
      <ellipse cx="65.5" cy="46.2" rx="0.8" ry="0.8" fill="white" opacity="0.8"/>
      <ellipse cx="77.5" cy="46.2" rx="0.8" ry="0.8" fill="white" opacity="0.8"/>
      {/* Smile */}
      <path d="M65 56 Q70 61 75 56" stroke="#C07850" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
      {/* Ears */}
      <ellipse cx="56" cy="50" rx="3" ry="4" fill="#F5C5A3"/>
      <ellipse cx="84" cy="50" rx="3" ry="4" fill="#F5C5A3"/>

      {/* --- WORDMARK --- */}
      <text x="116" y="74" fontFamily="Georgia,serif" fontSize="28" fontWeight="700" fill="#173404" letterSpacing="-0.5">Super</text>
      <text x="116" y="106" fontFamily="Georgia,serif" fontSize="28" fontWeight="700" fill="#3B6D11" letterSpacing="-0.5">Taka</text>

      {/* Tagline */}
      <circle cx="113" cy="122" r="2" fill="#97C459"/>
      <text x="120" y="125.5" fontFamily="DM Sans,sans-serif" fontSize="7" fill="#639922" letterSpacing="1.5">WASTE. REIMAGINED.</text>
      <circle cx="278" cy="122" r="2" fill="#97C459"/>
    </svg>
  )
}

// Compact icon only (nav, favicon contexts)
export function SuperTakaIcon({ size = 32, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="SuperTaka icon"
    >
      <rect width="32" height="32" rx="8" fill="#1A4D0A"/>
      <text x="16" y="23" textAnchor="middle" fontFamily="Georgia,serif" fontSize="15" fontWeight="700" fill="#C0DD97">ST</text>
      <circle cx="24" cy="7" r="4" fill="#97C459"/>
    </svg>
  )
}

// Nav wordmark (icon + text inline)
export function SuperTakaNavLogo() {
  return (
    <div className="flex items-center gap-2">
      <SuperTakaIcon size={30} />
      <span className="font-display text-lg font-bold text-brand-pale tracking-tight">
        Super<span className="text-brand-leaf">Taka</span>
      </span>
    </div>
  )
}