import { useState } from "react";

const TL = { single: "Single", double: "Double", triple: "Triple", four: "4 sharing" };
const stOf = (r) => ((r.occupied || 0) >= (r.capacity || 1) ? "full" : (r.occupied || 0) > 0 ? "part" : "free");
const inr = (n) => "\u20B9" + Number(n || 0).toLocaleString("en-IN");
const sh = (n) => { const v = Number(n || 0); return v >= 1000 ? "\u20B9" + (v / 1000).toFixed(v % 1000 ? 1 : 0) + "k" : "\u20B9" + v; };

const CSS = `
.rm-bl{position:relative;border-radius:24px;padding:0 16px 14px;background:linear-gradient(180deg,#F9FBF7,#EDF1EA);border:1px solid #D9E1D5;overflow:hidden;font-family:'Manrope','Segoe UI',system-ui,sans-serif;color:#14201C}
.rm-lg{display:flex;gap:16px;flex-wrap:wrap;align-items:center;padding:12px 0 4px;font-size:12.5px;font-weight:700;color:#475569}
.rm-lg i{display:inline-block;width:12px;height:12px;border-radius:4px;margin-right:6px;vertical-align:-1px}
.rm-lg small{margin-left:auto;font-weight:600;color:#64748B}
.rm-roof{margin:0 -16px 4px;padding:9px 22px;background:linear-gradient(135deg,var(--dk,#0F3D2E),var(--dk2,#17604A));color:var(--acl,#7DF9C1);font:800 11px 'Manrope',sans-serif;letter-spacing:.34em;display:flex;justify-content:space-between;border-bottom:4px solid var(--ac,#1FCB8D)}
.rm-fl{display:grid;grid-template-columns:80px minmax(0,1fr);gap:12px;padding-top:14px;animation:rm-rise .6s cubic-bezier(.2,1.1,.4,1) backwards;animation-delay:calc(var(--f,0) * 120ms)}
@media (max-width:560px){.rm-fl{grid-template-columns:minmax(0,1fr)}}
@keyframes rm-rise{from{opacity:0;transform:translateY(30px)}to{opacity:1;transform:none}}
@keyframes rm-pop{from{opacity:0;transform:translateY(18px) scale(.8)}to{opacity:1;transform:none}}
.rm-pl{align-self:end;background:linear-gradient(160deg,var(--dk,#0F3D2E),var(--dk2,#17604A));color:#fff;border-radius:16px;padding:10px 8px;text-align:center;box-shadow:0 12px 18px -12px rgba(15,23,42,.7)}
.rm-pl small{display:block;font:800 9.5px 'Manrope',sans-serif;letter-spacing:.18em;opacity:.75}
.rm-pl b{display:block;font:800 30px 'Sora',sans-serif;line-height:1;margin:2px 0 6px}
.rm-pb{height:5px;border-radius:9px;background:rgba(255,255,255,.2);overflow:hidden}
.rm-pb i{display:block;height:100%;background:var(--acl,#7DF9C1);border-radius:9px}
.rm-pl span{display:block;margin-top:5px;font:700 11px 'Manrope',sans-serif;opacity:.8}
.rm-cor{position:relative;display:flex;flex-wrap:wrap;gap:12px 14px;align-items:flex-end;padding:12px 12px 0;border-bottom:9px solid #BAC5BD;border-radius:12px 12px 0 0;background:repeating-linear-gradient(90deg,rgba(15,31,28,.03) 0 1px,transparent 1px 24px),linear-gradient(180deg,rgba(255,255,255,.5),rgba(255,255,255,0))}
.rm-lift{align-self:flex-end;margin:0 2px 26px 0;width:40px;height:56px;border-radius:8px;background:#CBD5CF;display:flex;align-items:center;justify-content:center;font-size:22px;box-shadow:inset 0 0 0 2px rgba(255,255,255,.5)}
.rm-d{border:0;background:none;padding:0;cursor:pointer;font-family:inherit;animation:rm-pop .55s cubic-bezier(.2,1.5,.4,1) backwards;animation-delay:calc(var(--k,0) * 26ms + var(--f,0) * 100ms);transition:transform .2s}
.rm-d:hover:not(.dis){transform:translateY(-5px)}
.rm-d.free{--d1:#34D399;--d2:#059669;--ib:#E7F9F0}
.rm-d.part{--d1:#FBBF24;--d2:#D97706;--ib:#FFF4D6}
.rm-d.full{--d1:#FB7185;--d2:#BE123C;--ib:#FFE7EA}
.rm-d.dis{opacity:.4;cursor:not-allowed}
.rm-fm{position:relative;display:block;width:86px;height:104px;border-radius:43px 43px 8px 8px;background:#1F2937;perspective:420px;box-shadow:0 14px 18px -12px rgba(15,23,42,.7)}
.rm-d.sel .rm-fm{box-shadow:0 0 0 3px var(--ac,#1FCB8D),0 20px 26px -12px rgba(15,23,42,.6)}
.rm-in{position:absolute;inset:5px;border-radius:38px 38px 4px 4px;background:var(--ib);display:flex;flex-wrap:wrap;gap:3px 5px;align-content:center;justify-content:center;padding:16px 9px 6px;overflow:hidden}
.rm-bd{color:#10B981;display:flex}
.rm-bd.on{color:#1F2937}
.rm-fr{position:absolute;inset:5px;border-radius:38px 38px 4px 4px;background:linear-gradient(160deg,var(--d1),var(--d2));transform-origin:left center;transition:transform .5s cubic-bezier(.2,.8,.2,1);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:7px;color:#fff;box-shadow:inset 0 0 0 2px rgba(255,255,255,.28),inset 0 -16px 22px rgba(0,0,0,.12)}
.rm-fr b{font:800 19px 'Sora',sans-serif;letter-spacing:-.02em;text-shadow:0 1px 2px rgba(0,0,0,.3)}
.rm-d:hover:not(.dis) .rm-fr,.rm-d.sel .rm-fr{transform:rotateY(-68deg)}
.rm-hd{position:absolute;right:11px;top:58%;width:7px;height:7px;border-radius:50%;background:#FFE9A8;box-shadow:0 0 0 2px rgba(0,0,0,.14)}
.rm-dt{display:flex;gap:3px;flex-wrap:wrap;justify-content:center;max-width:56px}
.rm-dt i{width:7px;height:7px;border-radius:50%;border:1.5px solid #fff;display:block}
.rm-dt i.on{background:#fff}
.rm-lb{display:block;margin-top:7px;font:700 11.5px 'Manrope',sans-serif;color:#475569;text-align:center;white-space:nowrap}
.rm-gate{margin:14px -16px -14px;padding:9px;background:#CBD5CF;text-align:center;font:800 10.5px 'Manrope',sans-serif;letter-spacing:.4em;color:#475569;border-top:3px solid #A8B5AC}
.rm-tip{position:fixed;z-index:80;pointer-events:none;background:#0B1220;color:#fff;border:1px solid rgba(255,255,255,.18);border-radius:14px;padding:10px 14px;font:600 13px 'Manrope',sans-serif;box-shadow:0 18px 30px rgba(0,0,0,.4);min-width:190px}
.rm-tip b{display:block;font:800 16px 'Sora',sans-serif}
.rm-tip div{display:flex;justify-content:space-between;gap:14px;margin-top:4px;color:#94A3B8}
.rm-tip div strong{color:#fff}
.rm-em{text-align:center;padding:40px 10px;color:#64748B}
.rm-em div{font-size:48px}
@media (prefers-reduced-motion:reduce){.rm-fl,.rm-d,.rm-fr{animation:none;transition:none}}
`;

