import { memo, useEffect, useRef, useState } from "react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";
const W = 577, H = 640, KX = 18.6, K = 20;
const px = (lon) => (lon - 67) * KX;
const py = (lat) => (38 - lat) * K;

const OUT = [
  [68.18,23.72],[68.8,24.3],[70.0,24.2],[70.9,24.7],[70.1,25.7],[69.5,26.7],[70.0,27.8],[71.0,28.1],[72.3,28.9],[73.1,29.4],[73.9,29.8],
  [74.5,30.3],[74.6,31.0],[74.5,31.7],[75.0,32.2],[75.3,32.6],[74.6,32.8],[74.0,33.3],[73.4,33.6],[73.6,34.6],[72.9,35.3],[72.6,36.0],
  [73.0,36.6],[74.1,37.05],[75.0,37.0],[75.9,36.7],[76.6,35.9],[77.4,35.5],[78.1,35.6],[78.8,35.55],[79.8,35.6],[80.3,35.4],[80.3,34.4],
  [79.9,33.2],[79.4,32.5],[78.9,32.35],[78.7,31.9],[78.9,31.3],[79.1,30.9],[80.0,30.6],[80.2,30.2],[80.5,29.7],[80.2,29.2],[80.1,28.8],
  [81.0,28.4],[81.5,28.2],[82.0,27.9],[83.0,27.5],[84.0,27.3],[85.0,26.9],[86.0,26.6],[87.0,26.4],[88.1,26.45],[88.1,27.1],[88.2,27.9],
  [88.7,28.1],[88.95,27.3],[88.8,26.9],[89.5,26.7],[90.5,26.8],[91.5,26.9],[92.0,27.5],[91.8,27.9],[92.8,27.9],[93.7,28.5],[94.7,29.3],
  [95.3,29.2],[96.1,29.4],[97.3,28.2],[97.1,27.7],[96.2,27.3],[95.3,26.9],[95.2,26.0],[94.6,25.0],[94.5,24.4],[94.2,23.9],[93.4,23.0],
  [93.2,22.2],[92.9,21.95],[92.4,22.9],[92.3,23.7],[91.9,24.1],[91.4,23.1],[91.2,23.7],[91.3,24.3],[92.0,24.4],[92.3,24.9],[91.8,25.2],
  [91.0,25.15],[90.2,25.2],[89.85,25.3],[89.9,26.0],[89.1,26.4],[88.4,26.2],[88.5,26.0],[88.1,25.6],[88.5,24.9],[88.1,24.5],[88.7,24.2],
  [88.9,23.5],[88.6,23.1],[89.0,22.5],[88.9,21.9],[88.2,21.6],[87.2,21.5],[86.8,21.0],[86.5,20.2],[85.9,19.8],[85.0,19.2],[84.2,18.4],
  [83.3,17.7],[82.4,16.9],[81.8,16.4],[81.2,16.0],[80.5,15.8],[80.2,15.0],[80.1,14.0],[80.3,13.2],[79.9,12.0],[79.8,11.3],[79.9,10.3],
  [79.3,10.2],[78.9,9.3],[79.3,9.1],[78.3,8.9],[77.5,8.08],[76.9,8.4],[76.4,9.4],[76.2,10.1],[75.9,11.0],[75.4,11.9],[74.8,12.9],[74.5,14.0],
  [74.1,14.8],[73.7,15.5],[73.4,16.4],[73.2,17.5],[72.9,18.7],[72.8,19.6],[72.7,20.5],[72.8,20.9],[72.6,21.7],[72.6,22.3],[72.2,22.25],
  [72.15,21.75],[72.0,21.2],[71.0,20.7],[70.4,20.9],[70.0,21.0],[69.6,21.6],[69.0,22.3],[68.97,22.46],[69.35,22.83],[68.5,23.2],
];

