import { useEffect, useRef, useState } from "react";

export const PAL = ["#12B886", "#228BE6", "#F59F00", "#7950F2", "#FF6A3D", "#E64980", "#15AABF"];
export const inr = (n) => "\u20B9" + Number(n || 0).toLocaleString("en-IN");
export const short = (n) => {
  const v = Number(n || 0);
  if (v >= 10000000) return "\u20B9" + (v / 10000000).toFixed(1) + "Cr";
  if (v >= 100000) return "\u20B9" + (v / 100000).toFixed(1) + "L";
  if (v >= 1000) return "\u20B9" + (v / 1000).toFixed(1) + "K";
  return "\u20B9" + Math.round(v);
};

const CSS = `
.dk{--cx-card:#101c19;--cx-line:#1e312c;--cx-ink:#EAF7F1;--cx-mute:#8EA69C;--cx-track:#1d2e29;border-radius:30px;padding:18px;background:radial-gradient(900px 380px at 80% -10%,rgba(125,249,193,.16),transparent 60%),radial-gradient(700px 300px at 0% 100%,rgba(34,139,230,.12),transparent 60%),#0A1210}
.dk .pm-inp{background:#0c1714;color:#EAF7F1;border-color:#1e312c}
.dk .pm-chip{background:#0c1714;color:#cfe3da;border-color:#1e312c}
.dk .pm-chip.on{background:#7DF9C1;color:#0A1210;border-color:#7DF9C1}
.dk .cx-card:hover{box-shadow:0 0 0 1px rgba(125,249,193,.28),0 22px 46px -18px rgba(18,184,134,.4)}
.cx-grid{display:grid;gap:18px;grid-template-columns:repeat(auto-fit,minmax(320px,1fr))}
.cx-kpis{display:grid;gap:16px;grid-template-columns:repeat(auto-fit,minmax(220px,1fr))}
.cx-2{grid-column:span 2}
@media (max-width:760px){.cx-2{grid-column:span 1}}
.cx-card{position:relative;background:var(--cx-card,#fff);border:1px solid var(--cx-line,#e5e9e3);border-radius:24px;padding:20px;animation:cx-up .55s both;transition:transform .25s,box-shadow .25s}
.cx-card:hover{transform:translateY(-3px);box-shadow:0 16px 34px rgba(15,31,28,.1)}
@keyframes cx-up{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:none}}
.cx-stat{display:flex;flex-direction:column;gap:10px;overflow:hidden}
.cx-ic{width:46px;height:46px;border-radius:15px;display:flex;align-items:center;justify-content:center;font-size:23px}
.cx-l{font-size:11px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--cx-mute,#6B7B73)}
.cx-v{font-size:28px;font-weight:800;color:var(--cx-ink,#0F1F1C);line-height:1.1}
.cx-sub{font-size:12px;color:var(--cx-mute,#6B7B73)}
.cx-glow{position:absolute;right:-30px;top:-30px;width:90px;height:90px;border-radius:50%;opacity:.18;filter:blur(8px)}
.cx-h{font-weight:800;font-size:16px;color:var(--cx-ink,#0F1F1C)}
.cx-s{font-size:12px;color:var(--cx-mute,#6B7B73);margin-top:2px}
.cx-live{display:inline-block;width:8px;height:8px;border-radius:99px;background:#12B886;animation:cx-pulse 1.6s infinite}
@keyframes cx-pulse{0%{box-shadow:0 0 0 0 rgba(18,184,134,.5)}100%{box-shadow:0 0 0 10px rgba(18,184,134,0)}}
.cx-empty{color:var(--cx-mute,#6B7B73);font-size:14px;padding:18px 0;text-align:center}
.cx-tip{position:absolute;z-index:5;pointer-events:none;background:#0A1210;color:#fff;border:1px solid rgba(125,249,193,.35);border-radius:12px;padding:8px 10px;font-size:12px;box-shadow:0 12px 24px rgba(0,0,0,.35);white-space:nowrap;left:50%;transform:translateX(-50%);top:0}
@media (prefers-reduced-motion:reduce){.cx-card,.cx-live{animation:none!important}.cx-card:hover{transform:none}}
`;
export function ChartsCss() { return <style>{CSS}</style>; }

export function useMounted(delay = 80) {
  const [m, setM] = useState(false);
  useEffect(() => { const t = setTimeout(() => setM(true), delay); return () => clearTimeout(t); }, [delay]);
  return m;
}

