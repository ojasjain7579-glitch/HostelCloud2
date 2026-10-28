export function Coin({ size = 56, className = "", style }) {
  return (
    <svg className={className} style={style} width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="32" cy="32" r="28" fill="#FFC93C" stroke="#0F1F1C" strokeWidth="3" />
      <circle cx="32" cy="32" r="20" fill="none" stroke="#0F1F1C" strokeWidth="2" strokeDasharray="3 3" />
      <text x="32" y="43" textAnchor="middle" fontSize="28" fontWeight="800" fill="#0F1F1C" fontFamily="Arial,sans-serif">{"\u20B9"}</text>
    </svg>
  );
}

export function Note({ width = 110, className = "", style }) {
  return (
    <svg className={className} style={style} width={width} height={width * 0.55} viewBox="0 0 110 60" aria-hidden="true">
      <rect x="2" y="2" width="106" height="56" rx="8" fill="#7DF9C1" stroke="#0F1F1C" strokeWidth="3" />
      <rect x="9" y="9" width="92" height="42" rx="5" fill="none" stroke="#0F1F1C" strokeWidth="1.5" strokeDasharray="4 3" />
      <circle cx="55" cy="30" r="14" fill="#0F1F1C" />
      <text x="55" y="37" textAnchor="middle" fontSize="19" fontWeight="800" fill="#7DF9C1" fontFamily="Arial,sans-serif">{"\u20B9"}</text>
      <circle cx="18" cy="30" r="3" fill="#0F1F1C" /><circle cx="92" cy="30" r="3" fill="#0F1F1C" />
    </svg>
  );
}

export function Piggy({ size = 110, className = "", style }) {
  return (
    <svg className={className} style={style} width={size} height={size * 0.8} viewBox="0 0 120 96" aria-hidden="true">
      <ellipse cx="58" cy="54" rx="40" ry="30" fill="#FF9A7A" stroke="#0F1F1C" strokeWidth="3" />
      <path d="M32 30 L40 14 L50 28 Z" fill="#FF9A7A" stroke="#0F1F1C" strokeWidth="3" strokeLinejoin="round" />
      <ellipse cx="98" cy="54" rx="12" ry="10" fill="#FFB59E" stroke="#0F1F1C" strokeWidth="3" />
      <circle cx="95" cy="52" r="2" fill="#0F1F1C" /><circle cx="102" cy="52" r="2" fill="#0F1F1C" />
      <circle cx="82" cy="42" r="3.5" fill="#0F1F1C" />
      <rect x="44" y="22" width="26" height="6" rx="3" fill="#0F1F1C" />
      <rect x="34" y="78" width="10" height="14" rx="4" fill="#FF9A7A" stroke="#0F1F1C" strokeWidth="3" />
      <rect x="68" y="78" width="10" height="14" rx="4" fill="#FF9A7A" stroke="#0F1F1C" strokeWidth="3" />
      <path d="M19 50 Q8 44 13 36" fill="none" stroke="#0F1F1C" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function Confetti({ count = 26 }) {
  const colors = ["#7DF9C1", "#FFC93C", "#FF6A3D", "#0F1F1C"];
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => (
        <span key={i} className="rp-conf" style={{ left: ((i * 37) % 100) + "%", background: colors[i % 4], animationDelay: (i % 9) * 0.08 + "s", animationDuration: 1.6 + (i % 5) * 0.25 + "s" }} />
      ))}
    </div>
  );
}
