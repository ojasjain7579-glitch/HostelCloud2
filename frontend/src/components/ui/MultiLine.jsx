import React, { useState } from "react";

const COLORS = ["#6366f1", "#10b981", "#f59e0b", "#ef4444", "#06b6d4", "#a855f7"];

export default function MultiLine({
  labels = [],
  series = [],
  height = 280,
  fmt = (v) => String(v),
}) {
  const [hover, setHover] = useState(null);
  const W = 700;
  const H = height;
  const padL = 44;
  const padR = 16;
  const padT = 14;
  const padB = 28;

  const all = series.flatMap((s) => s.values || []).filter((v) => Number.isFinite(v));
  const max = Math.max(1, ...all);
  const len = Math.max(labels.length, ...series.map((s) => (s.values || []).length), 1);

  const x = (i) => padL + (i * (W - padL - padR)) / Math.max(1, len - 1);
  const y = (v) => H - padB - (v / max) * (H - padT - padB);
  const color = (i) => COLORS[i % COLORS.length];

  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => t * max);
  const step = Math.ceil(len / 8);

  return (
    <div style={{ width: "100%" }}>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height={H} onMouseLeave={() => setHover(null)}>
        {ticks.map((t, i) => (
          <g key={i}>
            <line x1={padL} x2={W - padR} y1={y(t)} y2={y(t)} stroke="currentColor" opacity="0.1" />
            <text x={padL - 6} y={y(t) + 3} fontSize="10" textAnchor="end" fill="currentColor" opacity="0.6">
              {fmt(t)}
            </text>
          </g>
        ))}

        {labels.map((l, i) =>
          i % step === 0 ? (
            <text key={i} x={x(i)} y={H - 8} fontSize="10" textAnchor="middle" fill="currentColor" opacity="0.6">
              {l}
            </text>
          ) : null
        )}

        {series.map((s, si) => (
          <polyline
            key={si}
            fill="none"
            stroke={color(si)}
            strokeWidth="2"
            strokeLinejoin="round"
            strokeLinecap="round"
            points={(s.values || []).map((v, i) => `${x(i)},${y(v || 0)}`).join(" ")}
          />
        ))}

        {labels.map((_, i) => (
          <rect
            key={i}
            x={x(i) - (W - padL - padR) / Math.max(1, len - 1) / 2}
            y={padT}
            width={(W - padL - padR) / Math.max(1, len - 1)}
            height={H - padT - padB}
            fill="transparent"
            onMouseEnter={() => setHover(i)}
          />
        ))}

        {hover !== null && (
          <g>
            <line x1={x(hover)} x2={x(hover)} y1={padT} y2={H - padB} stroke="currentColor" opacity="0.25" />
            {series.map((s, si) => (
              <circle key={si} cx={x(hover)} cy={y((s.values || [])[hover] || 0)} r="3.5" fill={color(si)} />
            ))}
          </g>
        )}
      </svg>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 12, fontSize: 12, marginTop: 6 }}>
        {series.map((s, si) => (
          <span key={si} style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            <i style={{ width: 10, height: 10, borderRadius: 2, background: color(si), display: "inline-block" }} />
            {s.name}
            {hover !== null && <b style={{ marginLeft: 4 }}>{fmt((s.values || [])[hover] ?? 0)}</b>}
          </span>
        ))}
        {hover !== null && labels[hover] !== undefined && (
          <span style={{ opacity: 0.6 }}>({labels[hover]})</span>
        )}
      </div>
    </div>
  );
}