export function CountUp({ value = 0, format, ms = 900 }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    let raf;
    const to = Number(value) || 0;
    const t0 = performance.now();
    const tick = (t) => {
      const p = Math.min(1, (t - t0) / ms);
      setV(to * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, ms]);
  return <>{format ? format(v) : Math.round(v).toLocaleString("en-IN")}</>;
}

export function StatCard({ icon, label, value, format, sub, color = "#12B886", delay = 0 }) {
  return (
    <div className="cx-card cx-stat" style={{ animationDelay: delay + "ms" }}>
      <i className="cx-glow" style={{ background: color }} />
      <span className="cx-ic" style={{ background: color + "22", color }}>{icon}</span>
      <div><p className="cx-l">{label}</p><p className="cx-v"><CountUp value={value} format={format} /></p></div>
      {sub && <p className="cx-sub">{sub}</p>}
    </div>
  );
}

export function Panel({ title, sub, right, children, className = "", delay = 0 }) {
  return (
    <div className={"cx-card " + className} style={{ animationDelay: delay + "ms" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10, marginBottom: 6, flexWrap: "wrap" }}>
        <div><p className="cx-h">{title}</p>{sub && <p className="cx-s">{sub}</p>}</div>
        {right}
      </div>
      {children}
    </div>
  );
}

export function HBar({ label, value, max, color = "#12B886", text, delay = 0, onClick, dim }) {
  const m = useMounted();
  const pct = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  return (
    <div onClick={onClick} style={{ marginTop: 12, cursor: onClick ? "pointer" : "default", opacity: dim ? 0.4 : 1, transition: "opacity .25s" }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 8, fontSize: 13, fontWeight: 700, color: "var(--cx-ink,#0F1F1C)" }}>
        <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{label}</span>
        <span style={{ flex: "none" }}>{text}</span>
      </div>
      <div style={{ height: 10, borderRadius: 99, background: "var(--cx-track,#eef1ec)", overflow: "hidden", marginTop: 6 }}>
        <div style={{ height: "100%", width: m ? pct + "%" : "0%", background: `linear-gradient(90deg,${color},${color}99)`, borderRadius: 99, transition: `width 1s cubic-bezier(.2,.8,.2,1) ${delay}ms` }} />
      </div>
    </div>
  );
}

