import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  MdArrowBack, MdArrowForward, MdLocationOn, MdPhone, MdEmail, MdBed, MdApartment, MdLayers, MdWifi, MdRestaurant,
  MdLocalLaundryService, MdVideocam, MdWater, MdBolt, MdFitnessCenter, MdMenuBook, MdLocalParking, MdAcUnit,
  MdCleaningServices, MdCheckCircle, MdClose, MdChevronLeft, MdChevronRight, MdMap, MdStar, MdWbSunny, MdCelebration, MdVerified,
} from "react-icons/md";
import { imgUrl, TYPE_META } from "../components/landing/HostelsSection";
import { Food, FoodCss, MEAL_KIND, menuDays } from "../components/hc/FoodArt";
import MessBoard from "../components/hc/MessBoard";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
const HEAD = { fontFamily: "'Sora','Plus Jakarta Sans',sans-serif", letterSpacing: "-0.03em" };
const money = (n) => "\u20B9" + Number(n || 0).toLocaleString("en-IN");
const ROOM_TYPES = [["all", "All"], ["single", "Single"], ["double", "Double"], ["triple", "Triple"], ["four", "4-sharing"]];
const GRAD = "linear-gradient(135deg,#8B5CF6,#10B981)";
const ICON_BG = ["rgba(139,92,246,.22)", "rgba(52,211,153,.20)", "rgba(251,191,36,.20)", "rgba(96,165,250,.20)"];
const ICON_FG = ["#C4B5FD", "#6EE7B7", "#FCD34D", "#93C5FD"];

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Sora:wght@600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
html{scroll-behavior:smooth}
.hp-root{background:radial-gradient(55% 35% at 10% 0%,rgba(139,92,246,.28),transparent 62%),radial-gradient(45% 30% at 95% 40%,rgba(52,211,153,.12),transparent 60%),radial-gradient(40% 25% at 5% 85%,rgba(52,211,153,.10),transparent 60%),#15131F;color:#fff}
.hp-glass{background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.12);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px)}
.hp-card{background:linear-gradient(180deg,rgba(255,255,255,.07),rgba(255,255,255,.03));border:1px solid rgba(255,255,255,.10)}
.hp-lift{transition:transform .3s cubic-bezier(.2,.8,.2,1),border-color .3s,box-shadow .3s}
.hp-lift:hover{transform:translateY(-5px);border-color:rgba(52,211,153,.5);box-shadow:0 26px 56px -26px rgba(52,211,153,.35)}
.hp-photo{transition:transform .7s}.hp-lift:hover .hp-photo{transform:scale(1.07)}
.hp-chip{padding:8px 16px;border-radius:999px;font-size:13px;font-weight:700;color:rgba(255,255,255,.75);background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.12);transition:all .2s;cursor:pointer}
.hp-chip:hover{color:#fff;border-color:rgba(52,211,153,.6)}
.hp-chip.on{color:#fff;border-color:transparent;background:linear-gradient(135deg,#8B5CF6,#10B981);box-shadow:0 8px 24px -8px rgba(16,185,129,.6)}
.hp-btn{display:inline-flex;align-items:center;gap:8px;padding:13px 26px;border-radius:999px;font-weight:800;color:#fff;background:linear-gradient(135deg,#8B5CF6,#10B981);box-shadow:0 14px 34px -12px rgba(16,185,129,.55);transition:transform .2s,box-shadow .2s}
.hp-btn:hover{transform:translateY(-2px);box-shadow:0 20px 40px -12px rgba(16,185,129,.7)}
.hp-btn2{display:inline-flex;align-items:center;gap:8px;padding:13px 26px;border-radius:999px;font-weight:800;color:#fff;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.25);transition:background .2s}
.hp-btn2:hover{background:rgba(255,255,255,.16)}
@keyframes hpKen{from{transform:scale(1)}to{transform:scale(1.08)}}
@keyframes hpUp{from{opacity:0;transform:translateY(26px)}to{opacity:1;transform:none}}
.hp-ken{animation:hpKen 16s ease-in-out infinite alternate}
.hp-up{animation:hpUp .8s cubic-bezier(.2,.8,.2,1) both}
@media (prefers-reduced-motion: reduce){.hp-ken,.hp-up{animation:none}.hp-lift,.hp-photo{transition:none}}
`;

const featureIcon = (t) => {
  const s = String(t).toLowerCase();
  if (/wi-?fi|internet/.test(s)) return <MdWifi />;
  if (/mess|food|meal|dining|kitchen/.test(s)) return <MdRestaurant />;
  if (/laundry|washing/.test(s)) return <MdLocalLaundryService />;
  if (/cctv|camera|security/.test(s)) return <MdVideocam />;
  if (/water|geyser/.test(s)) return <MdWater />;
  if (/power|backup|inverter/.test(s)) return <MdBolt />;
  if (/gym|fitness|sport/.test(s)) return <MdFitnessCenter />;
  if (/study|library/.test(s)) return <MdMenuBook />;
  if (/park/.test(s)) return <MdLocalParking />;
  if (/\bac\b|cooler/.test(s)) return <MdAcUnit />;
  if (/clean|housekeeping/.test(s)) return <MdCleaningServices />;
  return <MdCheckCircle />;
};

function Reveal({ children, delay = 0, className = "" }) {
  const [on, setOn] = useState(false);
  const [el, setEl] = useState(null);
  useEffect(() => {
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect(); } }, { threshold: 0.1 });
    io.observe(el);
    return () => io.disconnect();
  }, [el]);
  return <div ref={setEl} className={className} style={{ opacity: on ? 1 : 0, transform: on ? "none" : "translateY(28px)", transition: "opacity .7s ease " + delay + "ms, transform .7s cubic-bezier(.2,.8,.2,1) " + delay + "ms" }}>{children}</div>;
}

function Head({ hand, title, sub }) {
  return (
    <div className="mb-7">
      <span className="hp-glass inline-flex items-center gap-2 text-[11px] font-bold tracking-[0.18em] uppercase px-3.5 py-1 rounded-full text-[#A7F3D0]"><i className="w-1.5 h-1.5 rounded-full bg-[#34D399] inline-block" />{hand}</span>
      <h2 className="mt-3 text-3xl md:text-4xl font-extrabold" style={HEAD}>{title}</h2>
      {sub && <p className="mt-2 text-white/60 max-w-2xl">{sub}</p>}
    </div>
  );
}

export default function HostelPage() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [box, setBox] = useState(null);

  useEffect(() => {
    setLoading(true);
    fetch(API_URL + "/api/hostels/" + id)
      .then(async (r) => { const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.message || "Hostel not found"); return j; })
      .then(setData).catch((e) => setError(e.message)).finally(() => setLoading(false));
  }, [id]);

  const step = (d) => setBox((b) => (b ? { ...b, i: (b.i + d + b.items.length) % b.items.length } : b));
  useEffect(() => {
    if (!box) return;
    const k = (e) => { if (e.key === "Escape") setBox(null); if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [box]);

  if (loading) return <div className="hp-root min-h-screen flex items-center justify-center text-white/60"><style>{CSS}</style>Loading...</div>;
  if (error || !data) return (<div className="hp-root min-h-screen flex flex-col items-center justify-center gap-4"><style>{CSS}</style><p className="text-[#FDA4AF] font-bold">{error || "Hostel not found"}</p><Link to="/" className="hp-btn">Back to home</Link></div>);

  const { hostel, summary, rooms } = data;
  const moments = data.moments || [];
  const mess = hostel.mess && hostel.mess.enabled ? hostel.mess : null;
  const t = TYPE_META[hostel.type] || TYPE_META.coed;
  const shown = filter === "all" ? rooms : rooms.filter((r) => r.type === filter);
  const images = hostel.images || [];
  const gallery = images.map((p) => ({ src: imgUrl(p), cap: hostel.name }));
  const features = hostel.features || [], rules = hostel.rules || [], activities = hostel.activities || [];
  const place = [hostel.address, hostel.city, hostel.state].filter(Boolean).join(", ");
  const hasMap = /^https?:\/\//i.test(hostel.mapLink || "");
  const reg = "/register?hostel=" + hostel._id, log = "/login?hostel=" + hostel._id;
  const days = mess ? menuDays(mess.menu) : [];
  const nav = [["about", "About", !!(hostel.about || hostel.description)], ["gallery", "Gallery", gallery.length > 0], ["features", "Features", features.length > 0], ["mess", "Mess", !!mess], ["rooms", "Rooms", true], ["rules", "Rules", rules.length > 0 || activities.length > 0], ["moments", "Moments", moments.length > 0], ["contact", "Contact", true]].filter((x) => x[2]);
  const tone = ["#FFF3CC", "#DDF7EC", "#FFE5DC", "#E0F0FF"];

  return (
    <div className="hp-root min-h-screen" style={{ fontFamily: "'Plus Jakarta Sans',system-ui,sans-serif" }}>
      <style>{CSS}</style>
      <FoodCss />

      <header className="sticky top-0 z-40" style={{ background: "rgba(21,19,31,.78)", backdropFilter: "blur(14px)", WebkitBackdropFilter: "blur(14px)", borderBottom: "1px solid rgba(255,255,255,.08)" }}>
        <div className="max-w-6xl mx-auto px-5 py-3 flex items-center justify-between gap-3">
          <Link to="/" className="flex items-center gap-2 font-extrabold" style={HEAD}><MdArrowBack /> HostelCloud</Link>
          <nav className="hidden lg:flex items-center gap-1 text-sm font-bold text-white/70">{nav.map(([k, l]) => <a key={k} href={"#" + k} className="px-3 py-1.5 rounded-full hover:bg-white/10 hover:text-white">{l}</a>)}</nav>
          <div className="flex gap-2"><Link to={log} className="px-4 py-2 rounded-full font-bold text-sm border border-white/25 hover:bg-white/10">Log in</Link><Link to={reg} className="px-4 py-2 rounded-full font-extrabold text-sm text-white" style={{ background: GRAD }}>Sign up</Link></div>
        </div>
      </header>

      <section className="relative overflow-hidden" style={{ background: "#1B1730" }}>
        <div className="absolute inset-0">
          {images[0] ? <img src={imgUrl(images[0])} alt={hostel.name} className="hp-ken w-full h-full object-cover" decoding="async" fetchpriority="high" /> : <div className="w-full h-full flex items-center justify-center"><MdApartment className="text-[#A78BFA]/20" size={240} /></div>}
          <div className="absolute inset-0" style={{ background: "linear-gradient(180deg,rgba(21,19,31,.25) 0%,rgba(21,19,31,.55) 50%,#15131F 100%)" }} />
        </div>
        <div className="relative max-w-6xl mx-auto px-5 pt-24 pb-28 md:pt-36 md:pb-32">
          <div className="hp-up flex flex-wrap gap-2">
            <span className="hp-glass px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5"><i className="w-2 h-2 rounded-full inline-block" style={{ background: t.bg }} />{t.label} hostel</span>
            <span className="px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1" style={{ background: "rgba(52,211,153,.15)", color: "#6EE7B7", border: "1px solid rgba(52,211,153,.35)" }}><MdVerified size={14} />Verified</span>
            {hostel.city && <span className="hp-glass px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1"><MdLocationOn />{hostel.city}</span>}
            {mess && <span className="px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1" style={{ background: "rgba(251,191,36,.15)", color: "#FCD34D", border: "1px solid rgba(251,191,36,.35)" }}><MdRestaurant /> Mess available</span>}
          </div>
          <h1 className="hp-up mt-5 text-4xl md:text-7xl font-extrabold leading-[1.02]" style={{ ...HEAD, animationDelay: ".1s" }}>{hostel.name}</h1>
          {hostel.tagline && <p className="hp-up mt-3 text-xl md:text-2xl font-semibold" style={{ animationDelay: ".2s", background: "linear-gradient(90deg,#C4B5FD,#6EE7B7)", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>{hostel.tagline}</p>}
          {place && <p className="hp-up mt-3 flex items-center gap-1.5 text-white/80" style={{ animationDelay: ".25s" }}><MdLocationOn className="text-[#6EE7B7]" /> {place}</p>}
          <div className="hp-up mt-8 flex flex-wrap gap-3" style={{ animationDelay: ".3s" }}>
            <Link to={reg} className="hp-btn">Sign up for this hostel <MdArrowForward /></Link>
            <a href="#rooms" className="hp-btn2">See rooms</a>
          </div>
        </div>
      </section>

      <main className="max-w-6xl mx-auto px-5 pb-20">
        <div className="hp-glass -mt-12 relative z-10 rounded-3xl p-4 grid grid-cols-2 md:grid-cols-4 gap-3" style={{ boxShadow: "0 30px 80px -30px rgba(139,92,246,.45)" }}>
          {[["Rooms", summary.totalRooms, 0], ["Free beds", summary.freeBeds, 1], ["Rent from", money(summary.minRent), 2], ["Rent up to", money(summary.maxRent), 3]].map(([l, v, k]) => (
            <div key={l} className="rounded-2xl p-4 text-center" style={{ background: ICON_BG[k], border: "1px solid rgba(255,255,255,.08)" }}><div className="text-2xl font-extrabold" style={{ ...HEAD, color: ICON_FG[k] }}>{v}</div><div className="text-xs font-bold text-white/55 mt-0.5">{l}</div></div>
          ))}
        </div>

        {(hostel.about || hostel.description) && (
          <section id="about" className="mt-16 scroll-mt-20"><Reveal>
            <Head hand="About" title={"About " + hostel.name} />
            <p className="text-white/75 text-lg leading-relaxed max-w-3xl whitespace-pre-line">{hostel.about || hostel.description}</p>
            {hostel.about && hostel.description && <p className="mt-3 text-white/55 max-w-3xl">{hostel.description}</p>}
          </Reveal></section>
        )}

        {gallery.length > 0 && (
          <section id="gallery" className="mt-16 scroll-mt-20"><Reveal>
            <Head hand="Gallery" title="Take a look inside" />
            <div className="grid grid-cols-2 md:grid-cols-4 auto-rows-[140px] md:auto-rows-[190px] gap-3">
              {gallery.map((g, i) => (
                <button key={g.src} onClick={() => setBox({ items: gallery, i })} className={"hp-lift hp-card relative overflow-hidden rounded-2xl " + (i === 0 && gallery.length > 2 ? "col-span-2 row-span-2" : "")}>
                  <img src={g.src} alt={"Photo " + (i + 1)} loading="lazy" className="hp-photo w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </Reveal></section>
        )}

        {features.length > 0 && (
          <section id="features" className="mt-16 scroll-mt-20"><Reveal>
            <Head hand="Features" title="Everything you need" />
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {features.map((f, i) => (
                <div key={f} className="hp-lift hp-card rounded-2xl p-4 flex items-center gap-3">
                  <span className="w-11 h-11 rounded-full flex items-center justify-center text-xl flex-shrink-0" style={{ background: ICON_BG[i % 4], color: ICON_FG[i % 4] }}>{featureIcon(f)}</span>
                  <span className="font-bold text-sm">{f}</span>
                </div>
              ))}
            </div>
          </Reveal></section>
        )}

        {mess && (
          <section id="mess" className="mt-16 scroll-mt-20"><Reveal>
            <div className="relative overflow-hidden rounded-3xl p-6 md:p-10 text-white" style={{ background: "linear-gradient(135deg,#1B1730 0%,#2A1F10 60%,#4A3014 100%)", border: "1px solid rgba(251,191,36,.35)", boxShadow: "0 30px 80px -34px rgba(251,191,36,.45)" }}>
              <Food kind="bowl" size={110} className="fd-float hidden md:block" style={{ position: "absolute", right: "4%", top: 20, "--r": "-8deg" }} />
              <Food kind="pizza" size={84} className="fd-wob hidden md:block" style={{ position: "absolute", right: "22%", top: 12, "--r": "-12deg" }} />
              <Food kind="chai" size={72} className="fd-float hidden md:block" style={{ position: "absolute", right: "13%", bottom: 18, "--r": "6deg", animationDelay: "-2s" }} />
              <div className="relative max-w-2xl">
                <span className="inline-block text-[11px] font-extrabold tracking-[0.18em] uppercase px-3 py-1 rounded-full bg-[#FFC93C] text-[#0F1F1C]">Hostel mess</span>
                <h2 className="mt-3 text-3xl md:text-5xl font-extrabold" style={HEAD}>{mess.name || "Home-style food, every day"}</h2>
                <p className="mt-3 text-[#D8CDB8] text-lg">{mess.description || "Fresh, hygienic meals cooked daily. Optional: you pay only if you join, and the fee is added to your rent bill."}</p>
                <div className="mt-5 flex flex-wrap gap-3">{(mess.meals || []).map((m, i) => (
                  <div key={m} className="flex items-center gap-2 pl-2 pr-4 py-2 rounded-2xl text-[#0F1F1C]" style={{ background: tone[i % 4], transform: "rotate(" + (i % 2 ? 1.5 : -1.5) + "deg)" }}><Food kind={MEAL_KIND[m] || "bowl"} size={34} /><span className="font-extrabold text-sm">{m}</span></div>
                ))}</div>
                <div className="mt-6 inline-block rounded-2xl px-6 py-3 text-[#0F1F1C] bg-[#FFC93C]"><span className="text-sm font-bold">Monthly mess fee </span><span className="text-3xl font-extrabold align-middle" style={HEAD}>{money(mess.monthlyFee)}</span></div>
              </div>
              <MessBoard mess={mess} dark />
              <div className="relative mt-6 grid sm:grid-cols-2 gap-4">
                {mess.weekendSpecial && <div className="rounded-3xl p-5 text-[#0F1F1C] bg-[#FFC93C]"><p className="font-extrabold flex items-center gap-1.5" style={HEAD}><MdWbSunny /> Weekend special</p><p className="text-sm font-semibold whitespace-pre-line mt-1">{mess.weekendSpecial}</p></div>}
                {mess.festivalSpecial && <div className="rounded-3xl p-5 text-[#0F1F1C] bg-[#FF9A7A]"><p className="font-extrabold flex items-center gap-1.5" style={HEAD}><MdCelebration /> Festival special</p><p className="text-sm font-semibold whitespace-pre-line mt-1">{mess.festivalSpecial}</p></div>}
              </div>
            </div>
          </Reveal></section>
        )}

        <section id="rooms" className="mt-16 scroll-mt-20"><Reveal>
          <Head hand="Rooms" title="Rooms and availability" sub="Pick the room that suits you, then sign up to send a request." />
          <div className="flex flex-wrap gap-2">{ROOM_TYPES.map(([k, l]) => <button key={k} onClick={() => setFilter(k)} className={"hp-chip" + (filter === k ? " on" : "")}>{l}</button>)}</div>
          {shown.length === 0 && <p className="mt-8 text-white/55">No rooms of this type.</p>}
          <div className="mt-6 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {shown.map((r) => {
              const free = Math.max(0, r.capacity - r.occupied);
              const rimgs = (r.images || []).map((p) => ({ src: imgUrl(p), cap: "Room " + r.roomNumber }));
              return (
                <div key={r._id} className="hp-lift hp-card rounded-3xl overflow-hidden">
                  <div className="relative h-44 flex items-center justify-center overflow-hidden" style={{ background: "#221C3A" }}>
                    {rimgs[0] ? <img src={rimgs[0].src} alt={"Room " + r.roomNumber} loading="lazy" onClick={() => setBox({ items: rimgs, i: 0 })} className="hp-photo w-full h-full object-cover cursor-pointer" /> : <MdApartment className="text-[#A78BFA]/50" size={44} />}
                    <div className="absolute inset-x-0 bottom-0 h-20 pointer-events-none" style={{ background: "linear-gradient(0deg,rgba(21,19,31,.85),transparent)" }} />
                    <span className="absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-bold" style={free ? { background: "rgba(52,211,153,.18)", color: "#6EE7B7", border: "1px solid rgba(52,211,153,.4)" } : { background: "rgba(251,113,133,.18)", color: "#FDA4AF", border: "1px solid rgba(251,113,133,.4)" }}>{free ? free + " free" : "Full"}</span>
                    <span className="absolute bottom-3 left-3 px-3 py-1.5 rounded-xl font-extrabold text-white" style={{ background: GRAD, ...HEAD }}>{money(r.rent)}<span className="text-xs opacity-75">/mo</span></span>
                  </div>
                  <div className="p-4">
                    <div className="flex items-center justify-between"><div className="text-xl font-extrabold" style={HEAD}>Room {r.roomNumber}</div><div className="text-xs font-bold text-white/55 flex items-center gap-1 capitalize"><MdLayers /> Floor {r.floor} | {r.type}</div></div>
                    <div className="mt-3 flex gap-1.5">{Array.from({ length: Math.min(r.capacity, 8) }).map((_, i) => <span key={i} className="w-7 h-7 rounded-lg flex items-center justify-center text-base" style={i < r.occupied ? { background: "rgba(255,255,255,.08)", color: "rgba(255,255,255,.4)" } : { background: "rgba(52,211,153,.18)", color: "#6EE7B7", border: "1px solid rgba(52,211,153,.4)" }}><MdBed /></span>)}</div>
                    {r.facilities && r.facilities.length > 0 && <div className="mt-3 flex flex-wrap gap-1">{r.facilities.slice(0, 4).map((f) => <span key={f} className="px-2 py-0.5 rounded-full text-xs font-bold text-white/70" style={{ background: "rgba(255,255,255,.07)" }}>{f}</span>)}{r.facilities.length > 4 && <span className="px-2 py-0.5 rounded-full text-xs font-extrabold" style={{ background: "rgba(139,92,246,.25)", color: "#DDD6FE" }}>+{r.facilities.length - 4}</span>}</div>}
                  </div>
                </div>
              );
            })}
          </div>
        </Reveal></section>

        {(rules.length > 0 || activities.length > 0) && (
          <section id="rules" className="mt-16 scroll-mt-20 grid md:grid-cols-2 gap-8">
            {rules.length > 0 && <Reveal><Head hand="House rules" title="Good to know" /><ol className="hp-card rounded-3xl p-5 space-y-3">{rules.map((r, i) => <li key={i} className="flex gap-3 items-start"><span className="w-7 h-7 rounded-full text-white text-sm font-extrabold flex items-center justify-center flex-shrink-0" style={{ background: GRAD }}>{i + 1}</span><span className="text-sm text-white/80 pt-0.5">{r}</span></li>)}</ol></Reveal>}
            {activities.length > 0 && <Reveal delay={100}><Head hand="Activities" title="Never a dull week" /><div className="grid gap-3">{activities.map((a, i) => <div key={i} className="hp-lift hp-card rounded-2xl p-4 flex items-center gap-3 font-bold"><span className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: ICON_BG[i % 4], color: ICON_FG[i % 4] }}><MdStar className="text-xl" /></span> {a}</div>)}</div></Reveal>}
          </section>
        )}

        {moments.length > 0 && (
          <section id="moments" className="mt-16 scroll-mt-20"><Reveal>
            <Head hand="Moments" title="Memories from the hostel" />
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {moments.map((m) => {
                const items = (m.images || []).map((u) => ({ src: API_URL + u, cap: m.title }));
                if (!items.length) return null;
                return (
                  <button key={m._id} onClick={() => setBox({ items, i: 0 })} className="hp-lift hp-card text-left rounded-3xl overflow-hidden">
                    <div className="h-48 overflow-hidden" style={{ background: "#221C3A" }}><img src={items[0].src} alt={m.title} loading="lazy" className="hp-photo w-full h-full object-cover" /></div>
                    <div className="p-4 flex items-center justify-between gap-2"><span className="font-extrabold" style={HEAD}>{m.title}</span><span className="text-xs font-bold px-2.5 py-1 rounded-full capitalize text-[#A7F3D0]" style={{ background: "rgba(52,211,153,.12)", border: "1px solid rgba(52,211,153,.3)" }}>{m.category}</span></div>
                  </button>
                );
              })}
            </div>
          </Reveal></section>
        )}

        <section id="contact" className="mt-16 scroll-mt-20"><Reveal>
          <div className="rounded-3xl p-6 md:p-10" style={{ background: "linear-gradient(135deg,rgba(139,92,246,.22),rgba(16,185,129,.16))", border: "1px solid rgba(255,255,255,.14)", boxShadow: "0 30px 80px -34px rgba(139,92,246,.5)" }}>
            <span className="text-[11px] font-extrabold tracking-[0.18em] uppercase text-[#A7F3D0]">Find us</span>
            <h2 className="mt-2 text-3xl md:text-4xl font-extrabold" style={HEAD}>Come visit {hostel.name}</h2>
            <div className="mt-5 grid md:grid-cols-2 gap-3 text-white/85">
              {place && <p className="flex items-start gap-2"><MdLocationOn className="text-[#6EE7B7] text-xl flex-shrink-0" /> {place}</p>}
              {hostel.contactPhone && <p className="flex items-center gap-2"><MdPhone className="text-[#6EE7B7] text-xl" /> {hostel.contactPhone}</p>}
              {hostel.contactEmail && <p className="flex items-center gap-2"><MdEmail className="text-[#6EE7B7] text-xl" /> {hostel.contactEmail}</p>}
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              {hasMap && <a href={hostel.mapLink} target="_blank" rel="noreferrer" className="hp-btn2"><MdMap /> Open in Maps</a>}
              <Link to={reg} className="hp-btn">Sign up for this hostel</Link>
              <Link to={log} className="hp-btn2">Log in</Link>
            </div>
          </div>
        </Reveal></section>
      </main>

      {box && (
        <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4" onClick={() => setBox(null)}>
          <button className="absolute top-4 right-4 text-white text-3xl" onClick={() => setBox(null)} aria-label="Close"><MdClose /></button>
          {box.items.length > 1 && (<><button className="absolute left-3 text-white text-5xl" onClick={(e) => { e.stopPropagation(); step(-1); }} aria-label="Previous"><MdChevronLeft /></button><button className="absolute right-3 text-white text-5xl" onClick={(e) => { e.stopPropagation(); step(1); }} aria-label="Next"><MdChevronRight /></button></>)}
          <figure className="max-w-5xl w-full" onClick={(e) => e.stopPropagation()}><img src={box.items[box.i].src} alt="" className="max-h-[80vh] w-full object-contain rounded-xl" /><figcaption className="mt-3 text-center text-white/80 text-sm">{box.items[box.i].cap} | {box.i + 1}/{box.items.length}</figcaption></figure>
        </div>
      )}
    </div>
  );
}
