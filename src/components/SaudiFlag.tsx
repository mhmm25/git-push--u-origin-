/** علم المملكة — رسم SVG مع حركة تموّج */
export default function SaudiFlag({ className = "" }: { className?: string }) {
  return (
    <div className={`relative ${className}`}>
      {/* السارية */}
      <div className="absolute inset-y-[-8%] right-[-4px] w-[7px] rounded-full bg-gradient-to-b from-zinc-200 via-zinc-400 to-zinc-600 shadow-[0_0_14px_rgba(0,0,0,.5)]" />
      <div className="absolute -top-4 right-[-9px] h-4 w-4 rounded-full bg-gradient-to-br from-gold-soft to-gold-deep shadow" />
      {/* العلم */}
      <svg
        viewBox="0 0 320 210"
        className="animate-wave h-auto w-full origin-right drop-shadow-[0_18px_30px_rgba(0,0,0,.45)]"
        role="img"
        aria-label="علم المملكة العربية السعودية"
      >
        <defs>
          <linearGradient id="flagGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0f8a56" />
            <stop offset="55%" stopColor="#0b6e44" />
            <stop offset="100%" stopColor="#075233" />
          </linearGradient>
          <linearGradient id="flagSheen" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.22" />
            <stop offset="45%" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.18" />
          </linearGradient>
        </defs>
        <rect x="8" y="8" width="304" height="194" rx="6" fill="url(#flagGrad)" />
        <rect x="8" y="8" width="304" height="194" rx="6" fill="url(#flagSheen)" />
        <text
          x="160"
          y="92"
          textAnchor="middle"
          fill="#ffffff"
          fontSize="30"
          fontFamily="var(--font-amiri), serif"
          fontWeight="700"
        >
          لَا إِلَٰهَ إِلَّا اللَّهُ مُحَمَّدٌ رَسُولُ اللَّهِ
        </text>
        {/* السيف */}
        <g transform="translate(52 128)">
          <path
            d="M8 14 Q 108 -4 210 10 L 214 6 Q 216 12 212 16 Q 108 8 10 22 Z"
            fill="#fff"
          />
          <rect x="0" y="12" width="14" height="6" rx="3" fill="#fff" transform="rotate(-8 7 15)" />
        </g>
      </svg>
    </div>
  );
}
