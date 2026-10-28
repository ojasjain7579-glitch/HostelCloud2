import { useEffect, useId, useState } from "react";
import { Link } from "react-router-dom";

export const C = { primary: "#0F8A5F", teal: "#0F766E", amber: "#C98A00", rose: "#E5532D", sky: "#0284C7", violet: "#7C3AED", slate: "#0F1F1C", mute: "#4B635B", line: "#9DBBAE", soft: "#C9DED4", card: "#E9F3EE" };
export const RS = "\u20B9";
export const inr = (n) => Number(n || 0).toLocaleString("en-IN");
const INK = "#0F1F1C";
const compact = (n) => (n >= 100000 ? (n / 100000).toFixed(1).replace(".0", "") + "L" : n >= 1000 ? (n / 1000).toFixed(1).replace(".0", "") + "k" : String(n));

export const ProCSS = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Source+Sans+3:wght@400;600;700;800&family=Bricolage+Grotesque:opsz,wght@12..96,700;12..96,800&family=Caveat:wght@600;700&display=swap');
    .pro{font-family:'Source Sans 3','Source Sans Pro',system-ui,sans-serif;color:#0F1F1C}
    .pro-theme{background-color:#B9D4C8;background-image:linear-gradient(rgba(15,31,28,.06) 1px,transparent 1px),linear-gradient(90deg,rgba(15,31,28,.06) 1px,transparent 1px);background-size:34px 34px;border-radius:28px;padding:24px;min-height:70vh;border:3px solid ${INK};box-shadow:6px 6px 0 ${INK}}
    .pro h1,.pro h2,.pro h3,.pro p,.pro span,.pro td,.pro th,.pro a,.pro div{font-family:inherit}
    .pro .pro-h{font-family:'Bricolage Grotesque','Source Sans 3',sans-serif!important;letter-spacing:-0.02em}
    @keyframes proIn{from{opacity:0;transform:translateY(16px) scale(.98)}to{opacity:1;transform:none}}
    @keyframes proBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
    @keyframes proScan{0%{transform:translateY(0)}100%{transform:translateY(420%)}}
    @keyframes proBlink{0%,100%{opacity:1}50%{opacity:.2}}
    @keyframes proShine{from{transform:translateX(-120%)}to{transform:translateX(420%)}}
    .pro-in{animation:proIn .55s cubic-bezier(.2,.8,.2,1) both}
    .pro-bob{animation:proBob 3.2s ease-in-out infinite}
    .pro-blink{animation:proBlink 1.1s steps(2,end) infinite}
    .pro-card{position:relative;overflow:hidden;background:#F1F8F4;border:3px solid ${INK};border-radius:20px;box-shadow:4px 4px 0 ${INK};transition:transform .22s ease,box-shadow .22s ease,border-color .22s}
    .pro-card::before{content:"";position:absolute;inset:0;pointer-events:none;background-image:linear-gradient(rgba(15,31,28,.04) 1px,transparent 1px),linear-gradient(90deg,rgba(15,31,28,.04) 1px,transparent 1px);background-size:22px 22px}
    .pro-card::after{content:"";position:absolute;left:0;right:0;top:-30%;height:30%;pointer-events:none;background:linear-gradient(180deg,transparent,rgba(15,138,95,.10),transparent);animation:proScan 7s linear infinite}
    .pro-card>*{position:relative;z-index:1}
    .pro-card:hover{transform:translate(-2px,-3px);box-shadow:7px 7px 0 ${INK};border-color:#0F8A5F}
    .pro-link:hover{background:rgba(15,138,95,.12)}
    .pro-shine{animation:proShine 2.6s ease-in-out infinite}
    @media (prefers-reduced-motion: reduce){.pro-in,.pro-bob,.pro-blink,.pro-shine,.pro-card::after{animation:none!important}.pro-card{transition:none}}
  `}</style>
);

export function Count({ to, suffix = "" }) {
  const target = Number(to) || 0;
  const final = target.toLocaleString("en-IN");
  const [txt, setTxt] = useState(final.replace(/\d/g, "0"));
  useEffect(() => {
    let raf;
    const t0 = performance.now();
    let last = 0;
    const tick = (t) => {
      const p = Math.min(1, (t - t0) / 1200);
      if (p >= 1) { setTxt(final); return; }
      if (t - last > 55) {
        last = t;
        const n = final.length;
        setTxt(final.split("").map((ch, i) => (/\d/.test(ch) ? (i / n < p ? ch : String(Math.floor(Math.random() * 10))) : ch)).join(""));
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [final]);
  return <span style={{ fontVariantNumeric: "tabular-nums" }}>{txt}{suffix}</span>;
}

function Clock() {
  const [t, setT] = useState(new Date());
  useEffect(() => { const i = setInterval(() => setT(new Date()), 1000); return () => clearInterval(i); }, []);
  return <span style={{ fontVariantNumeric: "tabular-nums" }}>{t.toLocaleTimeString("en-GB")}</span>;
}

export function PageHead({ title, sub }) {
  return (
    <div className="pro-in flex items-end justify-between flex-wrap gap-3">
      <div>
        <p className="text-2xl text-[#E5532D] leading-none" style={{ fontFamily: "'Caveat',cursive" }}>dashboard</p>
        <h2 className="pro-h text-3xl md:text-4xl font-extrabold">{title}</h2>
        <p className="text-sm font-semibold mt-1" style={{ color: C.mute }}>{sub}</p>
      </div>
      <div className="flex items-center gap-2 flex-wrap">
        <span className="inline-flex items-center gap-2 text-xs font-extrabold px-3 py-1.5 rounded-full" style={{ background: INK, border: "2px solid #7DF9C1", color: "#7DF9C1" }}>
          <i className="pro-blink w-2 h-2 rounded-full inline-block" style={{ background: "#FF6A3D" }} />LIVE <Clock />
        </span>
        <span className="text-xs font-bold px-3 py-1.5 rounded-full" style={{ background: C.card, border: "2px solid " + INK, color: C.mute }}>{new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}</span>
      </div>
    </div>
  );
}

export function SectionLabel({ children, tone }) {
  const txt = String(children || "");
  const bg = tone || (/action/i.test(txt) ? "#FF9A7A" : /rent/i.test(txt) ? "#FFC93C" : /hostels/i.test(txt) ? "#FFC93C" : "#7DF9C1");
  return (
    <div className="pro-in mt-3">
      <span className="pro-h inline-flex items-center gap-2 text-lg md:text-xl font-extrabold px-5 py-2 rounded-full" style={{ background: bg, color: INK, border: "3px solid " + INK, boxShadow: "3px 3px 0 " + INK, transform: "rotate(-1deg)" }}>
        <i className="pro-blink inline-block w-2.5 h-2.5 rounded-full" style={{ background: INK }} />{children}
      </span>
    </div>
  );
}

export function Stat({ label, value, suffix, icon, tone, link, sub, delay = 0 }) {
  const body = (
    <div className="pro-card pro-in h-full p-5" style={{ animationDelay: delay + "ms" }}>
      <div className="flex items-center justify-between">
        <span className="pro-bob w-11 h-11 rounded-xl flex items-center justify-center text-xl" style={{ background: tone + "2E", color: tone, border: "2px solid " + tone + "88", animationDelay: delay + "ms" }}>{icon}</span>
        {link && <span className="text-xs font-extrabold px-2 py-0.5 rounded-full" style={{ border: "1.5px solid " + tone, color: tone }}>View</span>}
      </div>
      <p className="pro-h mt-4 text-4xl font-extrabold"><Count to={value} suffix={suffix} /></p>
      <p className="text-sm font-bold mt-0.5" style={{ color: C.mute }}>{label}</p>
      {sub && <p className="text-xs font-bold mt-1" style={{ color: tone }}>{sub}</p>}
    </div>
  );
  return link ? <Link to={link} className="block h-full">{body}</Link> : body;
}

export function Card({ title, sub, right, children, className = "" }) {
  return (
    <div className={"pro-card pro-in p-5 " + className}>
      <div className="flex items-start justify-between gap-3 mb-4">
        <div>
          <h3 className="pro-h font-extrabold text-xl">{title}</h3>
          <span className="block w-10 h-1.5 rounded-full mt-1.5 relative overflow-hidden" style={{ background: "#7DF9C1" }}><span className="pro-shine absolute inset-y-0 w-1/3 bg-white/70" /></span>
          {sub && <p className="text-xs font-semibold mt-2" style={{ color: C.mute }}>{sub}</p>}
        </div>
        {right}
      </div>
      {children}
    </div>
  );
}

export function Legend({ items }) {
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-1">
      {items.map((i) => (
        <span key={i.label} className="flex items-center gap-1.5 text-xs font-bold" style={{ color: C.mute }}>
          <i className="w-3 h-3 rounded-sm inline-block" style={{ background: i.color }} />{i.label}{i.value !== undefined && <b style={{ color: INK }}> {i.value}</b>}
        </span>
      ))}
    </div>
  );
}

export function Bar({ label, value, max, color = C.primary, text, link }) {
  const [w, setW] = useState(0);
  useEffect(() => { const t = setTimeout(() => setW(max ? (value / max) * 100 : 0), 80); return () => clearTimeout(t); }, [value, max]);
  const row = (
    <div className="py-1.5">
      <div className="flex justify-between text-sm gap-2"><span className="font-bold truncate">{label}</span><span className="font-extrabold whitespace-nowrap" style={{ fontVariantNumeric: "tabular-nums" }}>{text !== undefined ? text : value}</span></div>
      <div className="h-3.5 rounded-full mt-1.5 overflow-hidden" style={{ background: "#DCE9E2", border: "2px solid " + INK }}>
        <div className="h-full rounded-full relative overflow-hidden" style={{ width: (value ? Math.max(4, w) : 0) + "%", background: color, transition: "width 1.1s cubic-bezier(.2,.8,.2,1)" }}>
          <span className="absolute inset-0" style={{ backgroundImage: "repeating-linear-gradient(90deg,rgba(15,31,28,.35) 0 2px,transparent 2px 7px)" }} />
          <span className="pro-shine absolute inset-y-0 w-1/4 bg-white/40" />
        </div>
      </div>
    </div>
  );
  return link ? <Link to={link} className="block hover:opacity-80">{row}</Link> : row;
}

export function Donut({ parts, size = 160, value, label }) {
  const total = parts.reduce((s, p) => s + p.value, 0);
  const R = 44, CI = 2 * Math.PI * R;
  const [go, setGo] = useState(false);
  useEffect(() => { const t = setTimeout(() => setGo(true), 80); return () => clearTimeout(t); }, []);
  let off = 0;
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} role="img" aria-label={label}>
      <circle cx="60" cy="60" r="57" fill="none" stroke="#0F1F1C" strokeOpacity=".4" strokeWidth="1.5" strokeDasharray="2 6">
        <animateTransform attributeName="transform" type="rotate" from="0 60 60" to="360 60 60" dur="24s" repeatCount="indefinite" />
      </circle>
      <circle cx="60" cy="60" r={R} fill="none" stroke={C.soft} strokeWidth="14" />
      {total > 0 && parts.map((p) => {
        const len = (p.value / total) * CI;
        const el = <circle key={p.label} cx="60" cy="60" r={R} fill="none" stroke={p.color} strokeWidth="14" strokeDasharray={go ? len + " " + (CI - len) : "0 " + CI} strokeDashoffset={-off} transform="rotate(-90 60 60)" style={{ transition: "stroke-dasharray 1.1s ease" }}><title>{p.label + ": " + p.value}</title></circle>;
        off += len;
        return el;
      })}
      <circle cx="60" cy="60" r="35" fill="#fff" fillOpacity=".7" />
      <text x="60" y="62" textAnchor="middle" fontSize="22" fontWeight="800" fill="#0F1F1C" fontFamily="'Bricolage Grotesque',sans-serif">{value !== undefined ? value : total}</text>
      <text x="60" y="77" textAnchor="middle" fontSize="8.5" fontWeight="700" fill={C.mute}>{label}</text>
    </svg>
  );
}

export function AreaChart({ data }) {
  const uid = useId().replace(/:/g, "");
  const [go, setGo] = useState(false);
  const [hv, setHv] = useState(-1);
  useEffect(() => { const t = setTimeout(() => setGo(true), 80); return () => clearTimeout(t); }, []);
  const W = 560, H = 250, pl = 46, pr = 16, pt = 16, pb = 30;
  const raw = Math.max(1, ...data.flatMap((d) => [d.collected, d.pending]));
  const p10 = Math.pow(10, Math.floor(Math.log10(raw)));
  const top = Math.ceil(raw / (p10 / 2)) * (p10 / 2);
  const x = (i) => pl + (W - pl - pr) * (data.length > 1 ? i / (data.length - 1) : 0.5);
  const y = (v) => pt + (H - pt - pb) * (1 - v / top);
  const line = (k) => data.map((d, i) => { if (i === 0) return "M" + x(0) + " " + y(d[k]); const xm = (x(i - 1) + x(i)) / 2; return "C" + xm + " " + y(data[i - 1][k]) + " " + xm + " " + y(d[k]) + " " + x(i) + " " + y(d[k]); }).join(" ");
  const area = (k) => line(k) + " L" + x(data.length - 1) + " " + (H - pb) + " L" + x(0) + " " + (H - pb) + " Z";
  const series = [{ k: "collected", c: "#0F8A5F" }, { k: "pending", c: "#E5532D" }];
  const tx = hv >= 0 ? Math.min(Math.max(x(hv) - 70, pl), W - pr - 150) : 0;
  const last = data.length - 1;
  return (
    <svg viewBox={"0 0 " + W + " " + H} className="w-full h-auto" role="img" aria-label="Collected versus pending rent by month" onMouseLeave={() => setHv(-1)}>
      <defs>
        {series.map((s) => (
          <linearGradient key={s.k} id={uid + s.k} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={s.c} stopOpacity="0.32" /><stop offset="100%" stopColor={s.c} stopOpacity="0" />
          </linearGradient>
        ))}
        <linearGradient id={uid + "scan"} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#0F8A5F" stopOpacity="0" /><stop offset="100%" stopColor="#0F8A5F" stopOpacity=".45" />
        </linearGradient>
      </defs>
      {[0, 0.25, 0.5, 0.75, 1].map((t) => (
        <g key={t}>
          <line x1={pl} x2={W - pr} y1={y(top * t)} y2={y(top * t)} stroke={t === 0 ? INK : C.line} strokeOpacity={t === 0 ? 0.7 : 1} strokeWidth={t === 0 ? 1.5 : 1} strokeDasharray={t === 0 ? "0" : "4 5"} />
          <text x={pl - 8} y={y(top * t) + 3} textAnchor="end" fontSize="10" fontWeight="700" fill={C.mute}>{compact(Math.round(top * t))}</text>
        </g>
      ))}
      {series.map((s) => (
        <g key={s.k}>
          <path d={area(s.k)} fill={"url(#" + uid + s.k + ")"} style={{ opacity: go ? 1 : 0, transition: "opacity 1.2s ease .3s" }} />
          <path d={line(s.k)} fill="none" stroke={s.c} strokeWidth="3.2" strokeLinecap="round" pathLength="1" strokeDasharray="1" strokeDashoffset={go ? 0 : 1} style={{ transition: "stroke-dashoffset 1.6s cubic-bezier(.2,.8,.2,1)" }} />
        </g>
      ))}
      <rect y={pt} width="46" height={H - pt - pb} fill={"url(#" + uid + "scan)"} pointerEvents="none">
        <animate attributeName="x" from={pl - 46} to={W - pr} dur="4.5s" repeatCount="indefinite" />
      </rect>
      {data.length > 0 && series.map((s) => (
        <g key={"p" + s.k}>
          <circle cx={x(last)} cy={y(data[last][s.k])} r="4" fill={s.c} />
          <circle cx={x(last)} cy={y(data[last][s.k])} r="4" fill="none" stroke={s.c} strokeWidth="2"><animate attributeName="r" values="4;13" dur="1.8s" repeatCount="indefinite" /><animate attributeName="opacity" values=".8;0" dur="1.8s" repeatCount="indefinite" /></circle>
        </g>
      ))}
      {data.map((d, i) => <text key={d.key || d.label} x={x(i)} y={H - 9} textAnchor="middle" fontSize="10.5" fontWeight="700" fill={hv === i ? INK : C.mute}>{d.label}</text>)}
      {data.map((d, i) => <rect key={"h" + i} x={x(i) - (W - pl - pr) / Math.max(1, data.length - 1) / 2} y={pt} width={(W - pl - pr) / Math.max(1, data.length - 1)} height={H - pt - pb} fill="transparent" onMouseEnter={() => setHv(i)} />)}
      {hv >= 0 && (
        <g pointerEvents="none">
          <line x1={x(hv)} x2={x(hv)} y1={pt} y2={H - pb} stroke={INK} strokeOpacity=".4" strokeDasharray="3 4" />
          {series.map((s) => <circle key={s.k} cx={x(hv)} cy={y(data[hv][s.k])} r="5" fill={INK} stroke={s.c} strokeWidth="2.5" />)}
          <rect x={tx + 3} y={pt + 3} width="150" height="56" rx="10" fill="#000" opacity=".35" />
          <rect x={tx} y={pt} width="150" height="56" rx="10" fill={INK} stroke="#7DF9C1" strokeOpacity=".6" />
          <text x={tx + 12} y={pt + 17} fontSize="10" fontWeight="700" fill="#9DB8AE">{data[hv].label}</text>
          <text x={tx + 12} y={pt + 32} fontSize="11" fontWeight="700" fill="#7DF9C1">{"Collected " + RS + inr(data[hv].collected)}</text>
          <text x={tx + 12} y={pt + 47} fontSize="11" fontWeight="700" fill="#FFC93C">{"Pending " + RS + inr(data[hv].pending)}</text>
        </g>
      )}
    </svg>
  );
}