const inside = (lon, lat) => {
  let c = false;
  for (let i = 0, j = OUT.length - 1; i < OUT.length; j = i++) {
    const xi = OUT[i][0], yi = OUT[i][1], xj = OUT[j][0], yj = OUT[j][1];
    if (yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
};

const DOTS = (() => {
  const out = [];
  for (let la = 6.5; la <= 37.6; la += 0.62) {
    for (let lo = 67.5; lo <= 97.8; lo += 0.62) {
      if (inside(lo, la)) out.push([+px(lo).toFixed(1), +py(la).toFixed(1)]);
    }
  }
  return out;
})();
const OUTLINE_PTS = OUT.map((p) => px(p[0]).toFixed(1) + "," + py(p[1]).toFixed(1)).join(" ");

// [lat, lon]
const CITY = {
  delhi: [28.61, 77.21], noida: [28.57, 77.32], gurgaon: [28.46, 77.03], mumbai: [19.08, 72.88], pune: [18.52, 73.86], nagpur: [21.15, 79.09],
  nashik: [20.0, 73.79], indore: [22.72, 75.86], bhopal: [23.26, 77.41], ujjain: [23.18, 75.78], gwalior: [26.22, 78.18], jabalpur: [23.18, 79.95],
  jaipur: [26.91, 75.79], kota: [25.18, 75.83], udaipur: [24.59, 73.71], jodhpur: [26.24, 73.02], ahmedabad: [23.02, 72.57], surat: [21.17, 72.83],
  vadodara: [22.31, 73.18], rajkot: [22.3, 70.8], lucknow: [26.85, 80.95], kanpur: [26.45, 80.33], varanasi: [25.32, 82.97], prayagraj: [25.43, 81.85],
  patna: [25.59, 85.14], ranchi: [23.34, 85.31], kolkata: [22.57, 88.36], bhubaneswar: [20.3, 85.82], raipur: [21.25, 81.63], hyderabad: [17.38, 78.48],
  bangalore: [12.97, 77.59], chennai: [13.08, 80.27], kochi: [9.93, 76.27], coimbatore: [11.02, 76.96], visakhapatnam: [17.69, 83.22],
  vijayawada: [16.51, 80.65], thiruvananthapuram: [8.52, 76.94], goa: [15.5, 73.83], chandigarh: [30.73, 76.78], amritsar: [31.63, 74.87],
  ludhiana: [30.9, 75.86], dehradun: [30.32, 78.03], haridwar: [29.95, 78.16], shimla: [31.1, 77.17], srinagar: [34.08, 74.8], jammu: [32.73, 74.87],
  guwahati: [26.14, 91.74], sehore: [23.2, 77.08], dewas: [22.97, 76.05], ratlam: [23.33, 75.04],
};
const ALIAS = { bengaluru: "bangalore", bombay: "mumbai", calcutta: "kolkata", madras: "chennai", gurugram: "gurgaon", trivandrum: "thiruvananthapuram", vizag: "visakhapatnam", allahabad: "prayagraj", banaras: "varanasi", newdelhi: "delhi" };
const MAJOR = [["Delhi", 28.61, 77.21], ["Mumbai", 19.08, 72.88], ["Kolkata", 22.57, 88.36], ["Chennai", 13.08, 80.27], ["Bengaluru", 12.97, 77.59], ["Hyderabad", 17.38, 78.48]];

const Base = memo(function Base() {
  return (
    <svg viewBox={"0 0 " + W + " " + H} aria-hidden="true">
      <defs>
        <clipPath id="hmSweep">
          <rect x="-170" y="0" width="150" height={H}>
            <animate attributeName="x" from="-170" to="640" dur="7s" repeatCount="indefinite" />
          </rect>
        </clipPath>
      </defs>
      {[70, 75, 80, 85, 90, 95].map((lo) => <line key={"v" + lo} x1={px(lo)} y1="0" x2={px(lo)} y2={H} stroke="rgba(255,255,255,.05)" />)}
      {[10, 15, 20, 25, 30, 35].map((la) => <line key={"h" + la} x1="0" y1={py(la)} x2={W} y2={py(la)} stroke="rgba(255,255,255,.05)" />)}
      <g>{DOTS.map((d, i) => <circle key={i} cx={d[0]} cy={d[1]} r="1.7" fill="rgba(125,249,193,.3)" />)}</g>
      <g clipPath="url(#hmSweep)">{DOTS.map((d, i) => <circle key={i} cx={d[0]} cy={d[1]} r="2.4" fill="#7DF9C1" />)}</g>
      <polygon points={OUTLINE_PTS} fill="none" stroke="#FFC93C" strokeOpacity=".4" strokeWidth="1.2" strokeDasharray="4 6" className="hm-march" />
      {MAJOR.map((m) => (
        <g key={m[0]}>
          <circle cx={px(m[2])} cy={py(m[1])} r="2.2" fill="rgba(255,255,255,.55)" />
          <text x={px(m[2]) + 6} y={py(m[1]) + 3} fontSize="9" fontWeight="700" fill="rgba(255,255,255,.45)">{m[0]}</text>
        </g>
      ))}
    </svg>
  );
});

function Num({ to }) {
  const ref = useRef(null);
  const [v, setV] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const tick = (t) => {
        const p = Math.min(1, (t - t0) / 1200);
        setV(Math.round(to * (1 - Math.pow(1 - p, 3))));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, { threshold: 0.3 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [to]);
  return <span ref={ref}>{v.toLocaleString("en-IN")}</span>;
}

const HostelMap = () => {
  const [list, setList] = useState([]);
  const [act, setAct] = useState(null);
  const [hover, setHover] = useState(false);

  useEffect(() => {
    let alive = true;
    fetch(API + "/api/hostels")
      .then((r) => (r.ok ? r.json() : []))
      .then((l) => { if (alive && Array.isArray(l)) setList(l); })
      .catch(() => {});
    return () => { alive = false; };
  }, []);

  const seen = {};
  const pins = list.map((h, i) => {
    const key = String(h.city || "").split(",")[0].toLowerCase().replace(/[^a-z]/g, "");
    const c = CITY[ALIAS[key] || key];
    let lat, lon, approx = false;
    if (c) {
      const n = seen[key] || 0;
      seen[key] = n + 1;
      lat = c[0] + n * 0.35;
      lon = c[1] + n * 0.35;
    } else {
      const a = i * 2.4;
      lat = 23.4 + Math.sin(a) * (1.4 + i * 0.25);
      lon = 78.0 + Math.cos(a) * (1.8 + i * 0.3);
      approx = true;
    }
    return { h, i, x: px(lon), y: py(lat), approx, name: h.name || "Hostel", free: Number(h.freeBeds || 0), rooms: Number(h.totalRooms || 0) };
  });

  const sorted = pins.slice().sort((a, b) => a.x - b.x);
  const arcs = [];
  for (let i = 0; i < sorted.length - 1 && i < 8; i++) {
    const a = sorted[i], b = sorted[i + 1];
    const mx = (a.x + b.x) / 2;
    const my = Math.min(a.y, b.y) - Math.hypot(a.x - b.x, a.y - b.y) * 0.35;
    arcs.push("M" + a.x.toFixed(1) + " " + a.y.toFixed(1) + " Q" + mx.toFixed(1) + " " + my.toFixed(1) + " " + b.x.toFixed(1) + " " + b.y.toFixed(1));
  }

  useEffect(() => {
    if (pins.length === 0) return undefined;
    if (pins.length === 1) { setAct(0); return undefined; }
    if (hover) return undefined;
    const t = setInterval(() => setAct((a) => (a === null ? 0 : (a + 1) % pins.length)), 2800);
    return () => clearInterval(t);
  }, [pins.length, hover]);

  const totalRooms = list.reduce((s, h) => s + Number(h.totalRooms || 0), 0);
  const freeBeds = list.reduce((s, h) => s + Number(h.freeBeds || 0), 0);

  return (
    <section id="map" className="hm-sec">
      <div className="hm-wrap">
        <div className="hm-top">
          <div>
            <span className="lp-eyebrow">Find your hostel</span>
            <h2 className="lp-h lp-title">HostelCloud, across the map.</h2>
          </div>
          <div className="hm-stats">
            <div className="hm-stat"><b><Num to={list.length} /></b><span>Hostels</span></div>
            <div className="hm-stat"><b><Num to={totalRooms} /></b><span>Rooms</span></div>
            <div className="hm-stat"><b><Num to={freeBeds} /></b><span>Beds free now</span></div>
          </div>
        </div>

        <div className="hm-grid">
          <div className="hm-card" onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
            <div className="hm-map">
              <Base />
              <svg viewBox={"0 0 " + W + " " + H} className="hm-arcs" aria-hidden="true">
                {arcs.map((d, i) => (
                  <g key={i}>
                    <path d={d} fill="none" stroke="#FFC93C" strokeOpacity=".55" strokeWidth="1.6" strokeDasharray="5 6" className="hm-march" />
                    <circle r="3.2" fill="#FFC93C"><animateMotion dur={5 + (i % 3) + "s"} repeatCount="indefinite" path={d} /></circle>
                  </g>
                ))}
              </svg>
              {pins.map((p, idx) => {
                const xp = p.x / W;
                return (
                  <button
                    key={idx}
                    type="button"
                    className={"hm-pin" + (act === idx ? " on" : "")}
                    style={{ left: xp * 100 + "%", top: (p.y / H) * 100 + "%" }}
                    onMouseEnter={() => setAct(idx)}
                    onFocus={() => setAct(idx)}
                    onClick={() => setAct(idx)}
                    aria-label={p.name}
                  >
                    <i />
                    {act === idx && (
                      <span className={"hm-tip" + (xp > 0.66 ? " l" : xp < 0.34 ? " r" : "")}>
                        <b>{p.name}</b>
                        <span>{p.approx ? "Location coming soon" : p.h.city}</span>
                        <span>{p.free} bed(s) free</span>
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            <p className="hm-note">Stylised map. Pins show where each hostel on HostelCloud is.</p>
          </div>

          <div className="hm-side">
            {pins.length === 0 ? (
              <div className="hm-empty">Hostels will appear on the map as soon as they are added to HostelCloud.</div>
            ) : (
              pins.map((p, idx) => (
                <a key={idx} href="#hostels" className={"hm-row" + (act === idx ? " on" : "")} onMouseEnter={() => setAct(idx)}>
                  <span className="hm-num">{idx + 1}</span>
                  <div>
                    <b>{p.name}</b>
                    <small>{p.approx ? "Location coming soon" : p.h.city}{p.rooms ? " \u00b7 " + p.rooms + " rooms" : ""}</small>
                  </div>
                  <span className="hm-free">{p.free} free</span>
                </a>
              ))
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default HostelMap;