export function Donut({ parts, size = 170, thick = 18, center, sub, onSelect }) {
  const m = useMounted();
  const [h, setH] = useState(-1);
  const total = parts.reduce((a, p) => a + (p.value || 0), 0);
  const r = (size - thick - 8) / 2;
  const c = 2 * Math.PI * r;
  let off = 0;
  const hp = h >= 0 ? parts[h] : null;
  return (
    <div style={{ position: "relative", width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={thick} style={{ stroke: "var(--cx-track,#eef1ec)" }} />
        {total > 0 && parts.map((p, i) => {
          const len = (p.value / total) * c;
          const el = (
            <circle key={i} cx={size / 2} cy={size / 2} r={r} fill="none" stroke={p.color} strokeWidth={h === i ? thick + 6 : thick}
              strokeDasharray={`${m ? Math.max(0, len - 2) : 0} ${c}`} strokeDashoffset={-off}
              onMouseEnter={() => setH(i)} onMouseLeave={() => setH(-1)} onClick={() => onSelect && onSelect(i)}
              style={{ transition: `stroke-dasharray 1s cubic-bezier(.2,.8,.2,1) ${i * 140}ms, stroke-width .2s`, cursor: "pointer", opacity: h >= 0 && h !== i ? 0.45 : 1 }} />
          );
          off += len;
          return el;
        })}
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", pointerEvents: "none", padding: thick + 10 }}>
        <span style={{ fontWeight: 800, fontSize: size / 6.5, color: "var(--cx-ink,#0F1F1C)" }}>{hp ? Math.round((hp.value * 100) / (total || 1)) + "%" : center}</span>
        {(hp ? hp.label : sub) && <span style={{ fontSize: 11, color: "var(--cx-mute,#6B7B73)", lineHeight: 1.2 }}>{hp ? hp.label : sub}</span>}
      </div>
    </div>
  );
}

export function Ring({ value = 0, size = 76, color = "#12B886", label }) {
  const m = useMounted();
  const thick = 8, r = (size - thick) / 2, c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(100, value));
  return (
    <div style={{ position: "relative", width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={thick} style={{ stroke: "var(--cx-track,#eef1ec)" }} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={thick} strokeLinecap="round"
          strokeDasharray={`${m ? (v / 100) * c : 0} ${c}`} style={{ transition: "stroke-dasharray 1.1s cubic-bezier(.2,.8,.2,1)" }} />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: size / 4.4, color: "var(--cx-ink,#0F1F1C)" }}>{label != null ? label : Math.round(v) + "%"}</div>
    </div>
  );
}

function AreaChartOld({ data, height = 190, color = "#12B886", format = short }) {
  const m = useMounted();
  const [hv, setHv] = useState(-1);
  const idRef = useRef("g" + Math.random().toString(36).slice(2));
  if (!data || data.length === 0) return <p className="cx-empty">No data yet</p>;
  const w = 560, pad = 28;
  const max = Math.max(1, ...data.map((d) => d.total));
  const pts = data.map((d, i) => [pad + (i * (w - 2 * pad)) / Math.max(1, data.length - 1), height - pad - (d.total / max) * (height - 2 * pad)]);
  const line = pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ");
  const area = line + ` L${pts[pts.length - 1][0].toFixed(1)} ${height - pad} L${pts[0][0].toFixed(1)} ${height - pad} Z`;
  const move = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * w;
    let best = 0, bd = 1e9;
    pts.forEach((p, i) => { const d = Math.abs(p[0] - x); if (d < bd) { bd = d; best = i; } });
    setHv(best);
  };
  const tx = hv >= 0 ? Math.min(Math.max(pts[hv][0] - 52, 4), w - 108) : 0;
  return (
    <svg viewBox={`0 0 ${w} ${height}`} style={{ width: "100%", height: "auto", cursor: "crosshair" }} onMouseMove={move} onMouseLeave={() => setHv(-1)}>
      <defs><linearGradient id={idRef.current} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={color} stopOpacity=".38" /><stop offset="100%" stopColor={color} stopOpacity="0" /></linearGradient></defs>
      {[0, 1, 2, 3].map((i) => <line key={i} x1={pad} x2={w - pad} y1={pad + (i * (height - 2 * pad)) / 3} y2={pad + (i * (height - 2 * pad)) / 3} style={{ stroke: "var(--cx-track,#eef1ec)" }} />)}
      <path d={area} fill={`url(#${idRef.current})`} style={{ opacity: m ? 1 : 0, transition: "opacity 1.2s ease .3s" }} />
      <path d={line} fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" pathLength="1" strokeDasharray="1" strokeDashoffset={m ? 0 : 1} style={{ transition: "stroke-dashoffset 1.4s cubic-bezier(.2,.8,.2,1)" }} />
      {hv >= 0 && <line x1={pts[hv][0]} x2={pts[hv][0]} y1={pad - 6} y2={height - pad} stroke={color} strokeDasharray="4 4" opacity=".6" />}
      {pts.map((p, i) => (
        <g key={i} style={{ opacity: m ? 1 : 0, transition: `opacity .5s ease ${0.6 + i * 0.12}s` }}>
          <circle cx={p[0]} cy={p[1]} r={hv === i ? 8 : 5} fill="#fff" stroke={color} strokeWidth="3" style={{ transition: "r .15s" }} />
          <text x={p[0]} y={height - 8} textAnchor="middle" fontSize="11" style={{ fill: "var(--cx-mute,#6B7B73)" }}>{data[i].label}</text>
        </g>
      ))}
      {hv >= 0 && (
        <g>
          <rect x={tx} y={2} width="104" height="40" rx="10" fill="#0A1210" stroke="rgba(125,249,193,.4)" />
          <text x={tx + 52} y="18" textAnchor="middle" fontSize="11" fill="#9fb8ae">{data[hv].label}</text>
          <text x={tx + 52} y="34" textAnchor="middle" fontSize="13" fontWeight="800" fill="#fff">{format(data[hv].total)}</text>
        </g>
      )}
    </svg>
  );
}

function useBox() {
  const ref = useRef(null);
  const [w, setW] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    setW(Math.floor(el.getBoundingClientRect().width));
    if (typeof ResizeObserver === "undefined") return undefined;
    const ro = new ResizeObserver((e) => { if (e[0]) setW(Math.floor(e[0].contentRect.width)); });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, w];
}

