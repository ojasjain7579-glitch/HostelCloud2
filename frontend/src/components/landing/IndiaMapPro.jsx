import { useState, useEffect, useMemo } from "react";
import { MdLocationOn, MdChevronLeft, MdChevronRight } from "react-icons/md";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";
// Approximate outline of India, [longitude, latitude], clockwise
const OUT = [[74.0, 37.0], [75.4, 36.7], [77.8, 35.5], [78.9, 35.5], [80.2, 35.2], [79.6, 33.4], [78.7, 32.3], [78.9, 31.0], [80.1, 30.1], [81.0, 30.2], [80.1, 28.8], [81.5, 28.3], [82.7, 27.6], [84.0, 27.3], [85.2, 26.8], [86.6, 26.5], [88.1, 26.4], [88.1, 27.2], [88.0, 27.9], [88.9, 28.1], [88.9, 27.3], [89.4, 26.9], [89.8, 26.7], [91.6, 27.0], [91.6, 27.9], [92.7, 28.2], [93.5, 28.7], [94.6, 29.3], [96.1, 29.4], [97.3, 28.3], [96.2, 27.3], [96.0, 26.6], [95.2, 26.0], [94.6, 25.1], [94.2, 24.0], [93.4, 23.0], [93.1, 22.2], [92.4, 22.9], [92.3, 23.7], [91.8, 23.1], [91.5, 24.1], [92.2, 25.0], [91.0, 25.2], [90.1, 25.2], [89.8, 25.3], [89.0, 26.0], [88.5, 25.2], [88.1, 24.5], [88.7, 23.2], [89.0, 22.1], [88.2, 21.6], [87.0, 21.4], [86.7, 20.3], [85.0, 19.5], [84.2, 18.2], [82.3, 16.7], [81.2, 15.9], [80.3, 15.5], [80.2, 13.5], [79.8, 11.8], [79.9, 10.3], [79.3, 9.3], [78.2, 8.9], [77.5, 8.1], [76.5, 9.0], [76.2, 10.2], [75.4, 11.9], [74.9, 12.9], [74.2, 14.5], [73.8, 15.5], [73.2, 17.0], [72.8, 19.0], [72.7, 20.5], [72.6, 21.2], [72.6, 22.3], [72.1, 21.7], [71.0, 20.7], [70.4, 20.9], [69.1, 22.2], [70.0, 22.8], [69.4, 23.1], [68.2, 23.6], [68.5, 24.3], [70.0, 24.2], [70.8, 24.7], [71.1, 25.8], [70.0, 26.7], [70.2, 27.9], [71.9, 27.9], [72.8, 29.0], [74.0, 30.0], [74.6, 31.0], [74.6, 31.9], [74.9, 32.5], [74.3, 33.5], [74.0, 34.5]];
const LANKA = [[79.7, 9.8], [80.2, 9.8], [81.2, 8.6], [81.9, 7.2], [81.6, 6.1], [80.6, 5.95], [80.0, 6.5], [79.8, 8.0]];
const CITIES = [["Delhi", 28.61, 77.21], ["Mumbai", 19.08, 72.88], ["Kolkata", 22.57, 88.36], ["Chennai", 13.08, 80.27], ["Bengaluru", 12.97, 77.59], ["Hyderabad", 17.39, 78.49]];
const ISLE = [[[92.75, 13.45], [92.95, 12.2], [92.75, 11.2]], [[93.55, 9.2], [93.8, 7.8], [93.85, 6.95]], [[72.6, 10.6], [72.2, 11.2]], [[73.05, 8.3], [72.7, 9.0]]];
const SEAS = [["ARABIAN SEA", 70.2, 16.5, -62], ["BAY OF BENGAL", 86.4, 13.2, 0], ["INDIAN OCEAN", 79.2, 7.4, 0], ["PAKISTAN", 69.6, 29.4, 0], ["CHINA", 86.0, 34.4, 0], ["MYANMAR", 96.0, 22.6, -70]];

