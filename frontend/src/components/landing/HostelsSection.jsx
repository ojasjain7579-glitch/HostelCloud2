import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { MdLocationOn, MdBed, MdArrowForward, MdApartment, MdSearch, MdClose, MdVerified, MdExpandMore, MdLocationCity, MdPublic } from "react-icons/md";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";
const LOC_KEY = "hc_location";
export const imgUrl = (p) => { if (!p) return ""; if (/^https?:\/\//i.test(p)) return p; return API + "/" + String(p).replace(/^\/+/, ""); };
export const TYPE_META = { boys: { label: "Boys", bg: "#FFC93C" }, girls: { label: "Girls", bg: "#FF9A7A" }, coed: { label: "Co-ed", bg: "#7DF9C1" } };
const TYPE_DOT = { boys: "#FBBF24", girls: "#F472B6", coed: "#34D399" };
const money = (n) => "\u20B9" + Number(n || 0).toLocaleString("en-IN");
const HEAD = { fontFamily: "'Sora','Plus Jakarta Sans',sans-serif", letterSpacing: "-0.03em" };
const BUDGETS = [["", "Any budget"], ["5000", "Up to \u20B95,000"], ["8000", "Up to \u20B98,000"], ["12000", "Up to \u20B912,000"]];
const readSaved = () => { try { const s = JSON.parse(localStorage.getItem(LOC_KEY) || "null"); return { state: (s && s.state) || "", city: (s && s.city) || "" }; } catch (e) { return { state: "", city: "" }; } };

const CSS = `
.hs-root{background:radial-gradient(60% 40% at 50% 0%,rgba(255,122,69,.10),transparent 65%),#F6F2EA;color:#14202E}
.hs-panel{background:radial-gradient(500px 220px at 90% 0%,rgba(255,122,69,.28),transparent 65%),linear-gradient(135deg,#0E1B2C,#16283F);border-radius:28px;box-shadow:0 34px 70px -34px rgba(14,27,44,.75)}
.hs-field{background:#fff;border:1px solid transparent;transition:border-color .2s,box-shadow .2s}
.hs-field:hover,.hs-field:focus-within{border-color:#FF7A45;box-shadow:0 0 0 3px rgba(255,122,69,.22)}
.hs-ficon{color:#E8612C;font-size:22px;display:flex;flex-shrink:0}
.hs-chip{padding:8px 16px;border-radius:999px;font-size:13px;font-weight:700;color:rgba(255,255,255,.85);background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.2);transition:all .2s;cursor:pointer}
.hs-chip:hover{color:#fff;border-color:#FFB020}
.hs-chip.on{color:#2B1300;border-color:transparent;background:linear-gradient(135deg,#FF7A45,#FFB020);box-shadow:0 8px 24px -8px rgba(255,122,69,.7)}
.hs-card{background:#fff;border:1px solid #E7E0D2;box-shadow:0 22px 40px -32px rgba(14,27,44,.55);transition:transform .35s cubic-bezier(.2,.8,.2,1),border-color .3s,box-shadow .35s}
.hs-card:hover{transform:translateY(-6px);border-color:rgba(255,122,69,.55);box-shadow:0 30px 56px -26px rgba(255,122,69,.45)}
.hs-img{transition:transform .8s ease}.hs-card:hover .hs-img{transform:scale(1.07)}
@keyframes hsUp{from{opacity:0;transform:translateY(28px)}to{opacity:1;transform:none}}
.hs-in{animation:hsUp .7s cubic-bezier(.2,.8,.2,1) backwards}
@keyframes hsShine{0%{background-position:-400px 0}100%{background-position:400px 0}}
.hs-skel{background:linear-gradient(90deg,#EFE9DC 25%,#F8F4EB 50%,#EFE9DC 75%);background-size:800px 100%;animation:hsShine 1.4s linear infinite}
.hs-select option{background:#fff;color:#14202E}
@media (prefers-reduced-motion: reduce){.hs-img,.hs-card{transition:none}.hs-in,.hs-skel{animation:none}}
`;

function Field({ icon, label, children, chev }) {
  return (
    <label className="hs-field flex items-center gap-3 rounded-2xl px-4 py-3 relative">
      <span className="hs-ficon">{icon}</span>
      <span className="flex-1 min-w-0">
        <span className="block text-[10px] font-bold tracking-[0.16em] uppercase text-[#14202E]/50">{label}</span>
        {children}
      </span>
      {chev && <MdExpandMore className="text-[#14202E]/50 text-xl pointer-events-none" />}
    </label>
  );
}

function Skeleton() {
  return (
    <div className="rounded-3xl overflow-hidden bg-white" style={{ border: "1px solid #E7E0D2" }}>
      <div className="hs-skel h-52" />
      <div className="p-5 space-y-3"><div className="hs-skel h-4 w-2/3 rounded-full" /><div className="hs-skel h-8 w-1/2 rounded-full" /><div className="hs-skel h-4 w-full rounded-full" /></div>
    </div>
  );
}

function Card({ h, i }) {
  const [on, setOn] = useState(false);
  const [el, setEl] = useState(null);
  useEffect(() => { if (!el) return; const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect(); } }, { threshold: 0.1 }); io.observe(el); return () => io.disconnect(); }, [el]);
  const t = TYPE_META[h.type] || TYPE_META.coed;
  const place = [h.locality, h.city].filter(Boolean).join(", ") || h.address || "Location on request";
  const free = h.freeBeds > 0;
  return (
    <Link ref={setEl} to={"/hostel/" + h._id} className={"hs-card group flex flex-col rounded-3xl overflow-hidden" + (on ? " hs-in" : "")} style={{ opacity: on ? undefined : 0, animationDelay: (i % 6) * 70 + "ms" }}>
      <div className="relative h-52 overflow-hidden bg-[#16283F]">
        {h.cover ? <img src={imgUrl(h.cover)} alt={h.name} loading="lazy" decoding="async" className="hs-img w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center"><MdApartment className="text-white/30" size={64} /></div>}
        <div className="absolute inset-0" style={{ background: "linear-gradient(180deg,rgba(14,27,44,0) 35%,rgba(14,27,44,.9) 100%)" }} />
        <span className="absolute top-3 left-3 flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold text-white" style={{ background: "rgba(14,27,44,.6)", border: "1px solid rgba(255,255,255,.22)", backdropFilter: "blur(8px)" }}><i className="w-2 h-2 rounded-full inline-block" style={{ background: TYPE_DOT[h.type] || TYPE_DOT.coed }} />{t.label}</span>
        <span className="absolute top-3 right-3 flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-white" style={{ color: "#0B6B52" }}><MdVerified size={14} />Verified</span>
        <h3 className="absolute bottom-3 left-4 right-4 text-white font-extrabold text-xl leading-tight" style={HEAD}>{h.name}</h3>
      </div>
      <div className="p-5 flex flex-col flex-1">
        <p className="text-sm flex items-center gap-1.5 text-[#14202E]/65"><MdLocationOn className="text-[#E8612C] flex-shrink-0" /><span className="truncate">{place}</span></p>
        <div className="mt-4 flex items-end justify-between gap-3">
          <div>
            <div className="text-[11px] uppercase tracking-wider text-[#14202E]/45 font-bold">{h.minRent > 0 ? "Starting from" : "Rent"}</div>
            <div className="text-2xl font-extrabold text-[#14202E]" style={HEAD}>{h.minRent > 0 ? money(h.minRent) : "On request"}{h.minRent > 0 && <span className="text-sm font-semibold text-[#14202E]/50"> /mo</span>}</div>
          </div>
          <span className="flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full whitespace-nowrap" style={free ? { background: "#E3F6EF", color: "#0B6B52" } : { background: "#FFE4E6", color: "#BE123C" }}><MdBed size={15} />{free ? h.freeBeds + " beds free" : "Fully booked"}</span>
        </div>
        <div className="mt-5 pt-4 flex items-center justify-between border-t border-dashed border-[#E7E0D2] text-sm">
          <span className="text-[#14202E]/55 font-semibold">{h.totalRooms ? h.totalRooms + " rooms" : "Rooms coming soon"}</span>
          <span className="inline-flex items-center gap-1.5 font-bold text-[#C9421F]">View details <MdArrowForward className="transition-transform group-hover:translate-x-1" /></span>
        </div>
      </div>
    </Link>
  );
}