export function AreaChart({ data, height = 230, color = "#12B886", format = short }) {
  const [boxRef, w] = useBox();
  const m = useMounted();
  const [hv, setHv] = useState(-1);
  const idRef = useRef("g" + Math.random().toString(36).slice(2));
  const rows = data || [];
  const W = Math.max(240, w || 560);
  const H = height;
  const L = 14, R = 14, T = 22, B = 30;
  const max = rows.reduce((a, d) => Math.max(a, d.total || 0), 0);
  const empty = rows.length === 0 || max === 0;
  const top = max || 1;
  const px = (i) => L + (i * (W - L - R)) / Math.max(1, rows.length - 1);
  const py = (v) => H - B - ((v || 0) / top) * (H - T - B);
  const pts = rows.map((d, i) => [px(i), py(d.total)]);
  let line = "";
  pts.forEach((p, i) => {
    if (i === 0) line = "M" + p[0].toFixed(1) + " " + p[1].toFixed(1);
    else {
      const q = pts[i - 1];
      const cx = (q[0] + p[0]) / 2;
      line += " C" + cx.toFixed(1) + " " + q[1].toFixed(1) + " " + cx.toFixed(1) + " " + p[1].toFixed(1) + " " + p[0].toFixed(1) + " " + p[1].toFixed(1);
    }
  });
  const area = pts.length ? line + " L" + pts[pts.length - 1][0].toFixed(1) + " " + (H - B) + " L" + pts[0][0].toFixed(1) + " " + (H - B) + " Z" : "";
  const move = (e) => {
    if (empty) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - r.left;
    let best = 0, bd = 1e9;
    pts.forEach((p, i) => { const d = Math.abs(p[0] - x); if (d < bd) { bd = d; best = i; } });
    setHv(best);
  };
  const hp = hv >= 0 && pts[hv] ? pts[hv] : null;
  return (
    <div ref={boxRef} style={{ position: "relative", width: "100%", height: H, cursor: empty ? "default" : "crosshair" }} onMouseMove={move} onMouseLeave={() => setHv(-1)}>
      {w > 0 && (
        <svg width={W} height={H} style={{ display: "block", overflow: "visible" }}>
          <defs>
            <linearGradient id={idRef.current} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity=".4" /><stop offset="100%" stopColor={color} stopOpacity="0" />
            </linearGradient>
          </defs>
          {[0, 1, 2, 3].map((i) => <line key={i} x1={L} x2={W - R} y1={T + (i * (H - T - B)) / 3} y2={T + (i * (H - T - B)) / 3} style={{ stroke: "var(--cx-track,#e8ece5)" }} />)}
          {empty ? (
            <line x1={L} x2={W - R} y1={H - B} y2={H - B} strokeDasharray="5 6" opacity=".7" style={{ stroke: "var(--cx-mute,#8EA69C)" }} />
          ) : (
            <g>
              <path d={area} fill={"url(#" + idRef.current + ")"} style={{ opacity: m ? 1 : 0, transition: "opacity 1.2s ease .3s" }} />
              <path d={line} fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" pathLength="1" strokeDasharray="1" strokeDashoffset={m ? 0 : 1} style={{ transition: "stroke-dashoffset 1.4s cubic-bezier(.2,.8,.2,1)" }} />
              {hp && <line x1={hp[0]} x2={hp[0]} y1={T - 8} y2={H - B} stroke={color} strokeDasharray="4 4" opacity=".6" />}
              {pts.map((p, i) => (
                <circle key={i} cx={p[0]} cy={p[1]} r={hv === i ? 7 : 4.5} fill="#0A1210" stroke={color} strokeWidth="3" style={{ opacity: m ? 1 : 0, transition: "opacity .5s ease " + (0.6 + i * 0.12) + "s, r .15s" }} />
              ))}
            </g>
          )}
          {rows.map((d, i) => (
            <text key={i} x={px(i)} y={H - 8} textAnchor={i === 0 ? "start" : i === rows.length - 1 ? "end" : "middle"} fontSize="11" style={{ fill: "var(--cx-mute,#6B7B73)" }}>{d.label}</text>
          ))}
        </svg>
      )}
      {empty && <div style={{ position: "absolute", left: 0, right: 0, top: "34%", textAlign: "center", pointerEvents: "none", color: "var(--cx-mute,#6B7B73)", fontSize: 13 }}>No activity yet. This chart fills in as data comes in.</div>}
      {hp && !empty && (
        <div style={{ position: "absolute", left: Math.min(Math.max(hp[0], 56), W - 56), top: Math.max(0, hp[1] - 62), transform: "translateX(-50%)", background: "#0A1210", color: "#fff", border: "1px solid rgba(125,249,193,.4)", borderRadius: 12, padding: "7px 12px", fontSize: 12, pointerEvents: "none", boxShadow: "0 12px 24px rgba(0,0,0,.35)", whiteSpace: "nowrap" }}>
          <div style={{ opacity: 0.65, fontSize: 11 }}>{rows[hv].label}</div>
          <b style={{ fontSize: 14 }}>{format(rows[hv].total)}</b>
        </div>
      )}
    </div>
  );
}

