import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { MdLocationOn, MdBed, MdArrowForward, MdApartment, MdRestaurant } from "react-icons/md";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";
const INK = "#0F1F1C";
export const imgUrl = (p) => { if (!p) return ""; if (/^https?:\/\//i.test(p)) return p; return API + "/" + String(p).replace(/^\/+/, ""); };
export const TYPE_META = { boys: { label: "Boys", bg: "#FFC93C" }, girls: { label: "Girls", bg: "#FF9A7A" }, coed: { label: "Co-ed", bg: "#7DF9C1" } };
const money = (n) => "\u20B9" + Number(n || 0).toLocaleString("en-IN");

function Card({ h, i }) {
  const [on, setOn] = useState(false);
  const [el, setEl] = useState(null);
  useEffect(() => { if (!el) return; const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect(); } }, { threshold: 0.12 }); io.observe(el); return () => io.disconnect(); }, [el]);
  const t = TYPE_META[h.type] || TYPE_META.coed;
  return (
    <Link ref={setEl} to={"/hostel/" + h._id} className="hs-card group block bg-white rounded-3xl overflow-hidden" style={{ border: "3px solid " + INK, boxShadow: "6px 6px 0 " + INK, opacity: on ? 1 : 0, transform: on ? "none" : "translateY(30px)", transition: "opacity .7s ease " + i * 100 + "ms, transform .7s cubic-bezier(.2,.8,.2,1) " + i * 100 + "ms, box-shadow .25s" }}>
      <div className="relative h-56 bg-[#16302B] overflow-hidden">
        {h.cover ? <img src={imgUrl(h.cover)} alt={h.name} loading="lazy" decoding="async" className="hs-img w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center"><MdApartment className="text-[#7DF9C1]" size={64} /></div>}
        <div className="absolute inset-x-0 bottom-0 h-24" style={{ background: "linear-gradient(0deg,rgba(15,31,28,.75),transparent)" }} />
        <span className="absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-extrabold" style={{ background: t.bg, border: "2px solid " + INK }}>{t.label}</span>
        <span className="absolute bottom-3 left-4 right-4 text-white font-extrabold text-xl leading-tight" style={{ fontFamily: "'Sora',sans-serif" }}>{h.name}</span>
      </div>
      <div className="p-5">
        <p className="text-sm flex items-center gap-1.5 text-[#0F1F1C]/65"><MdLocationOn className="text-[#FF6A3D]" />{[h.city, h.address].filter(Boolean).join(", ") || "Location on request"}</p>
        <div className="mt-4 flex items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 font-bold text-sm px-3 py-1.5 rounded-full bg-[#DDF7EC]"><MdBed />{h.freeBeds} free</span>
          <span className="font-extrabold text-sm">{money(h.minRent)} - {money(h.maxRent)}</span>
        </div>
        <span className="mt-4 inline-flex items-center gap-2 font-extrabold text-sm px-5 py-2.5 rounded-full bg-[#FFC93C] transition-transform group-hover:translate-x-1" style={{ border: "2px solid " + INK }}>View hostel, rooms and mess <MdArrowForward /></span>
      </div>
    </Link>
  );
}

export default function HostelsSection() {
  const [list, setList] = useState(null);
  useEffect(() => { fetch(API + "/api/hostels").then((r) => (r.ok ? r.json() : [])).then((l) => setList(Array.isArray(l) ? l : [])).catch(() => setList([])); }, []);
  return (
    <section id="hostels" className="py-24 px-5" style={{ fontFamily: "'Plus Jakarta Sans',system-ui,sans-serif", color: INK }}>
      <style>{".hs-card:hover{transform:translate(-3px,-5px)!important;box-shadow:10px 10px 0 #12B886!important}.hs-card:hover .hs-img{transform:scale(1.06)}.hs-img{transition:transform .7s ease}@media (prefers-reduced-motion: reduce){.hs-img{transition:none}}"}</style>
      <div className="max-w-6xl mx-auto">
        <div className="text-center max-w-2xl mx-auto">
          <span className="inline-block text-[11px] font-extrabold tracking-[0.18em] uppercase px-3 py-1 rounded-full bg-white" style={{ border: "2px solid " + INK }}>Registered hostels</span>
          <h2 className="mt-4 text-4xl md:text-6xl font-extrabold" style={{ fontFamily: "'Sora',sans-serif", letterSpacing: "-0.04em" }}>Choose your hostel</h2>
          <p className="mt-3 text-lg text-[#0F1F1C]/65">Every hostel has its own page with rooms, photos, mess menu and house rules. Pick where you want to live and sign up.</p>
        </div>
        {list === null ? <p className="text-center mt-12 text-[#0F1F1C]/50">Loading hostels...</p> : list.length === 0 ? <p className="text-center mt-12 text-[#0F1F1C]/50">No hostels are listed yet.</p> : (
          <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-8">{list.map((h, i) => <Card key={h._id} h={h} i={i} />)}</div>
        )}
      </div>
    </section>
  );
}
