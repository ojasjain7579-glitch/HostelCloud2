import { useEffect, useState } from "react";
import { MdMeetingRoom, MdBed, MdCurrencyRupee, MdTrendingUp } from "react-icons/md";

const H = { fontFamily: "'Bricolage Grotesque', sans-serif", letterSpacing: "-0.02em" };

function Num({ to, prefix = "", suffix = "" }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    let raf;
    const t0 = performance.now();
    const tick = (t) => { const p = Math.min(1, (t - t0) / 1000); setV(Math.round((Number(to) || 0) * (1 - Math.pow(1 - p, 3)))); if (p < 1) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to]);
  return <span style={{ fontVariantNumeric: "tabular-nums" }}>{prefix}{v.toLocaleString("en-IN")}{suffix}</span>;
}

export default function RoomsHero({ rooms = [], label = "Room overview" }) {
  const cap = rooms.reduce((s, r) => s + (r.capacity || 0), 0);
  const occ = rooms.reduce((s, r) => s + (r.occupied || 0), 0);
  const free = Math.max(0, cap - occ);
  const avg = rooms.length ? Math.round(rooms.reduce((s, r) => s + (Number(r.rent) || 0), 0) / rooms.length) : 0;
  const pct = cap ? Math.round((occ / cap) * 100) : 0;
  const items = [
    { l: "Rooms", v: rooms.length, i: <MdMeetingRoom />, c: "#7DF9C1" },
    { l: "Free beds", v: free, i: <MdBed />, c: "#FFC93C" },
    { l: "Average rent", v: avg, p: "\u20B9", i: <MdCurrencyRupee />, c: "#FF9A7A" },
    { l: "Occupancy", v: pct, s: "%", i: <MdTrendingUp />, c: "#7DF9C1" },
  ];
  return (
    <div className="relative overflow-hidden rounded-3xl text-white p-5 md:p-6" style={{ background: "linear-gradient(115deg,#0F1F1C,#16302B 60%,#1F4A3E)", border: "3px solid #0F1F1C", boxShadow: "5px 5px 0 #7DF9C1" }}>
      <div className="absolute inset-0 opacity-25" style={{ backgroundImage: "radial-gradient(rgba(125,249,193,.35) 1px, transparent 1px)", backgroundSize: "22px 22px" }} />
      <p className="relative text-2xl text-[#7DF9C1] leading-none" style={{ fontFamily: "'Caveat',cursive" }}>{label}</p>
      <div className="relative mt-3 grid grid-cols-2 md:grid-cols-4 gap-4">
        {items.map((x) => (
          <div key={x.l} className="flex items-center gap-3">
            <span className="w-11 h-11 rounded-xl flex items-center justify-center text-xl flex-shrink-0" style={{ background: x.c, color: "#0F1F1C" }}>{x.i}</span>
            <div>
              <div className="text-2xl font-extrabold leading-none" style={H}><Num to={x.v} prefix={x.p} suffix={x.s} /></div>
              <div className="text-[11px] font-bold text-white/60 mt-1">{x.l}</div>
            </div>
          </div>
        ))}
      </div>
      <div className="relative mt-4 h-2.5 rounded-full overflow-hidden bg-white/15">
        <div className="h-full rounded-full bg-[#7DF9C1]" style={{ width: pct + "%", transition: "width 1.2s cubic-bezier(.2,.8,.2,1)" }} />
      </div>
    </div>
  );
}
