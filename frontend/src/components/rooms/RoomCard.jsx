import { useState, useEffect } from "react";
import {
  MdLayers, MdBed, MdPhotoLibrary, MdClose, MdChevronLeft, MdChevronRight, MdWifi, MdAcUnit, MdBathtub,
  MdOpacity, MdBolt, MdMenuBook, MdChair, MdCheckroom, MdToys, MdHotTub, MdLocalLaundryService, MdVideocam,
  MdWbSunny, MdCheckCircle, MdLightbulb,
} from "react-icons/md";
import { imgUrl } from "../landing/HostelsSection";

const INK = "#0F1F1C";
const RS = "\u20B9";
const H = { fontFamily: "'Bricolage Grotesque', sans-serif", letterSpacing: "-0.02em" };
const THEME = {
  single: { bg: "#0F1F1C", accent: "#7DF9C1", bed: 1 },
  double: { bg: "#163A2E", accent: "#FFC93C", bed: 2 },
  triple: { bg: "#1F3D33", accent: "#FF6A3D", bed: 3 },
  four: { bg: "#2A4A3E", accent: "#7DF9C1", bed: 4 },
};
const STATUS = {
  empty: { t: "Available", bg: "#7DF9C1", c: INK },
  partial: { t: "Filling fast", bg: "#FFC93C", c: INK },
  full: { t: "Full", bg: "#FF6A3D", c: "#fff" },
};

const facIcon = (f) => {
  const s = String(f).toLowerCase();
  if (/wi-?fi/.test(s)) return <MdWifi />;
  if (/\bac\b|air.?con|cooler/.test(s)) return <MdAcUnit />;
  if (/bath|toilet/.test(s)) return <MdBathtub />;
  if (/water|\bro\b/.test(s) && !/geyser|hot/.test(s)) return <MdOpacity />;
  if (/geyser|hot/.test(s)) return <MdHotTub />;
  if (/power|backup|inverter/.test(s)) return <MdBolt />;
  if (/study table|desk/.test(s)) return <MdMenuBook />;
  if (/chair/.test(s)) return <MdChair />;
  if (/cupboard|wardrobe|almirah/.test(s)) return <MdCheckroom />;
  if (/fan/.test(s)) return <MdToys />;
  if (/laundry|washing/.test(s)) return <MdLocalLaundryService />;
  if (/cctv|camera|security/.test(s)) return <MdVideocam />;
  if (/balcony|window/.test(s)) return <MdWbSunny />;
  if (/light|led|lamp/.test(s)) return <MdLightbulb />;
  if (/bed|mattress/.test(s)) return <MdBed />;
  return <MdCheckCircle />;
};

export function RoomArt({ type }) {
  const t = THEME[type] || THEME.single;
  const beds = Array.from({ length: Math.min(t.bed, 4) });
  return (
    <svg viewBox="0 0 320 140" className="w-full h-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="320" height="140" fill={t.bg} />
      <rect x="236" y="14" width="64" height="48" rx="6" fill="none" stroke={t.accent} strokeWidth="2" />
      <line x1="268" y1="14" x2="268" y2="62" stroke={t.accent} strokeWidth="1.5" />
      <line x1="236" y1="38" x2="300" y2="38" stroke={t.accent} strokeWidth="1.5" />
      <circle cx="282" cy="28" r="7" fill="#FFC93C"><animate attributeName="opacity" values="1;0.5;1" dur="2.5s" repeatCount="indefinite" /></circle>
      <line x1="40" y1="0" x2="40" y2="20" stroke={t.accent} strokeWidth="2" />
      <circle cx="40" cy="26" r="7" fill="#FFC93C" opacity="0.9"><animate attributeName="opacity" values="0.9;0.4;0.9" dur="3.4s" repeatCount="indefinite" /></circle>
      {beds.map((_, i) => (
        <g key={i}>
          <rect x={18 + i * 68} y="76" width="54" height="34" rx="6" fill={t.accent} />
          <rect x={18 + i * 68} y="70" width="54" height="10" rx="5" fill="#F5F7F2" />
        </g>
      ))}
      <rect x="10" y="120" width="300" height="8" rx="4" fill="#0F1F1C" opacity="0.4" />
    </svg>
  );
}

