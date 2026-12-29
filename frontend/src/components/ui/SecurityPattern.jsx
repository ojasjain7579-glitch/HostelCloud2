// A small coloured pattern drawn from the verification code. Every code gives its own pattern,
// so a person can compare the paper with the verify page at a glance.
const hash = (s) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  return h >>> 0;
};

export default function SecurityPattern({ code, size = 104 }) {
  const clean = String(code || "").replace(/[^A-Za-z0-9]/g, "").toUpperCase();
  if (!clean) return <div style={{ width: size, height: size, border: "1.5px dashed #b9c4b3", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", font: "700 10.5px system-ui", color: "#7a8f85", textAlign: "center", padding: 6 }}>Not signed yet</div>;
  let s = hash(clean) || 1;
  const rnd = () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s >>>= 0; s ^= s << 5; s >>>= 0; return s; };
  const hue = hash(clean + "H") % 360;
  const hue2 = (hue + 140) % 360;
  const cells = [];
  for (let r = 0; r < 7; r++) {
    for (let c = 0; c < 4; c++) {
      const v = rnd() % 100;
      if (v < 52) {
        const col = v < 12 ? "hsl(" + hue2 + ",72%,46%)" : "hsl(" + hue + ",70%,28%)";
        cells.push([c, r, col]);
        if (c < 3) cells.push([6 - c, r, col]);
      }
    }
  }
  const u = 8, off = 7;
  return (
    <svg width={size} height={size} viewBox="0 0 70 70" role="img" aria-label={"Security pattern for code " + clean}>
      <rect x="0.75" y="0.75" width="68.5" height="68.5" rx="8" fill="#fff" stroke={"hsl(" + hue + ",70%,28%)"} strokeWidth="1.5" />
      {cells.map((x, i) => <rect key={i} x={off + x[0] * u} y={off + x[1] * u} width={u - 1} height={u - 1} rx="1.8" fill={x[2]} />)}
      <path d="M4 14V4h10M56 4h10v10M66 56v10H56M14 66H4V56" fill="none" stroke={"hsl(" + hue2 + ",72%,46%)"} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
