import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { MdClose, MdChevronLeft, MdChevronRight } from "react-icons/md";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";
const CAT = { festival: "Festival", trip: "Trip", party: "Party", other: "Moment" };
const fmt = (d) => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

const CSS = `
@keyframes hmp-in{from{opacity:0;transform:translateY(22px)}to{opacity:1;transform:none}}
.hmp{background:#F3F6F1;padding:56px 20px 64px;font-family:'Manrope','Segoe UI',system-ui,sans-serif;color:#14201C}
.hmp-w{max-width:1120px;margin:0 auto}
.hmp-k{font:800 12px 'Manrope',sans-serif;letter-spacing:.2em;text-transform:uppercase;color:#0B7A55}
.hmp h2{font:800 clamp(26px,3.4vw,38px) 'Sora',sans-serif;letter-spacing:-.04em;margin-top:6px}
.hmp-s{color:#5B6E65;margin-top:6px;max-width:560px}
.hmp-g{columns:3 250px;column-gap:16px;margin-top:26px}
.hmp-c{position:relative;break-inside:avoid;margin-bottom:16px;border-radius:20px;overflow:hidden;background:#E3E9DF;cursor:pointer;box-shadow:0 18px 30px -22px rgba(20,32,28,.6);animation:hmp-in .55s backwards;animation-delay:calc(var(--i,0)*70ms);transition:transform .25s}
.hmp-c:hover{transform:translateY(-5px)}
.hmp-c img{display:block;width:100%;min-height:150px;object-fit:cover;transition:transform .5s}
.hmp-c:hover img{transform:scale(1.05)}
.hmp-c::after{content:"";position:absolute;inset:0;background:linear-gradient(0deg,rgba(5,12,10,.75),transparent 55%);pointer-events:none}
.hmp-t{position:absolute;left:14px;right:14px;bottom:12px;z-index:2;color:#fff}
.hmp-t b{display:block;font:800 16px 'Sora',sans-serif;letter-spacing:-.02em}
.hmp-t small{font-size:12px;opacity:.85}
.hmp-tag{position:absolute;left:12px;top:12px;z-index:2;font:800 11px 'Manrope',sans-serif;letter-spacing:.06em;background:rgba(255,255,255,.95);color:#0F3D2E;padding:4px 11px;border-radius:99px}
.hmp-n{position:absolute;right:12px;top:12px;z-index:2;font:800 11.5px 'Manrope',sans-serif;background:rgba(10,20,16,.7);color:#fff;padding:4px 10px;border-radius:99px}
.hmp-lb{position:fixed;inset:0;z-index:100;background:rgba(4,9,8,.93);display:flex;align-items:center;justify-content:center;padding:20px}
.hmp-lb img{max-width:min(94vw,1100px);max-height:80vh;border-radius:14px}
.hmp-nv{position:absolute;top:50%;width:48px;height:48px;border-radius:50%;border:0;background:rgba(255,255,255,.15);color:#fff;font-size:28px;cursor:pointer;display:flex;align-items:center;justify-content:center}
.hmp-cap{position:absolute;left:0;right:0;bottom:22px;text-align:center;color:#fff;font-weight:700}
@media (prefers-reduced-motion:reduce){.hmp-c{animation:none}}
`;

// Shows the moments of the hostel being viewed to anyone, even without an account
export default function HostelMomentsPublic() {
  const params = useParams();
  const key = Object.values(params)[0];
  const [d, setD] = useState(null);
  const [lb, setLb] = useState(null);

  useEffect(() => {
    if (!key) return;
    fetch(API + "/api/showcase/moments/" + encodeURIComponent(key)).then((r) => r.json()).then(setD).catch(() => setD({ items: [] }));
  }, [key]);

  if (!d || !d.items || d.items.length === 0) return null;
  const img = (m, i) => API + "/api/showcase/moments/" + encodeURIComponent(key) + "/" + m._id + "/image/" + i;
  const step = (n) => setLb((s) => ({ m: s.m, i: (s.i + n + s.m.imageCount) % s.m.imageCount }));

  return (
    <section className="hmp">
      <style>{CSS}</style>
      <div className="hmp-w">
        <p className="hmp-k">Life at the hostel</p>
        <h2>Moments at {d.hostelName}</h2>
        <p className="hmp-s">Festivals, trips and parties shared by the warden. This is what staying here feels like.</p>
        <div className="hmp-g">
          {d.items.filter((m) => m.imageCount > 0).map((m, i) => (
            <div className="hmp-c" key={m._id} style={{ "--i": i }} onClick={() => setLb({ m, i: 0 })}>
              <span className="hmp-tag">{CAT[m.category] || "Moment"}</span>
              {m.imageCount > 1 && <span className="hmp-n">{m.imageCount} photos</span>}
              <img src={img(m, 0)} alt={m.title} loading="lazy" />
              <div className="hmp-t"><b>{m.title}</b><small>{fmt(m.createdAt)}</small></div>
            </div>
          ))}
        </div>
      </div>
      {lb && (
        <div className="hmp-lb" onClick={() => setLb(null)}>
          <button type="button" className="hmp-nv" style={{ right: 18, top: 18 }} onClick={() => setLb(null)} aria-label="Close"><MdClose /></button>
          {lb.m.imageCount > 1 && <button type="button" className="hmp-nv" style={{ left: 18 }} onClick={(e) => { e.stopPropagation(); step(-1); }} aria-label="Previous"><MdChevronLeft /></button>}
          <img src={img(lb.m, lb.i)} alt={lb.m.title} onClick={(e) => e.stopPropagation()} />
          {lb.m.imageCount > 1 && <button type="button" className="hmp-nv" style={{ right: 18 }} onClick={(e) => { e.stopPropagation(); step(1); }} aria-label="Next"><MdChevronRight /></button>}
          <div className="hmp-cap">{lb.m.title} | {lb.i + 1} of {lb.m.imageCount}</div>
        </div>
      )}
    </section>
  );
}
