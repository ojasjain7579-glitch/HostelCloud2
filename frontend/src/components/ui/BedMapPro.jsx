import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { useApi } from "./Premium";

const TYPE = { single: "Single", double: "Double", triple: "Triple", four: "4 sharing" };
const stOf = (r) => (r.occupied >= r.capacity ? "full" : r.occupied > 0 ? "part" : "free");
const inr = (n) => "\u20B9" + Number(n || 0).toLocaleString("en-IN");

const CSS = `
.bm{font-family:'Manrope','Segoe UI',system-ui,sans-serif;color:#14201C}
.bm-top{display:flex;gap:18px;align-items:center;flex-wrap:wrap;margin-bottom:12px}
.bm-ring{width:92px;height:92px;border-radius:50%;display:flex;align-items:center;justify-content:center;flex:none}
.bm-ring span{width:70px;height:70px;border-radius:50%;background:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;font:800 20px 'Sora',sans-serif;letter-spacing:-.03em;line-height:1}
.bm-ring small{font:600 10.5px 'Manrope',sans-serif;color:#5B6E65;margin-top:2px;letter-spacing:0}
.bm-sum{display:flex;gap:10px;flex-wrap:wrap;flex:1}
.bm-s{min-width:96px;background:#F6F9F3;border:1px solid #E3E9DF;border-radius:14px;padding:9px 14px}
.bm-s b{display:block;font:800 21px 'Sora',sans-serif;letter-spacing:-.03em}
.bm-s span{font-size:12px;color:#5B6E65;font-weight:600}
.bm-f{display:flex;gap:8px;flex-wrap:wrap;margin:6px 0 10px;align-items:center}
.bm-c{border:1.5px solid #DDE5DA;background:#fff;color:#33463d;font:700 13px 'Manrope',sans-serif;padding:6px 13px;border-radius:99px;cursor:pointer;transition:transform .15s}
.bm-c:hover{transform:translateY(-1px)}
.bm-c.on{background:#0F3D2E;color:#fff;border-color:#0F3D2E}
.bm-c b{opacity:.65;margin-left:4px}
.bm-sep{width:1px;height:22px;background:#DDE5DA;margin:0 4px}
.bm-fl{margin-top:16px}
.bm-fh{display:flex;align-items:center;gap:12px;margin-bottom:10px}
.bm-fh b{font:800 15px 'Sora',sans-serif;letter-spacing:-.02em;white-space:nowrap}
.bm-fb{flex:1;height:7px;border-radius:99px;background:#E8EDE5;overflow:hidden;max-width:260px}
.bm-fb i{display:block;height:100%;background:linear-gradient(90deg,#1FCB8D,#7DF9C1);border-radius:99px}
.bm-fh small{font-size:12.5px;color:#5B6E65;font-weight:700;white-space:nowrap}
.bm-row{display:flex;flex-wrap:wrap;gap:10px}
.bm-t{width:96px;padding:9px 10px 8px;border-radius:16px;border:1.5px solid var(--e);background:var(--b);cursor:default;animation:bm-pop .45s cubic-bezier(.2,1.4,.4,1) both;animation-delay:calc(var(--k) * 16ms);transition:transform .15s,box-shadow .15s}
.bm-t:hover{transform:translateY(-4px) scale(1.04);box-shadow:0 14px 20px -12px rgba(20,32,28,.55)}
.bm-t.free{--b:#E6F8EF;--e:#8AE0B8}
.bm-t.part{--b:#FFF5D9;--e:#F2C85B}
.bm-t.full{--b:#FFE9E2;--e:#FF9C7E}
.bm-t b{display:block;font:800 17px 'Sora',sans-serif;letter-spacing:-.03em;line-height:1.1}
.bm-t span{display:block;font-size:11px;color:#5B6E65;font-weight:700;margin-top:1px}
.bm-d{display:flex;gap:4px;flex-wrap:wrap;margin:7px 0 5px;min-height:11px}
.bm-d i{width:11px;height:11px;border-radius:50%;border:1.5px solid #0F3D2E;background:transparent}
.bm-d i.f{background:#0F3D2E}
.bm-d em{font-style:normal;font-size:10.5px;font-weight:800;color:#5B6E65}
.bm-t small{font-size:11px;font-weight:800;color:#33463d}
.bm-tip{position:fixed;z-index:80;pointer-events:none;background:#0B1613;color:#fff;border:1px solid rgba(125,249,193,.45);border-radius:14px;padding:10px 14px;font:600 13px 'Manrope',sans-serif;box-shadow:0 18px 30px rgba(0,0,0,.4);min-width:180px}
.bm-tip b{display:block;font:800 16px 'Sora',sans-serif}
.bm-tip div{display:flex;justify-content:space-between;gap:14px;margin-top:4px;color:#A9C1B6}
.bm-tip div strong{color:#fff}
.bm-empty{text-align:center;padding:36px 10px;color:#5B6E65}
.bm-empty div{font-size:46px}
@keyframes bm-pop{from{opacity:0;transform:scale(.6)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.bm-t{animation:none}.bm-t:hover{transform:none}}
`;

