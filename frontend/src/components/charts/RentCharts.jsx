import { useEffect, useState } from "react";

const RS = "\u20B9";
const compact = (n) => (n >= 100000 ? (n / 100000).toFixed(1).replace(".0", "") + "L" : n >= 1000 ? (n / 1000).toFixed(1).replace(".0", "") + "k" : String(n));

export function PairBars({ data }) {
  const W = 360, H = 190, pl = 34, pb = 26, pt = 12;
  const max = Math.max(1, ...data.flatMap((d) => [d.collected, d.pending]));
  const gw = (W - pl - 8) / Math.max(1, data.length);
  const bw = Math.min(16, gw / 3);
  const y = (v) => pt + (H - pt - pb) * (1 - v / max);
  return (
    <svg viewBox={"0 0 " + W + " " + H} className="w-full h-auto" role="img" aria-label="Collected versus pending by month">
      <style>{`@keyframes rcGrow{from{transform:scaleY(0)}to{transform:scaleY(1)}}.rc-bar{transform-box:fill-box;transform-origin:bottom;animation:rcGrow .8s cubic-bezier(.2,.8,.2,1) both}`}</style>
      {[0, 0.5, 1].map((t) => (
        <g key={t}>
          <line x1={pl} x2={W - 4} y1={y(max * t)} y2={y(max * t)} stroke="#0F1F1C" strokeOpacity="0.1" strokeDasharray="3 4" />
          <text x={pl - 5} y={y(max * t) + 3} textAnchor="end" fontSize="9" fill="#0F1F1C" opacity="0.5">{compact(Math.round(max * t))}</text>
        </g>
      ))}
      {data.map((d, i) => {
        const cx = pl + gw * i + gw / 2;
        return (
          <g key={d.key || d.label}>
            <rect className="rc-bar" style={{ animationDelay: i * 70 + "ms" }} x={cx - bw - 1} y={y(d.collected)} width={bw} height={Math.max(0, H - pb - y(d.collected))} rx="3" fill="#7DF9C1" stroke="#0F1F1C" strokeWidth="1.5"><title>{"Collected " + RS + d.collected.toLocaleString("en-IN")}</title></rect>
            <rect className="rc-bar" style={{ animationDelay: i * 70 + 40 + "ms" }} x={cx + 1} y={y(d.pending)} width={bw} height={Math.max(0, H - pb - y(d.pending))} rx="3" fill="#FF6A3D" stroke="#0F1F1C" strokeWidth="1.5"><title>{"Pending " + RS + d.pending.toLocaleString("en-IN")}</title></rect>
            <text x={cx} y={H - 8} textAnchor="middle" fontSize="9.5" fill="#0F1F1C" opacity="0.7" fontWeight="700">{d.label}</text>
          </g>
        );
      })}
    </svg>
  );
}

export function Donut({ parts, size = 150, centerLabel = "bills" }) {
  const total = parts.reduce((s, p) => s + p.value, 0);
  const R = 42, C = 2 * Math.PI * R;
  const [go, setGo] = useState(false);
  useEffect(() => { const t = setTimeout(() => setGo(true), 60); return () => clearTimeout(t); }, []);
  let off = 0;
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} role="img" aria-label="Bills by status">
      <circle cx="60" cy="60" r={R} fill="none" stroke="#e8ece6" strokeWidth="16" />
      {total > 0 && parts.map((p) => {
        const len = (p.value / total) * C;
        const el = (
          <circle key={p.label} cx="60" cy="60" r={R} fill="none" stroke={p.color} strokeWidth="16"
            strokeDasharray={go ? len + " " + (C - len) : "0 " + C} strokeDashoffset={-off} transform="rotate(-90 60 60)" style={{ transition: "stroke-dasharray .9s ease" }}>
            <title>{p.label + ": " + p.value}</title>
          </circle>
        );
        off += len;
        return el;
      })}
      <text x="60" y="58" textAnchor="middle" fontSize="20" fontWeight="800" fill="#0F1F1C">{total}</text>
      <text x="60" y="72" textAnchor="middle" fontSize="8" fill="#0F1F1C" opacity="0.55">{centerLabel}</text>
    </svg>
  );
}