export default function RoomCard({ room, index = 0, children }) {
  const [box, setBox] = useState(-1);
  const [more, setMore] = useState(false);
  const imgs = (room.images || []).map(imgUrl);
  const st = STATUS[room.status] || STATUS.empty;
  const cap = Number(room.capacity) || 0;
  const occ = Number(room.occupied) || 0;
  const pct = cap ? Math.min(100, Math.round((occ / cap) * 100)) : 0;
  const facs = room.facilities || [];
  const shown = more ? facs : facs.slice(0, 6);
  const premium = facs.some((f) => /^ac$/i.test(String(f)));

  useEffect(() => {
    if (box < 0) return;
    const k = (e) => {
      if (e.key === "Escape") setBox(-1);
      if (e.key === "ArrowRight") setBox((b) => (b + 1) % imgs.length);
      if (e.key === "ArrowLeft") setBox((b) => (b - 1 + imgs.length) % imgs.length);
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [box, imgs.length]);

  return (
    <>
      <style>{`
        @keyframes rmPop{0%{opacity:0;transform:translateY(22px) scale(.97)}100%{opacity:1;transform:none}}
        @keyframes rmShine{from{transform:translateX(-120%) skewX(-18deg)}to{transform:translateX(420%) skewX(-18deg)}}
        .rm-card{animation:rmPop .6s cubic-bezier(.2,.8,.2,1) both;transition:transform .25s ease,box-shadow .25s ease}
        .rm-card:hover{transform:translate(-3px,-5px);box-shadow:9px 9px 0 #7DF9C1!important}
        .rm-card:hover .rm-img{transform:scale(1.07)}
        .rm-img{transition:transform .6s ease}
        .rm-shine{animation:rmShine 3.2s ease-in-out infinite}
        .rm-fac{transition:transform .15s,background .15s}.rm-fac:hover{transform:translateY(-2px);background:#7DF9C1}
        @media (prefers-reduced-motion: reduce){.rm-card,.rm-shine{animation:none}.rm-img,.rm-fac{transition:none}}
      `}</style>
      <div className="rm-card rounded-3xl overflow-hidden flex flex-col bg-[#F5F7F2]" style={{ border: "3px solid " + INK, boxShadow: "5px 5px 0 " + INK, animationDelay: index * 60 + "ms" }}>
        <div className="relative h-56 overflow-hidden" style={{ background: "#16302B" }}>
          {imgs[0] ? (
            <button type="button" className="w-full h-full block" onClick={() => setBox(0)} aria-label="Open photos">
              <img src={imgs[0]} alt={"Room " + room.roomNumber} loading="lazy" className="rm-img w-full h-full object-cover" />
            </button>
          ) : (
            <div className="rm-img w-full h-full"><RoomArt type={room.type} /></div>
          )}
          <div className="absolute inset-x-0 bottom-0 h-32 pointer-events-none" style={{ background: "linear-gradient(0deg,rgba(15,31,28,.95),transparent)" }} />
          <span className="rm-shine pointer-events-none absolute inset-y-0 left-0 w-1/5 bg-white/10" />
          <span className="absolute top-3 right-3 text-xs font-extrabold px-3 py-1 rounded-full" style={{ background: st.bg, color: st.c, border: "2px solid " + INK, boxShadow: "2px 2px 0 " + INK }}>{st.t}</span>
          {imgs.length > 0 && <span className="absolute top-3 left-3 flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full bg-white" style={{ border: "2px solid " + INK }}><MdPhotoLibrary /> {imgs.length}</span>}
          {premium && <span className="absolute top-12 left-3 text-[10px] font-extrabold tracking-widest px-2.5 py-1 rounded-full bg-[#FFC93C]" style={{ border: "2px solid " + INK }}>PREMIUM</span>}
          <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-2 text-white">
            <div>
              <h3 className="text-3xl font-extrabold leading-none" style={H}>Room {room.roomNumber}</h3>
              <div className="mt-2 flex gap-1.5">
                <span className="text-[11px] font-bold px-2 py-1 rounded-full bg-white/15 flex items-center gap-1"><MdLayers /> Floor {room.floor}</span>
                <span className="text-[11px] font-bold px-2 py-1 rounded-full bg-[#7DF9C1] text-[#0F1F1C] capitalize">{room.type}</span>
              </div>
            </div>
            <span className="font-extrabold px-3 py-1.5 rounded-xl text-[#0F1F1C] bg-[#FFC93C]" style={{ border: "2px solid " + INK, boxShadow: "3px 3px 0 #000", transform: "rotate(-3deg)", ...H }}>
              {RS}{Number(room.rent || 0).toLocaleString("en-IN")}<span className="text-xs font-bold opacity-60">/mo</span>
            </span>
          </div>
        </div>

        <div className="p-5 flex-1">
          <div className="flex items-center justify-between text-sm font-bold">
            <span className="flex items-center gap-1"><MdBed /> Beds</span><span>{occ} / {cap} occupied</span>
          </div>
          <div className="mt-2 flex gap-1.5 flex-wrap">
            {Array.from({ length: Math.min(cap, 8) }).map((_, i) => (
              <span key={i} className="w-8 h-8 rounded-lg flex items-center justify-center text-lg" style={{ background: i < occ ? INK : "#7DF9C1", color: i < occ ? "#7DF9C1" : INK, border: "2px solid " + INK }}><MdBed /></span>
            ))}
          </div>
          <div className="mt-3 h-2.5 rounded-full bg-white overflow-hidden" style={{ border: "2px solid " + INK }}>
            <div className="h-full" style={{ width: pct + "%", background: pct >= 100 ? "#FF6A3D" : "#0F8A5F", transition: "width .9s ease" }} />
          </div>

          {facs.length > 0 && (
            <>
              <p className="mt-5 text-[11px] font-extrabold tracking-widest text-[#0F1F1C]/50">FACILITIES</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {shown.map((f) => (
                  <span key={f} className="rm-fac text-xs font-bold px-2.5 py-1.5 rounded-full bg-white flex items-center gap-1.5" style={{ border: "1.5px solid " + INK }}><span className="text-sm">{facIcon(f)}</span>{f}</span>
                ))}
                {facs.length > 6 && (
                  <button type="button" onClick={() => setMore(!more)} className="text-xs font-extrabold px-2.5 py-1.5 rounded-full bg-[#FFC93C]" style={{ border: "1.5px solid " + INK }}>{more ? "Show less" : "+" + (facs.length - 6) + " more"}</button>
                )}
              </div>
            </>
          )}
        </div>

        <div className="p-4" style={{ background: INK }}>{children}</div>
      </div>

      {box >= 0 && imgs.length > 0 && (
        <div className="fixed inset-0 z-[70] bg-black/90 flex items-center justify-center p-4" onClick={() => setBox(-1)}>
          <button className="absolute top-4 right-4 text-white text-3xl" onClick={() => setBox(-1)} aria-label="Close"><MdClose /></button>
          {imgs.length > 1 && (
            <>
              <button className="absolute left-3 text-white text-5xl" onClick={(e) => { e.stopPropagation(); setBox((box - 1 + imgs.length) % imgs.length); }} aria-label="Previous"><MdChevronLeft /></button>
              <button className="absolute right-3 text-white text-5xl" onClick={(e) => { e.stopPropagation(); setBox((box + 1) % imgs.length); }} aria-label="Next"><MdChevronRight /></button>
            </>
          )}
          <figure className="max-w-4xl w-full" onClick={(e) => e.stopPropagation()}>
            <img src={imgs[box]} alt="" className="max-h-[80vh] w-full object-contain rounded-xl" />
            <figcaption className="mt-3 text-center text-white/80 text-sm">Room {room.roomNumber} {"\u00B7"} {box + 1}/{imgs.length}</figcaption>
          </figure>
        </div>
      )}
    </>
  );
}