function Bed() {
  return (
    <svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true">
      <path d="M3 19V7M3 15h18v4M21 15v-3a3 3 0 0 0-3-3h-7v6" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="7" cy="11" r="1.9" fill="currentColor" />
    </svg>
  );
}

// A building cross section: terrace on top, main gate at the bottom, one corridor per floor, one door per room.
// Hover a door to open it. mode "student" also prints the rent under each door.
export default function RoomMap({ rooms, onPick, selectedId, disabled, mode = "warden" }) {
  const [tip, setTip] = useState(null);
  const list = rooms || [];
  const by = {};
  list.forEach((r) => { (by[r.floor] = by[r.floor] || []).push(r); });
  const keys = Object.keys(by).map(Number).sort((a, b) => b - a);
  keys.forEach((f) => by[f].sort((a, b) => String(a.roomNumber).localeCompare(String(b.roomNumber), undefined, { numeric: true })));
  const mv = (r) => (e) => setTip({ r, x: e.clientX, y: e.clientY });
  let k = 0;

  if (!list.length) return <div className="rm-em"><style>{CSS}</style><div>{"\u{1F3E2}"}</div><p style={{ fontWeight: 800, fontSize: 17, marginTop: 6 }}>No rooms to show</p><p>Try another filter.</p></div>;

  return (
    <div className="rm-bl">
      <style>{CSS}</style>
      <div className="rm-roof"><span>TERRACE</span><span>{list.length} ROOMS</span></div>
      <div className="rm-lg">
        <span><i style={{ background: "#34D399" }} />Free</span>
        <span><i style={{ background: "#FBBF24" }} />Partly filled</span>
        <span><i style={{ background: "#FB7185" }} />Full</span>
        <small>Hover a door to open it</small>
      </div>
      {keys.map((f, idx) => {
        const rs = by[f];
        const beds = rs.reduce((a, r) => a + (r.capacity || 0), 0);
        const occ = rs.reduce((a, r) => a + Math.min(r.occupied || 0, r.capacity || 0), 0);
        return (
          <div className="rm-fl" key={f} style={{ "--f": keys.length - 1 - idx }}>
            <div className="rm-pl"><small>{f === 0 ? "GROUND" : "FLOOR"}</small><b>{f === 0 ? "G" : f}</b><div className="rm-pb"><i style={{ width: (beds ? Math.round((occ * 100) / beds) : 0) + "%" }} /></div><span>{occ}/{beds} beds</span></div>
            <div className="rm-cor">
              <span className="rm-lift" style={{ fontSize: 11, fontWeight: 800, letterSpacing: ".1em", color: "#475569" }} title="Lift and stairs">LIFT</span>
              {rs.map((r) => {
                const s = stOf(r);
                const dis = disabled ? disabled(r) : false;
                const cap = r.capacity || 1;
                return (
                  <button type="button" key={r._id} className={"rm-d " + s + (selectedId === r._id ? " sel" : "") + (dis ? " dis" : "")} style={{ "--k": k++ }}
                    onClick={() => { if (!dis && onPick) onPick(r); }} onMouseEnter={mv(r)} onMouseMove={mv(r)} onMouseLeave={() => setTip(null)} aria-label={"Room " + r.roomNumber}>
                    <span className="rm-fm">
                      <span className="rm-in">{Array.from({ length: Math.min(cap, 6) }, (_, i) => <span key={i} className={"rm-bd" + (i < (r.occupied || 0) ? " on" : "")}><Bed /></span>)}</span>
                      <span className="rm-fr">
                        <b>{r.roomNumber}</b>
                        <span className="rm-dt">{Array.from({ length: Math.min(cap, 6) }, (_, i) => <i key={i} className={i < (r.occupied || 0) ? "on" : ""} />)}</span>
                        <i className="rm-hd" />
                      </span>
                    </span>
                    <span className="rm-lb">{TL[r.type] || r.type}{mode === "student" ? " | " + sh(r.rent) : ""}</span>
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
      <div className="rm-gate">MAIN GATE</div>
      {tip && (
        <div className="rm-tip" style={{ left: Math.min(tip.x + 16, window.innerWidth - 220), top: Math.min(tip.y + 16, window.innerHeight - 150) }}>
          <b>Room {tip.r.roomNumber}</b>
          <div><span>Type</span><strong>{TL[tip.r.type] || tip.r.type}</strong></div>
          <div><span>Beds</span><strong>{tip.r.occupied || 0} of {tip.r.capacity} filled</strong></div>
          <div><span>Rent</span><strong>{inr(tip.r.rent)} / month</strong></div>
        </div>
      )}
    </div>
  );
}