// data: [{ label, parts: [{ name, value, color }] }]
export function StackedColumns({ data, height = 220, format = (v) => v, legend = false, onSelect, selected = -1 }) {
  const m = useMounted();
  const [hv, setHv] = useState(-1);
  const [off, setOff] = useState({});
  if (!data || data.length === 0) return <p className="cx-empty">No data yet</p>;
  const names = (data[0].parts || []).map((p, j) => ({ name: p.name || "Series " + (j + 1), color: p.color }));
  const shown = (d) => d.parts.map((p, j) => (off[j] ? { ...p, value: 0 } : p));
  const totals = data.map((d) => shown(d).reduce((a, p) => a + p.value, 0));
  const max = Math.max(1, ...totals);
  return (
    <div>
      <div style={{ display: "flex", gap: 14, overflowX: data.length > 6 ? "auto" : "visible", paddingTop: 6 }}>
        {data.map((d, i) => {
          const px = (totals[i] / max) * (height - 30);
          const dim = (hv >= 0 && hv !== i) || (selected >= 0 && selected !== i);
          return (
            <div key={i} onMouseEnter={() => setHv(i)} onMouseLeave={() => setHv(-1)} onClick={() => onSelect && onSelect(i)}
              style={{ flex: 1, minWidth: 64, textAlign: "center", position: "relative", cursor: onSelect ? "pointer" : "default", opacity: dim ? 0.45 : 1, transition: "opacity .25s" }}>
              {hv === i && (
                <div className="cx-tip" style={{ top: Math.max(0, height - px - 78) }}>
                  <b>{d.label}</b>
                  {shown(d).map((p, j) => (<div key={j} style={{ display: "flex", gap: 6, alignItems: "center" }}><i style={{ width: 8, height: 8, borderRadius: 9, background: p.color, display: "inline-block" }} />{(p.name || "Value") + ": " + format(p.value)}</div>))}
                </div>
              )}
              <div style={{ height, display: "flex", flexDirection: "column", justifyContent: "flex-end", alignItems: "center" }}>
                <span style={{ fontSize: 11, fontWeight: 800, color: "var(--cx-ink,#0F1F1C)", marginBottom: 4 }}>{format(totals[i])}</span>
                <div style={{ width: "62%", maxWidth: 58, height: m ? px : 0, display: "flex", flexDirection: "column-reverse", borderRadius: "12px 12px 4px 4px", overflow: "hidden", transition: `height 1s cubic-bezier(.2,.8,.2,1) ${i * 90}ms`, boxShadow: hv === i ? "0 0 22px rgba(125,249,193,.35)" : "none" }}>
                  {shown(d).map((p, j) => <div key={j} style={{ background: p.color, height: totals[i] ? (p.value / totals[i]) * 100 + "%" : 0, transition: "height .4s" }} />)}
                </div>
              </div>
              <p style={{ fontSize: 12, fontWeight: 700, color: "var(--cx-ink,#33413c)", marginTop: 8, lineHeight: 1.2 }}>{d.label}</p>
            </div>
          );
        })}
      </div>
      {legend && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: "6px 8px", marginTop: 14 }}>
          {names.map((n, j) => (
            <button key={j} type="button" onClick={() => setOff((s) => ({ ...s, [j]: !s[j] }))} className="pm-chip" style={{ display: "inline-flex", gap: 6, alignItems: "center", opacity: off[j] ? 0.45 : 1 }}>
              <i style={{ width: 10, height: 10, borderRadius: 99, background: n.color, display: "inline-block" }} />{n.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function Legend({ items }) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "6px 16px", marginTop: 12 }}>
      {items.map((x) => (
        <span key={x.label} style={{ fontSize: 12, color: "var(--cx-mute,#33413c)", display: "inline-flex", alignItems: "center", gap: 6 }}>
          <i style={{ width: 10, height: 10, borderRadius: 99, background: x.color, display: "inline-block" }} />
          {x.label}{x.value != null && <b style={{ color: "var(--cx-ink,#0F1F1C)" }}>{x.value}</b>}
        </span>
      ))}
    </div>
  );
}