export default function BedMapPro({ path }) {
  const { token } = useAuth();
  const api = useApi(token);
  const [d, setD] = useState(null);
  const [err, setErr] = useState("");
  const [fs, setFs] = useState("all");
  const [ft, setFt] = useState("all");
  const [fl, setFl] = useState("all");
  const [tip, setTip] = useState(null);

  useEffect(() => {
    api(path).then((r) => (r.ok ? setD(r.data) : setErr(r.data.message || "Could not load the bed map")));
  }, [api, path]);

  if (err) return <p className="hz-empty">{err}</p>;
  if (!d) return <div className="hz-sk" style={{ height: 180 }} />;

  const all = d.floors.reduce((a, f) => a.concat(f.rooms), []);
  const types = Array.from(new Set(all.map((r) => r.type)));
  const cnt = {
    all: all.length,
    open: all.filter((r) => r.occupied < r.capacity).length,
    full: all.filter((r) => r.occupied >= r.capacity).length,
    empty: all.filter((r) => r.occupied === 0).length,
  };
  const pass = (r) =>
    (fs === "all" || (fs === "open" && r.occupied < r.capacity) || (fs === "full" && r.occupied >= r.capacity) || (fs === "empty" && r.occupied === 0)) &&
    (ft === "all" || r.type === ft);
  const t = d.totals;
  let k = 0;
  const move = (r) => (e) => setTip({ r, x: e.clientX, y: e.clientY });

  if (all.length === 0) {
    return <div className="bm-empty"><div>{"\u{1F6CF}\uFE0F"}</div><p style={{ fontWeight: 800, fontSize: 17, marginTop: 6 }}>No rooms yet</p><p>Rooms and beds appear here once they are added.</p></div>;
  }

  return (
    <div className="bm">
      <style>{CSS}</style>
      <div className="bm-top">
        <div className="bm-ring" style={{ background: "conic-gradient(#1FCB8D " + t.occupancy + "%, #E8EDE5 0)" }}><span>{t.occupancy}%<small>filled</small></span></div>
        <div className="bm-sum">
          <div className="bm-s"><b>{t.rooms}</b><span>Rooms</span></div>
          <div className="bm-s"><b>{t.beds}</b><span>Beds</span></div>
          <div className="bm-s"><b style={{ color: "#0B7A55" }}>{t.occupied}</b><span>Filled</span></div>
          <div className="bm-s"><b style={{ color: "#C2410C" }}>{t.free}</b><span>Free</span></div>
        </div>
      </div>

      <div className="bm-f">
        {[["all", "All rooms"], ["open", "Has a free bed"], ["full", "Full"], ["empty", "Empty"]].map((x) => (
          <button type="button" key={x[0]} className={"bm-c" + (fs === x[0] ? " on" : "")} onClick={() => setFs(x[0])}>{x[1]}<b>{cnt[x[0]]}</b></button>
        ))}
        {types.length > 1 && <i className="bm-sep" />}
        {types.length > 1 && [["all", "Any type"]].concat(types.map((x) => [x, TYPE[x] || x])).map((x) => (
          <button type="button" key={x[0]} className={"bm-c" + (ft === x[0] ? " on" : "")} onClick={() => setFt(x[0])}>{x[1]}</button>
        ))}
      </div>
      {d.floors.length > 1 && (
        <div className="bm-f">
          <button type="button" className={"bm-c" + (fl === "all" ? " on" : "")} onClick={() => setFl("all")}>All floors</button>
          {d.floors.map((f) => <button type="button" key={f.floor} className={"bm-c" + (String(fl) === String(f.floor) ? " on" : "")} onClick={() => setFl(f.floor)}>{f.floor === 0 ? "Ground" : "Floor " + f.floor}</button>)}
        </div>
      )}

      {d.floors.filter((f) => fl === "all" || String(fl) === String(f.floor)).map((f) => {
        const rooms = f.rooms.filter(pass);
        if (!rooms.length) return null;
        const beds = f.rooms.reduce((a, r) => a + r.capacity, 0);
        const occ = f.rooms.reduce((a, r) => a + r.occupied, 0);
        const pct = beds ? Math.round((occ * 100) / beds) : 0;
        return (
          <div className="bm-fl" key={f.floor}>
            <div className="bm-fh">
              <b>{f.floor === 0 ? "Ground floor" : "Floor " + f.floor}</b>
              <span className="bm-fb"><i style={{ width: pct + "%" }} /></span>
              <small>{occ}/{beds} beds | {pct}%</small>
            </div>
            <div className="bm-row">
              {rooms.map((r) => {
                const s = stOf(r);
                return (
                  <div key={r._id} className={"bm-t " + s} style={{ "--k": k++ }} onMouseEnter={move(r)} onMouseMove={move(r)} onMouseLeave={() => setTip(null)}>
                    <b>{r.roomNumber}</b>
                    <span>{TYPE[r.type] || r.type}</span>
                    <div className="bm-d">
                      {Array.from({ length: Math.min(r.capacity, 6) }, (_, i) => <i key={i} className={i < r.occupied ? "f" : ""} />)}
                      {r.capacity > 6 && <em>+{r.capacity - 6}</em>}
                    </div>
                    <small>{s === "full" ? "Full" : r.capacity - r.occupied + " free"}</small>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}

      {tip && (
        <div className="bm-tip" style={{ left: Math.min(tip.x + 16, window.innerWidth - 210), top: Math.min(tip.y + 16, window.innerHeight - 140) }}>
          <b>Room {tip.r.roomNumber}</b>
          <div><span>Type</span><strong>{TYPE[tip.r.type] || tip.r.type}</strong></div>
          <div><span>Beds</span><strong>{tip.r.occupied} of {tip.r.capacity} filled</strong></div>
          <div><span>Rent</span><strong>{inr(tip.r.rent)} / month</strong></div>
        </div>
      )}
    </div>
  );
}