const LON0 = 68, LAT1 = 37.3, K = Math.cos((22 * Math.PI) / 180), W = 520, SX = W / (29.6 * K), H = Math.round((LAT1 - 6.5) * SX), PAD = 34, VW = W + PAD * 2, VH = H + PAD * 2;
const px = (lon) => (lon - LON0) * K * SX;
const py = (lat) => (LAT1 - lat) * SX;
const inside = (x, y, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { if (poly[i][1] > y !== poly[j][1] > y && x < ((poly[j][0] - poly[i][0]) * (y - poly[i][1])) / (poly[j][1] - poly[i][1]) + poly[i][0]) c = !c; } return c; };
const path = (poly) => "M" + poly.map((p) => px(p[0]).toFixed(1) + " " + py(p[1]).toFixed(1)).join(" L") + " Z";
const inr = (n) => "\u20B9" + Number(n || 0).toLocaleString("en-IN");
const TYPE = { boys: "Boys hostel", girls: "Girls hostel", coed: "Co-ed hostel" };
const col = (h) => (h.freeBeds === 0 ? "#FB7185" : h.freeBeds < 6 ? "#FBBF24" : "#34D399");

const CSS = `
.im{font-family:'Manrope','Segoe UI',system-ui,sans-serif;color:#fff}
.im-g{display:grid;grid-template-columns:minmax(0,1.55fr) minmax(0,1fr);gap:20px;align-items:start}
@media (max-width:980px){.im-g{grid-template-columns:minmax(0,1fr)}}
.im-card{position:relative;overflow:hidden;border-radius:28px;padding-bottom:6px;background:linear-gradient(180deg,#0E2A21,#08140F);border:1px solid rgba(125,249,193,.18);box-shadow:0 40px 70px -40px rgba(0,0,0,.85)}
.im-tp{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;padding:18px 22px 0}
.im-tp b{font:800 16px 'Sora',sans-serif;letter-spacing:-.02em}
.im-tp small{display:block;font-size:12px;color:rgba(255,255,255,.6);font-weight:600;margin-top:2px}
.im-lg{display:flex;gap:14px;font-size:12px;font-weight:700;color:rgba(255,255,255,.72)}
.im-lg i{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:5px}
.im-stage{margin:14px 18px 0;border-radius:20px;overflow:hidden;background:radial-gradient(520px 380px at 50% 28%,#12382C,#07130E 78%);border:1px solid rgba(245,196,81,.3);box-shadow:inset 0 0 70px rgba(0,0,0,.5)}
.im-stage svg{display:block;width:100%;height:auto;max-height:640px;margin:0 auto}
.im-row{animation:im-w 6s ease-in-out infinite;animation-delay:var(--d)}
@keyframes im-w{0%,100%{opacity:.55}50%{opacity:1}}
.im-ol{fill:rgba(52,211,153,.06);stroke:#F5C451;stroke-width:1.6;stroke-linejoin:round;filter:drop-shadow(0 0 6px rgba(245,196,81,.4))}
.im-sl{fill:none;stroke:rgba(255,255,255,.22);stroke-width:1;stroke-dasharray:3 4}
.im-gr{stroke:rgba(255,255,255,.07);stroke-width:1}
.im-gl{font:700 8.5px 'Manrope',sans-serif;fill:rgba(255,255,255,.4)}
.im-sea{font:700 8.5px 'Manrope',sans-serif;fill:rgba(255,255,255,.17);letter-spacing:.3em}
.im-cn{font:700 9.5px 'Manrope',sans-serif;fill:rgba(255,255,255,.6)}
.im-pin{cursor:pointer;animation:im-drop .8s cubic-bezier(.2,1.5,.4,1) backwards;animation-delay:var(--d)}
@keyframes im-drop{from{opacity:0;transform:translateY(-40px)}to{opacity:1;transform:none}}
.im-ring{transform-box:fill-box;transform-origin:center;animation:im-p 2.8s ease-out infinite}
@keyframes im-p{0%{transform:scale(.4);opacity:.8}100%{transform:scale(2.6);opacity:0}}
.im-sc{transform-box:fill-box;transform-origin:center;animation:im-p 1.6s ease-out infinite}
.im-lab{font:800 11px 'Manrope',sans-serif;fill:#0F1F1C}
.im-dock{position:relative;overflow:hidden;display:grid;grid-template-columns:78px minmax(0,1fr) auto auto;gap:14px;align-items:center;margin:14px 18px 0;padding:12px 14px;border-radius:18px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.14);animation:im-d .4s both}
@keyframes im-d{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
@media (max-width:760px){.im-dock{grid-template-columns:64px minmax(0,1fr)}.im-dm,.im-dn{grid-column:1/-1}}
.im-di{width:78px;height:64px;border-radius:14px;background:linear-gradient(135deg,#1FCB8D,#0F3D2E) center/cover;display:flex;align-items:center;justify-content:center;font:800 26px 'Sora',sans-serif;color:#fff}
@media (max-width:760px){.im-di{width:64px;height:54px}}
.im-dt{display:inline-block;font:800 10.5px 'Manrope',sans-serif;letter-spacing:.1em;text-transform:uppercase;background:rgba(245,196,81,.2);color:#FDE9A9;padding:3px 10px;border-radius:99px}
.im-db b{display:block;font:800 17px 'Sora',sans-serif;letter-spacing:-.02em;margin-top:4px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.im-db small{display:flex;gap:4px;align-items:center;font-size:12.5px;color:rgba(255,255,255,.7);margin-top:1px}
.im-dm{display:flex;gap:18px}
.im-dm div b{display:block;font:800 19px 'Sora',sans-serif;letter-spacing:-.03em}
.im-dm div span{font-size:11.5px;color:rgba(255,255,255,.65);font-weight:700}
.im-dn{display:flex;gap:6px}
.im-dn button{width:38px;height:38px;border-radius:12px;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.08);color:#fff;font-size:22px;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:background .15s}
.im-dn button:hover{background:rgba(255,255,255,.2)}
.im-pr{position:absolute;left:0;bottom:0;height:3px;width:100%;background:#F5C451;transform-origin:left;animation:im-pg 4.2s linear both}
.im-card.paused .im-pr{animation-play-state:paused}
@keyframes im-pg{from{transform:scaleX(0)}to{transform:scaleX(1)}}
.im-st{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));border-top:1px solid rgba(255,255,255,.1);margin-top:16px}
.im-st div{padding:14px 20px;border-left:1px solid rgba(255,255,255,.1)}
.im-st div:first-child{border-left:0}
.im-st b{display:block;font:800 24px 'Sora',sans-serif;letter-spacing:-.03em}
.im-st span{font-size:12.5px;color:rgba(255,255,255,.65);font-weight:600}
.im-ls{display:grid;gap:10px;max-height:760px;overflow:auto;padding:2px}
.im-it{display:flex;gap:12px;align-items:center;text-align:left;width:100%;background:#fff;color:#14201C;border:2px solid transparent;border-radius:18px;padding:12px 14px;cursor:pointer;font-family:inherit;box-shadow:0 14px 24px -20px rgba(20,32,28,.6);transition:transform .18s,border-color .2s;animation:im-l .5s backwards;animation-delay:calc(var(--i,0)*60ms)}
@keyframes im-l{from{opacity:0;transform:translateX(18px)}to{opacity:1;transform:none}}
.im-it:hover{transform:translateX(-4px)}
.im-it.on{border-color:#0F3D2E;box-shadow:0 18px 28px -18px rgba(15,61,46,.7)}
.im-n{width:34px;height:34px;border-radius:11px;background:#0F3D2E;color:#7DF9C1;display:flex;align-items:center;justify-content:center;font:800 14px 'Sora',sans-serif;flex:none}
.im-it b{display:block;font:800 14.5px 'Sora',sans-serif;letter-spacing:-.02em}
.im-it small{color:#5B6E65;font-size:12.5px;display:block;margin-top:1px}
.im-bd{margin-left:auto;flex:none;font:800 11.5px 'Manrope',sans-serif;padding:4px 10px;border-radius:99px;white-space:nowrap}
.im-em{padding:30px 18px;text-align:center;color:#5B6E65;background:#fff;border-radius:18px}
@media (prefers-reduced-motion:reduce){.im-row,.im-pin,.im-ring,.im-sc,.im-it,.im-pr,.im-dock{animation:none}}
`;