export default function HostelsSection() {
  const saved = readSaved();
  const [locs, setLocs] = useState([]);
  const [state, setState] = useState(saved.state);
  const [city, setCity] = useState(saved.city);
  const [q, setQ] = useState("");
  const [type, setType] = useState("");
  const [sort, setSort] = useState("");
  const [freeOnly, setFreeOnly] = useState(false);
  const [budget, setBudget] = useState("");
  const [fac, setFac] = useState([]);
  const [res, setRes] = useState(null);

  useEffect(() => {
    fetch(API + "/api/hostels/locations").then((r) => (r.ok ? r.json() : { states: [] })).then((j) => setLocs(Array.isArray(j.states) ? j.states : [])).catch(() => setLocs([]));
  }, []);

  useEffect(() => {
    const ctl = new AbortController();
    const t = setTimeout(() => {
      const qs = new URLSearchParams();
      if (state) qs.set("state", state);
      if (city) qs.set("city", city);
      if (q.trim()) qs.set("q", q.trim());
      if (type) qs.set("type", type);
      if (fac.length) qs.set("fac", fac.join(","));
      fetch(API + "/api/hostels/discover?" + qs.toString(), { signal: ctl.signal })
        .then((r) => (r.ok ? r.json() : null))
        .then((j) => setRes(j && Array.isArray(j.hostels) ? j : { mode: "featured", hostels: [] }))
        .catch((e) => { if (e.name !== "AbortError") setRes({ mode: "featured", hostels: [] }); });
    }, 300);
    return () => { clearTimeout(t); ctl.abort(); };
  }, [state, city, q, type, fac]);

  const save = (s, c) => { try { localStorage.setItem(LOC_KEY, JSON.stringify({ state: s, city: c })); } catch (e) { /* ignore */ } };
  const pickState = (s) => { setState(s); setCity(""); save(s, ""); };
  const pickCity = (c) => {
    let s = state;
    if (c && !s) { const f = locs.find((x) => x.cities.some((y) => y.city === c)); if (f) s = f.state; }
    setState(s); setCity(c); save(s, c);
  };
  const clearAll = () => { setState(""); setCity(""); setQ(""); setType(""); setSort(""); setFreeOnly(false); setBudget(""); setFac([]); save("", ""); };

  const states = locs.filter((x) => x.state);
  const cities = state
    ? ((locs.find((x) => x.state === state) || {}).cities || [])
    : Array.from(new Map(locs.flatMap((x) => x.cities).map((c) => [c.city.toLowerCase(), c])).values()).sort((a, b) => a.city.localeCompare(b.city));
  const topCities = [...cities].sort((a, b) => b.count - a.count).slice(0, 6);

  const mode = res ? res.mode : "";
  const list = useMemo(() => {
    if (!res) return null;
    let l = [...res.hostels];
    if (freeOnly) l = l.filter((h) => h.freeBeds > 0);
    if (budget) l = l.filter((h) => h.minRent > 0 && h.minRent <= Number(budget));
    if (sort === "rent") l.sort((a, b) => (a.minRent || Infinity) - (b.minRent || Infinity));
    if (sort === "beds") l.sort((a, b) => (b.freeBeds || 0) - (a.freeBeds || 0));
    return l;
  }, [res, sort, freeOnly, budget]);

  let note = "";
  if (mode === "city") note = "Verified hostels in " + city + (state ? ", " + state : "");
  else if (mode === "state") note = "Verified hostels in " + state;
  else if (mode === "state-fallback") note = "No hostels in " + city + " yet. Showing hostels from " + state + " instead.";
  else if (mode === "search") note = 'Results for "' + q.trim() + '"';
  else if (mode === "random-fallback") note = "Nothing matched your search. Here are some hostels you may like.";
  else if (mode === "featured") note = "Popular hostels on HostelCloud";
  const filtered = !!(state || city || q || type || sort || freeOnly || budget || fac.length);
  const hadResults = !!(res && res.hostels && res.hostels.length);

  return (
    <section id="hostels" className="hs-root relative overflow-hidden py-24 px-5" style={{ fontFamily: "'Plus Jakarta Sans',system-ui,sans-serif" }}>
      <style>{CSS}</style>
      <div className="relative max-w-6xl mx-auto">
        <div className="text-center max-w-2xl mx-auto">
          <span className="inline-flex items-center gap-2 text-[11px] font-bold tracking-[0.18em] uppercase px-4 py-1.5 rounded-full bg-white text-[#0B6B52]" style={{ border: "1px solid #E7E0D2" }}><i className="w-2 h-2 rounded-full bg-[#22C55E] inline-block" />Verified hostels</span>
          <h2 className="mt-5 text-4xl md:text-6xl font-extrabold leading-[1.05]" style={HEAD}>Find a hostel that <span style={{ background: "linear-gradient(90deg,#FF7A45,#E8A317)", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>feels like home</span></h2>
          <p className="mt-4 text-lg text-[#14202E]/65">Choose your state and city to see verified hostels near you, with live bed availability and real rent.</p>
        </div>

        <div className="hs-panel mt-10 max-w-5xl mx-auto p-4 md:p-5">
          <div className="grid md:grid-cols-3 gap-3">
            <Field icon={<MdPublic />} label="State" chev>
              <select value={state} onChange={(e) => pickState(e.target.value)} className="hs-select w-full bg-transparent outline-none font-bold text-[15px] text-[#14202E] cursor-pointer appearance-none pr-6" style={{ colorScheme: "light" }}>
                <option value="">All states</option>
                {states.map((s) => <option key={s.state} value={s.state}>{s.state} ({s.total})</option>)}
              </select>
            </Field>
            <Field icon={<MdLocationCity />} label="City" chev>
              <select value={city} onChange={(e) => pickCity(e.target.value)} className="hs-select w-full bg-transparent outline-none font-bold text-[15px] text-[#14202E] cursor-pointer appearance-none pr-6" style={{ colorScheme: "light" }}>
                <option value="">All cities</option>
                {cities.map((c) => <option key={c.city} value={c.city}>{c.city} ({c.count})</option>)}
              </select>
            </Field>
            <Field icon={<MdSearch />} label="Search">
              <span className="flex items-center gap-2">
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Hostel name or locality" aria-label="Search hostels" className="w-full bg-transparent outline-none font-bold text-[15px] text-[#14202E] placeholder-[#14202E]/40" />
                {q && <button type="button" onClick={() => setQ("")} aria-label="Clear search" className="text-[#14202E]/50 hover:text-[#14202E]"><MdClose size={18} /></button>}
              </span>
            </Field>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            {topCities.length > 0 && <span className="text-xs font-bold tracking-wider uppercase text-white/50 mr-1">Popular</span>}
            {topCities.map((c) => <button key={c.city} type="button" onClick={() => pickCity(city === c.city ? "" : c.city)} className={"hs-chip" + (city === c.city ? " on" : "")}>{c.city}</button>)}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold tracking-wider uppercase text-white/50 mr-1">Facilities</span>
            {[["wifi", "WiFi"], ["mess", "Mess"], ["ac", "AC"], ["laundry", "Laundry"], ["cctv", "CCTV"], ["power", "Power backup"]].map(([k, l]) => <button key={k} type="button" onClick={() => setFac((f) => (f.includes(k) ? f.filter((x) => x !== k) : [...f, k]))} className={"hs-chip" + (fac.includes(k) ? " on" : "")}>{l}</button>)}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            {[["", "All"], ["boys", "Boys"], ["girls", "Girls"], ["coed", "Co-ed"]].map(([k, l]) => <button key={k || "all"} type="button" onClick={() => setType(k)} className={"hs-chip" + (type === k ? " on" : "")}>{l}</button>)}
            <button type="button" onClick={() => setFreeOnly((v) => !v)} className={"hs-chip" + (freeOnly ? " on" : "")}>Free beds only</button>
            <select value={budget} onChange={(e) => setBudget(e.target.value)} aria-label="Budget" className="hs-select hs-chip outline-none" style={{ colorScheme: "dark" }}>
              {BUDGETS.map(([k, l]) => <option key={k || "any"} value={k}>{l}</option>)}
            </select>
            <div className="ml-auto flex items-center gap-2">
              <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort hostels" className="hs-select hs-chip outline-none" style={{ colorScheme: "dark" }}>
                <option value="">Sort: Recommended</option>
                <option value="rent">Sort: Rent, low to high</option>
                <option value="beds">Sort: Most free beds</option>
              </select>
              {filtered && <button type="button" onClick={clearAll} className="hs-chip" style={{ color: "#FFD98A" }}>Clear all</button>}
            </div>
          </div>
        </div>

        <div className="mt-10 flex items-center justify-between gap-3 flex-wrap">
          <p className="font-bold text-[#14202E]/80">{note || "Loading hostels..."}</p>
          {list && list.length > 0 && <span className="text-sm font-bold text-[#C9421F]">{list.length} hostel{list.length === 1 ? "" : "s"}</span>}
        </div>

        {list === null ? (
          <div className="mt-6 grid sm:grid-cols-2 lg:grid-cols-3 gap-7">{[0, 1, 2].map((k) => <Skeleton key={k} />)}</div>
        ) : list.length === 0 ? (
          <div className="mt-8 rounded-3xl p-12 text-center bg-white" style={{ border: "1px solid #E7E0D2" }}>
            <MdApartment className="mx-auto text-[#FF7A45]/70" size={48} />
            <p className="mt-3 text-lg font-bold">{hadResults ? "No hostels match these filters." : "No hostels are listed yet."}</p>
            <p className="mt-1 text-[#14202E]/55">{hadResults ? "Try removing a filter, or clear all to start again." : "Check back soon, new hostels are added regularly."}</p>
          </div>
        ) : (
          <div className="mt-6 grid sm:grid-cols-2 lg:grid-cols-3 gap-7">{list.map((h, i) => <Card key={h._id} h={h} i={i} />)}</div>
        )}
      </div>
    </section>
  );
}

