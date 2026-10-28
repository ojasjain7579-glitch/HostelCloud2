import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

export const INK = "#0F1F1C";
export const RS = "\u20B9";
export const H = { fontFamily: "'Bricolage Grotesque', 'Inter', sans-serif", letterSpacing: "-0.02em" };
export const HAND = { fontFamily: "'Caveat', cursive" };
export const stk = (o = 4) => ({ border: "3px solid " + INK, boxShadow: o + "px " + o + "px 0 " + INK });
export const inr = (n) => Number(n || 0).toLocaleString("en-IN");

export function Count({ to, suffix = "" }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    let raf;
    const t0 = performance.now();
    const target = Number(to) || 0;
    const tick = (t) => {
      const p = Math.min(1, (t - t0) / 1100);
      setV(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to]);
  return <span>{v.toLocaleString("en-IN")}{suffix}</span>;
}

export function Tile({ label, value, suffix, icon, bg, dark, link, delay = 0, sub }) {
  const body = (
    <div className="db-pop h-full rounded-2xl p-5 transition-transform hover:-translate-y-1" style={{ ...stk(4), background: bg, color: dark ? "#fff" : INK, animationDelay: delay + "ms" }}>
      <div className="w-11 h-11 rounded-xl flex items-center justify-center text-xl mb-3" style={{ background: dark ? "#7DF9C1" : INK, color: dark ? INK : "#7DF9C1" }}>{icon}</div>
      <p className="text-xs font-bold opacity-60">{label}</p>
      <p className="text-3xl font-extrabold" style={H}><Count to={value} suffix={suffix} /></p>
      {sub && <p className="text-[11px] font-bold opacity-60 mt-0.5">{sub}</p>}
    </div>
  );
  return link ? <Link to={link} className="block h-full">{body}</Link> : body;
}

export function Panel({ title, hand, children, className = "", right }) {
  return (
    <div className={"db-pop bg-white rounded-2xl p-5 " + className} style={stk(4)}>
      <div className="flex items-start justify-between gap-2 mb-3">
        <div>
          {hand && <p className="text-xl text-[#FF6A3D] leading-none" style={HAND}>{hand}</p>}
          <h3 className="font-extrabold text-lg" style={H}>{title}</h3>
        </div>
        {right}
      </div>
      {children}
    </div>
  );
}

export function HBar({ label, value, max, color = "#7DF9C1", sub, link }) {
  const ref = useRef(null);
  const [w, setW] = useState(0);
  useEffect(() => { const t = setTimeout(() => setW(max ? (value / max) * 100 : 0), 80); return () => clearTimeout(t); }, [value, max]);
  const row = (
    <div ref={ref} className="py-1.5">
      <div className="flex justify-between text-sm"><span className="font-bold truncate pr-2">{label}</span><span className="font-extrabold">{sub !== undefined ? sub : value}</span></div>
      <div className="h-3 rounded-full bg-[#F5F7F2] mt-1 overflow-hidden" style={{ border: "2px solid " + INK }}>
        <div className="h-full rounded-full" style={{ width: Math.max(value ? 4 : 0, w) + "%", background: color, transition: "width 1s cubic-bezier(.2,.8,.2,1)" }} />
      </div>
    </div>
  );
  return link ? <Link to={link} className="block hover:opacity-80">{row}</Link> : row;
}

export const DashCSS = () => (
  <style>{`
    @keyframes dbPop{0%{opacity:0;transform:translateY(16px) scale(.98)}100%{opacity:1;transform:none}}
    .db-pop{animation:dbPop .55s cubic-bezier(.2,.8,.2,1) both}
    @media (prefers-reduced-motion: reduce){.db-pop{animation:none!important}}
  `}</style>
);