export default function IndiaMapPro() {
  const [d, setD] = useState(null);
  const [act, setAct] = useState(0);
  const [pause, setPause] = useState(false);

  useEffect(() => { fetch(API + "/api/showcase/map").then((r) => r.json()).then(setD).catch(() => setD({ hostels: [], totals: { hostels: 0, cities: 0, freeBeds: 0 } })); }, []);

  const land = useMemo(() => {
    const o = [];
    let ri = 0;
    for (let lat = 36.6; lat > 7.4; lat -= 0.46) {
      const dots = [];
      for (let lon = 68.6; lon < 97.4; lon += 0.46) if (inside(lon, lat, OUT)) dots.push([px(lon), py(lat)]);
      if (dots.length) o.push({ dots, d: (ri++ * 0.07).toFixed(2) + "s" });
    }
    return o;
  }, []);
  const isles = useMemo(() => {
    const o = [];
    ISLE.forEach((ch) => { for (let s = 0; s < ch.length - 1; s++) { const a = ch[s], b = ch[s + 1], n = 6; for (let i = 0; i <= n; i++) o.push([px(a[0] + ((b[0] - a[0]) * i) / n), py(a[1] + ((b[1] - a[1]) * i) / n)]); } });
    return o;
  }, []);
  const outline = useMemo(() => path(OUT), []);
  const lanka = useMemo(() => path(LANKA), []);

  const hs = (d && d.hostels) || [];
  const pins = hs.filter((h) => h.lat != null);
  useEffect(() => {
    if (pause || pins.length < 2) return undefined;
    const t = setInterval(() => setAct((v) => (v + 1) % pins.length), 4200);
    return () => clearInterval(t);
  }, [pause, pins.length, act]);

  const cur = pins[Math.min(act, Math.max(0, pins.length - 1))];
  const sel = (h) => { const i = pins.findIndex((p) => p._id === h._id); if (i >= 0) setAct(i); };
  const go = (n) => setAct((v) => (v + n + pins.length) % pins.length);

  return (
    <div className="im">
      <style>{CSS}</style>
      <div className="im-g">
        <div className={"im-card" + (pause ? " paused" : "")} onMouseEnter={() => setPause(true)} onMouseLeave={() => setPause(false)}>
          <div className="im-tp">
            <div><b>Verified hostels across India</b><small>Hover a pin or use the arrows to explore</small></div>
            <div className="im-lg"><span><i style={{ background: "#34D399" }} />Beds free</span><span><i style={{ background: "#FBBF24" }} />Few left</span><span><i style={{ background: "#FB7185" }} />Full</span></div>
          </div>

          <div className="im-stage">
            <svg viewBox={"0 0 " + VW + " " + VH} role="img" aria-label="Map of India with hostel locations">
              <rect x="7" y="7" width={VW - 14} height={VH - 14} rx="14" fill="none" stroke="rgba(245,196,81,.55)" strokeWidth="1.2" />
              <rect x="13" y="13" width={VW - 26} height={VH - 26} rx="10" fill="none" stroke="rgba(255,255,255,.1)" />
              <g transform={"translate(" + PAD + " " + PAD + ")"}>
                {[10, 15, 20, 25, 30, 35].map((l) => (<g key={"a" + l}><line className="im-gr" x1="0" x2={W} y1={py(l)} y2={py(l)} /><text className="im-gl" x="-8" y={py(l) + 3} textAnchor="end">{l + "\u00B0N"}</text></g>))}
                {[70, 75, 80, 85, 90, 95].map((l) => (<g key={"o" + l}><line className="im-gr" x1={px(l)} x2={px(l)} y1="0" y2={H} /><text className="im-gl" x={px(l)} y={H + 16} textAnchor="middle">{l + "\u00B0E"}</text></g>))}
                {SEAS.map((s) => (<text key={s[0]} className="im-sea" x={px(s[1])} y={py(s[2])} transform={s[3] ? "rotate(" + s[3] + " " + px(s[1]) + " " + py(s[2]) + ")" : undefined}>{s[0]}</text>))}
                <path className="im-sl" d={lanka} />
                {land.map((r, i) => <g key={i} className="im-row" style={{ "--d": r.d }}>{r.dots.map((p, k) => <circle key={k} cx={p[0].toFixed(1)} cy={p[1].toFixed(1)} r="1.7" fill="#3E8F74" />)}</g>)}
                {isles.map((p, i) => <circle key={"i" + i} cx={p[0].toFixed(1)} cy={p[1].toFixed(1)} r="1.9" fill="#4FA98B" />)}
                <path className="im-ol" d={outline} />
                {CITIES.map((c) => (<g key={c[0]}><circle cx={px(c[2])} cy={py(c[1])} r="2.2" fill="rgba(255,255,255,.65)" /><text className="im-cn" x={px(c[2]) + 6} y={py(c[1]) + 3}>{c[0]}</text></g>))}
                {pins.map((h, i) => ({ h, i })).sort((a, b) => (cur && a.h._id === cur._id ? 1 : 0) - (cur && b.h._id === cur._id ? 1 : 0)).map(({ h, i }) => {
                  const x = px(h.lng), y = py(h.lat), on = cur && cur._id === h._id, c = col(h);
                  return (
                    <g key={h._id} transform={"translate(" + x.toFixed(1) + " " + y.toFixed(1) + ")"} onMouseEnter={() => setAct(i)} onClick={() => setAct(i)}>
                      <circle className="im-ring" r="9" fill={c} opacity=".5" style={{ animationDelay: i * 0.35 + "s" }} />
                      {on && <circle className="im-sc" r="12" fill="none" stroke={c} strokeWidth="2" />}
                      <g className="im-pin" style={{ "--d": 0.4 + i * 0.12 + "s" }}>
                        <path d="M0 0 C-6 -9 -10 -14 -10 -20 a10 10 0 1 1 20 0 c0 6 -4 11 -10 20 z" fill={c} stroke="#08140F" strokeWidth="1.6" transform={on ? "scale(1.25)" : ""} />
                        <circle cy={on ? -25 : -20} r={on ? 4.4 : 3.6} fill="#fff" />
                      </g>
                    </g>
                  );
                })}
                {cur && (() => {
                  const x = px(cur.lng), y = py(cur.lat), w = Math.min(190, cur.name.length * 6.6 + 24), left = x > W * 0.6, below = y < 52;
                  const tx = left ? x - 18 - w : x + 18, ty = below ? y + 6 : y - 44;
                  return (<g style={{ pointerEvents: "none" }}><rect x={tx} y={ty} width={w} height="22" rx="11" fill="#fff" stroke="#0F3D2E" strokeWidth="1.2" /><text className="im-lab" x={tx + w / 2} y={ty + 15} textAnchor="middle">{cur.name.length > 26 ? cur.name.slice(0, 25) + "..." : cur.name}</text></g>);
                })()}
                <g transform={"translate(" + (W - 20) + " 34)"}><circle r="17" fill="rgba(255,255,255,.05)" stroke="rgba(245,196,81,.5)" /><path d="M0 -13 L5 3 L0 0 L-5 3 Z" fill="#F5C451" /><text className="im-gl" y="14" textAnchor="middle" style={{ fill: "rgba(255,255,255,.7)" }}>N</text></g>
                <g transform={"translate(2 " + (H - 22) + ")"}><line x1="0" y1="0" x2="84" y2="0" stroke="rgba(255,255,255,.7)" strokeWidth="1.5" /><line x1="0" y1="-4" x2="0" y2="4" stroke="rgba(255,255,255,.7)" /><line x1="84" y1="-4" x2="84" y2="4" stroke="rgba(255,255,255,.7)" /><text className="im-gl" x="42" y="-7" textAnchor="middle" style={{ fill: "rgba(255,255,255,.7)" }}>500 km</text></g>
              </g>
            </svg>
          </div>

          {cur && (
            <div className="im-dock" key={cur._id}>
              <div className="im-di" style={cur.cover ? { backgroundImage: "url(" + API + "/" + cur.cover + ")" } : undefined}>{cur.cover ? "" : cur.name.charAt(0)}</div>
              <div className="im-db"><span className="im-dt">{TYPE[cur.type] || "Hostel"}</span><b>{cur.name}</b><small><MdLocationOn /> {[cur.locality, cur.city, cur.state].filter(Boolean).join(", ")}</small></div>
              <div className="im-dm"><div><b style={{ color: col(cur) }}>{cur.freeBeds}</b><span>beds free</span></div><div><b>{cur.minRent ? inr(cur.minRent) : "-"}</b><span>rent from</span></div></div>
              <div className="im-dn"><button type="button" onClick={() => go(-1)} aria-label="Previous hostel"><MdChevronLeft /></button><button type="button" onClick={() => go(1)} aria-label="Next hostel"><MdChevronRight /></button></div>
              <i className="im-pr" />
            </div>
          )}

          <div className="im-st">
            <div><b>{d ? d.totals.hostels : "-"}</b><span>Verified hostels</span></div>
            <div><b>{d ? d.totals.cities : "-"}</b><span>Cities</span></div>
            <div><b>{d ? d.totals.freeBeds : "-"}</b><span>Beds free now</span></div>
          </div>
        </div>

        <div className="im-ls">
          {!d && <div className="im-em">Loading hostels...</div>}
          {d && hs.length === 0 && <div className="im-em">Hostels will appear here as soon as they are verified.</div>}
          {hs.map((h, i) => {
            const on = cur && cur._id === h._id;
            return (
              <button type="button" key={h._id} className={"im-it" + (on ? " on" : "")} style={{ "--i": i }} onClick={() => sel(h)} onMouseEnter={() => { sel(h); setPause(true); }} onMouseLeave={() => setPause(false)}>
                <span className="im-n">{i + 1}</span>
                <span style={{ minWidth: 0 }}><b>{h.name}</b><small><MdLocationOn style={{ verticalAlign: "-2px" }} /> {[h.locality, h.city].filter(Boolean).join(", ") || "Location soon"}</small></span>
                <span className="im-bd" style={{ background: col(h) + "33", color: "#14201C" }}>{h.freeBeds ? h.freeBeds + " free" : "Full"}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
