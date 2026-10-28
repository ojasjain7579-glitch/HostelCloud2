import { Num, INK, HEAD } from "./HcKit";

export function FoodCss() {
  return (
    <style>{`
      @keyframes fdFloat{0%,100%{transform:translateY(0) rotate(var(--r,0deg))}50%{transform:translateY(-12px) rotate(var(--r,0deg))}}
      @keyframes fdSteam{0%{opacity:0;transform:translateY(6px)}50%{opacity:.9}100%{opacity:0;transform:translateY(-8px)}}
      @keyframes fdWob{0%,100%{transform:rotate(var(--r,0deg))}50%{transform:rotate(calc(var(--r,0deg) + 6deg))}}
      .fd-float{animation:fdFloat 4.5s ease-in-out infinite}
      .fd-wob{animation:fdWob 3s ease-in-out infinite}
      .fd-steam{animation:fdSteam 2.4s ease-in-out infinite}
      @media (prefers-reduced-motion: reduce){.fd-float,.fd-steam,.fd-wob{animation:none}}
    `}</style>
  );
}

export function Food({ kind = "bowl", size = 80, className = "", style }) {
  const st = { color: INK };
  const steam = (x, d) => <path className="fd-steam" style={{ animationDelay: d + "s" }} d={"M" + x + " 26 q-5 -6 0 -12"} />;
  return (
    <svg viewBox="0 0 80 80" width={size} height={size} className={className} style={style} aria-hidden="true">
      {kind === "bowl" && (<g>
        <g stroke="#9DB8AE" strokeWidth="3" fill="none" strokeLinecap="round">{steam(28, 0)}{steam(40, 0.6)}{steam(52, 1.2)}</g>
        <path d="M8 38 H72 C72 58 58 72 40 72 C22 72 8 58 8 38Z" fill="#FF6A3D" stroke="#0F1F1C" strokeWidth="3" />
        <ellipse cx="40" cy="38" rx="32" ry="8" fill="#FFF3CC" stroke="#0F1F1C" strokeWidth="3" />
        <circle cx="30" cy="37" r="2" fill="#0F1F1C" /><circle cx="42" cy="39" r="2" fill="#0F1F1C" /><circle cx="52" cy="36" r="2" fill="#0F1F1C" />
      </g>)}
      {kind === "pizza" && (<g>
        <path d="M40 74 L6 20 Q40 4 74 20 Z" fill="#FFC93C" stroke="#0F1F1C" strokeWidth="3" strokeLinejoin="round" />
        <path d="M6 20 Q40 4 74 20" fill="none" stroke="#C97B1A" strokeWidth="6" strokeLinecap="round" />
        <circle cx="30" cy="32" r="5" fill="#FF6A3D" stroke="#0F1F1C" strokeWidth="2" /><circle cx="48" cy="34" r="5" fill="#FF6A3D" stroke="#0F1F1C" strokeWidth="2" /><circle cx="40" cy="50" r="5" fill="#FF6A3D" stroke="#0F1F1C" strokeWidth="2" />
      </g>)}
      {kind === "chai" && (<g>
        <g stroke="#9DB8AE" strokeWidth="3" fill="none" strokeLinecap="round">{steam(28, 0)}{steam(40, 0.7)}{steam(52, 1.3)}</g>
        <path d="M14 34 H60 V50 C60 62 52 72 37 72 C22 72 14 62 14 50Z" fill="#7DF9C1" stroke="#0F1F1C" strokeWidth="3" />
        <path d="M60 40 h6 a8 8 0 0 1 0 16 h-8" fill="none" stroke="#0F1F1C" strokeWidth="3" />
        <rect x="14" y="34" width="46" height="8" fill="#C98A3C" stroke="#0F1F1C" strokeWidth="2" />
      </g>)}
      {kind === "samosa" && (<g>
        <path d="M6 68 L40 12 L74 68 Z" fill="#E8A33D" stroke="#0F1F1C" strokeWidth="3" strokeLinejoin="round" />
        <path d="M24 56 L40 30 L56 56" fill="none" stroke="#B87420" strokeWidth="3" strokeLinecap="round" />
        <circle cx="40" cy="52" r="3" fill="#B87420" />
      </g>)}
    </svg>
  );
}

export function FoodHero({ kicker, title, sub, tiles = [], children }) {
  return (
    <div className="relative overflow-hidden rounded-3xl p-6 md:p-8 text-white" style={{ background: "linear-gradient(135deg,#0F1F1C 0%,#2A1F10 60%,#4A3014 100%)", border: "3px solid " + INK, boxShadow: "6px 6px 0 #FFC93C" }}>
      <FoodCss />
      <Food kind="bowl" size={92} className="fd-float hidden md:block" style={{ position: "absolute", right: "5%", top: 16, "--r": "-8deg" }} />
      <Food kind="chai" size={70} className="fd-float hidden md:block" style={{ position: "absolute", right: "19%", top: 30, "--r": "6deg", animationDelay: "-1.5s" }} />
      <Food kind="pizza" size={74} className="fd-wob hidden md:block" style={{ position: "absolute", right: "30%", top: 14, "--r": "-12deg" }} />
      <Food kind="samosa" size={64} className="fd-float hidden md:block" style={{ position: "absolute", right: "2%", bottom: 90, "--r": "10deg", animationDelay: "-3s" }} />
      <div className="relative flex items-end justify-between flex-wrap gap-4">
        <div>
          <p className="text-xs font-bold tracking-[0.2em] uppercase" style={{ color: "#FFC93C" }}>{kicker}</p>
          <h2 className="hk-title text-4xl md:text-5xl font-extrabold mt-1" style={HEAD}>{title}</h2>
          <p className="text-sm mt-1 max-w-xl" style={{ color: "#D8CDB8" }}>{sub}</p>
        </div>
        <div className="flex gap-2 flex-wrap">{children}</div>
      </div>
      {tiles.length > 0 && (
        <div className="relative mt-6 grid grid-cols-2 lg:grid-cols-4 gap-4">
          {tiles.map(([l, v, ic, c, pre, suf], i) => (
            <div key={l} className="hk-in rounded-2xl p-4 flex items-center gap-3" style={{ background: "rgba(255,255,255,.08)", border: "1px solid rgba(255,255,255,.18)", animationDelay: i * 80 + "ms" }}>
              <span className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl" style={{ background: c, color: INK }}>{ic}</span>
              <div><p className="text-2xl md:text-3xl font-extrabold leading-none" style={HEAD}><Num to={v} prefix={pre} suffix={suf} /></p><p className="text-xs font-semibold mt-1" style={{ color: "#D8CDB8" }}>{l}</p></div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export const MEAL_KIND = { Breakfast: "chai", Lunch: "bowl", Snacks: "samosa", Dinner: "pizza" };
export const menuDays = (menu) => String(menu || "").split("\n").map((l) => l.trim()).filter(Boolean).map((l) => { const i = l.indexOf(":"); return i > 0 && i < 16 ? { d: l.slice(0, i), t: l.slice(i + 1).trim() } : { d: "", t: l }; });
