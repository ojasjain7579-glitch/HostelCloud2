import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  MdArrowBack, MdArrowForward, MdLocationOn, MdPhone, MdEmail, MdBed, MdApartment, MdLayers, MdWifi, MdRestaurant,
  MdLocalLaundryService, MdVideocam, MdWater, MdBolt, MdFitnessCenter, MdMenuBook, MdLocalParking, MdAcUnit,
  MdCleaningServices, MdCheckCircle, MdClose, MdChevronLeft, MdChevronRight, MdMap, MdStar, MdWbSunny, MdCelebration,
} from "react-icons/md";
import { imgUrl, TYPE_META } from "../components/landing/HostelsSection";
import { Food, FoodCss, MEAL_KIND, menuDays } from "../components/hc/FoodArt";
import MessBoard from "../components/hc/MessBoard";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
const INK = "#0F1F1C";
const HEAD = { fontFamily: "'Sora','Plus Jakarta Sans',sans-serif", letterSpacing: "-0.03em" };
const sticker = (o = 5, c = INK) => ({ border: "3px solid " + INK, boxShadow: o + "px " + o + "px 0 " + c });
const money = (n) => "\u20B9" + Number(n || 0).toLocaleString("en-IN");
const ROOM_TYPES = [["all", "All"], ["single", "Single"], ["double", "Double"], ["triple", "Triple"], ["four", "4-sharing"]];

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
    <div className="mb-6">
      <span className="inline-block text-[11px] font-extrabold tracking-[0.18em] uppercase px-3 py-1 rounded-full bg-white" style={{ border: "2px solid " + INK }}>{hand}</span>
      <h2 className="mt-3 text-3xl md:text-4xl font-extrabold" style={HEAD}>{title}</h2>
      {sub && <p className="mt-2 text-[#0F1F1C]/65 max-w-2xl">{sub}</p>}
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

  if (loading) return <div className="min-h-screen bg-[#F5F7F2] flex items-center justify-center text-[#0F1F1C]/60">Loading...</div>;
  if (error || !data) return (<div className="min-h-screen bg-[#F5F7F2] flex flex-col items-center justify-center gap-4"><p className="text-[#FF6A3D] font-bold">{error || "Hostel not found"}</p><Link to="/" className="btn-primary">Back to home</Link></div>);

  const { hostel, summary, rooms } = data;
  const moments = data.moments || [];
  const mess = hostel.mess && hostel.mess.enabled ? hostel.mess : null;
  const t = TYPE_META[hostel.type] || TYPE_META.coed;
  const shown = filter === "all" ? rooms : rooms.filter((r) => r.type === filter);
  const images = hostel.images || [];
  const gallery = images.map((p) => ({ src: imgUrl(p), cap: hostel.name }));
  const features = hostel.features || [], rules = hostel.rules || [], activities = hostel.activities || [];
  const place = [hostel.address, hostel.city].filter(Boolean).join(", ");
  const hasMap = /^https?:\/\//i.test(hostel.mapLink || "");
  const reg = "/register?hostel=" + hostel._id, log = "/login?hostel=" + hostel._id;
  const days = mess ? menuDays(mess.menu) : [];
  const nav = [["about", "About", !!(hostel.about || hostel.description)], ["gallery", "Gallery", gallery.length > 0], ["features", "Features", features.length > 0], ["mess", "Mess", !!mess], ["rooms", "Rooms", true], ["rules", "Rules", rules.length > 0 || activities.length > 0], ["moments", "Moments", moments.length > 0], ["contact", "Contact", true]].filter((x) => x[2]);
  const tone = ["#FFF3CC", "#DDF7EC", "#FFE5DC", "#E0F0FF"];

  return (
    <div className="min-h-screen bg-[#F5F7F2] text-[#0F1F1C]" style={{ fontFamily: "'Plus Jakarta Sans',system-ui,sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
        html{scroll-behavior:smooth}
        @keyframes hpKen{from{transform:scale(1)}to{transform:scale(1.08)}}
        @keyframes hpUp{from{opacity:0;transform:translateY(26px)}to{opacity:1;transform:none}}
        .hp-ken{animation:hpKen 16s ease-in-out infinite alternate}
        .hp-up{animation:hpUp .8s cubic-bezier(.2,.8,.2,1) both}
        .hp-lift{transition:transform .22s,box-shadow .22s}.hp-lift:hover{transform:translate(-3px,-4px)}
        .hp-photo{transition:transform .6s}.hp-lift:hover .hp-photo{transform:scale(1.07)}
        @media (prefers-reduced-motion: reduce){.hp-ken,.hp-up{animation:none}.hp-lift,.hp-photo{transition:none}}
      `}</style>
      <FoodCss />

      <header className="bg-[#0F1F1C] text-white sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-5 py-3 flex items-center justify-between gap-3">
          <Link to="/" className="flex items-center gap-2 font-extrabold" style={HEAD}><MdArrowBack /> HostelCloud</Link>
          <nav className="hidden lg:flex items-center gap-1 text-sm font-bold">{nav.map(([k, l]) => <a key={k} href={"#" + k} className="px-3 py-1.5 rounded-full hover:bg-white/10">{l}</a>)}</nav>
          <div className="flex gap-2"><Link to={log} className="px-4 py-2 rounded-full font-bold text-sm border-2 border-white/30 hover:bg-white/10">Log in</Link><Link to={reg} className="px-4 py-2 rounded-full font-extrabold text-sm bg-[#7DF9C1] text-[#0F1F1C]">Sign up</Link></div>
        </div>
      </header>

      <section className="relative bg-[#16302B] overflow-hidden">
        <div className="absolute inset-0">
          {images[0] ? <img src={imgUrl(images[0])} alt={hostel.name} className="hp-ken w-full h-full object-cover" decoding="async" fetchpriority="high" /> : <div className="w-full h-full flex items-center justify-center"><MdApartment className="text-[#7DF9C1]/20" size={240} /></div>}
          <div className="absolute inset-0" style={{ background: "linear-gradient(180deg,rgba(15,31,28,.1) 0%,rgba(15,31,28,.3) 45%,rgba(15,31,28,.85) 100%)" }} />
        </div>
        <div className="relative max-w-6xl mx-auto px-5 pt-24 pb-24 md:pt-36 md:pb-28 text-white">
          <div className="hp-up flex flex-wrap gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-extrabold text-[#0F1F1C]" style={{ background: t.bg, border: "2px solid " + INK }}>{t.label} hostel</span>
            {hostel.city && <span className="px-3 py-1 rounded-full text-xs font-bold bg-white/15 flex items-center gap-1"><MdLocationOn />{hostel.city}</span>}
            {mess && <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-[#FFC93C] text-[#0F1F1C] flex items-center gap-1" style={{ border: "2px solid " + INK }}><MdRestaurant /> Mess available</span>}
          </div>
          <h1 className="hp-up mt-4 text-4xl md:text-7xl font-extrabold leading-[1.02]" style={{ ...HEAD, animationDelay: ".1s" }}>{hostel.name}</h1>
          {hostel.tagline && <p className="hp-up mt-3 text-xl md:text-2xl font-semibold text-[#7DF9C1]" style={{ animationDelay: ".2s" }}>{hostel.tagline}</p>}
          {place && <p className="hp-up mt-3 flex items-center gap-1.5 text-white/85" style={{ animationDelay: ".25s" }}><MdLocationOn className="text-[#FFC93C]" /> {place}</p>}
          <div className="hp-up mt-8 flex flex-wrap gap-3" style={{ animationDelay: ".3s" }}>
            <Link to={reg} className="px-7 py-3.5 rounded-full font-extrabold bg-[#FFC93C] text-[#0F1F1C] flex items-center gap-2" style={sticker(4, "#7DF9C1")}>Sign up for this hostel <MdArrowForward /></Link>
            <a href="#rooms" className="px-7 py-3.5 rounded-full font-extrabold bg-white text-[#0F1F1C]" style={sticker(4)}>See rooms</a>
          </div>
        </div>
      </section>

      <main className="max-w-6xl mx-auto px-5 pb-20">
        <div className="-mt-10 relative z-10 bg-white rounded-3xl p-5 grid grid-cols-2 md:grid-cols-4 gap-4" style={sticker(6)}>
          {[["Rooms", summary.totalRooms, "#DDF7EC"], ["Free beds", summary.freeBeds, "#FFF3CC"], ["Rent from", money(summary.minRent), "#FFE5DC"], ["Rent up to", money(summary.maxRent), "#E0F0FF"]].map(([l, v, bg]) => (
            <div key={l} className="rounded-2xl p-4 text-center" style={{ background: bg, border: "2px solid " + INK }}><div className="text-2xl font-extrabold" style={HEAD}>{v}</div><div className="text-xs font-bold text-[#0F1F1C]/60">{l}</div></div>
          ))}
        </div>

        {(hostel.about || hostel.description) && (
          <section id="about" className="mt-16 scroll-mt-20"><Reveal>
            <Head hand="About" title={"About " + hostel.name} />
            <p className="text-[#0F1F1C]/75 text-lg leading-relaxed max-w-3xl whitespace-pre-line">{hostel.about || hostel.description}</p>
            {hostel.about && hostel.description && <p className="mt-3 text-[#0F1F1C]/60 max-w-3xl">{hostel.description}</p>}
          </Reveal></section>
        )}

        {gallery.length > 0 && (
          <section id="gallery" className="mt-16 scroll-mt-20"><Reveal>
            <Head hand="Gallery" title="Take a look inside" />
            <div className="grid grid-cols-2 md:grid-cols-4 auto-rows-[140px] md:auto-rows-[190px] gap-3">
              {gallery.map((g, i) => (
                <button key={g.src} onClick={() => setBox({ items: gallery, i })} className={"hp-lift relative overflow-hidden rounded-2xl bg-[#16302B] " + (i === 0 && gallery.length > 2 ? "col-span-2 row-span-2" : "")} style={sticker(4)}>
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
                <div key={f} className="hp-lift bg-white rounded-2xl p-4 flex items-center gap-3" style={sticker(3)}>
                  <span className="w-11 h-11 rounded-full flex items-center justify-center text-xl flex-shrink-0" style={{ background: ["#7DF9C1", "#FFC93C", "#FF9A7A", "#9AD7FF"][i % 4], border: "2px solid " + INK }}>{featureIcon(f)}</span>
                  <span className="font-bold text-sm">{f}</span>
                </div>
              ))}
            </div>
          </Reveal></section>
        )}

        {mess && (
          <section id="mess" className="mt-16 scroll-mt-20"><Reveal>
            <div className="relative overflow-hidden rounded-3xl p-6 md:p-10 text-white" style={{ background: "linear-gradient(135deg,#0F1F1C 0%,#2A1F10 60%,#4A3014 100%)", border: "3px solid " + INK, boxShadow: "7px 7px 0 #FFC93C" }}>
              <Food kind="bowl" size={110} className="fd-float hidden md:block" style={{ position: "absolute", right: "4%", top: 20, "--r": "-8deg" }} />
              <Food kind="pizza" size={84} className="fd-wob hidden md:block" style={{ position: "absolute", right: "22%", top: 12, "--r": "-12deg" }} />
              <Food kind="chai" size={72} className="fd-float hidden md:block" style={{ position: "absolute", right: "13%", bottom: 18, "--r": "6deg", animationDelay: "-2s" }} />
              <div className="relative max-w-2xl">
                <span className="inline-block text-[11px] font-extrabold tracking-[0.18em] uppercase px-3 py-1 rounded-full bg-[#FFC93C] text-[#0F1F1C]">Hostel mess</span>
                <h2 className="mt-3 text-3xl md:text-5xl font-extrabold" style={HEAD}>{mess.name || "Home-style food, every day"}</h2>
                <p className="mt-3 text-[#D8CDB8] text-lg">{mess.description || "Fresh, hygienic meals cooked daily. Optional: you pay only if you join, and the fee is added to your rent bill."}</p>
                <div className="mt-5 flex flex-wrap gap-3">{(mess.meals || []).map((m, i) => (
                  <div key={m} className="flex items-center gap-2 pl-2 pr-4 py-2 rounded-2xl text-[#0F1F1C]" style={{ background: tone[i % 4], border: "2px solid " + INK, transform: "rotate(" + (i % 2 ? 1.5 : -1.5) + "deg)" }}><Food kind={MEAL_KIND[m] || "bowl"} size={34} /><span className="font-extrabold text-sm">{m}</span></div>
                ))}</div>
                <div className="mt-6 inline-block rounded-2xl px-6 py-3 text-[#0F1F1C] bg-[#FFC93C]" style={{ border: "3px solid #fff", boxShadow: "4px 4px 0 #7DF9C1" }}><span className="text-sm font-bold">Monthly mess fee </span><span className="text-3xl font-extrabold align-middle" style={HEAD}>{money(mess.monthlyFee)}</span></div>
              </div>
              <MessBoard mess={mess} dark />
              <div className="relative mt-6 grid sm:grid-cols-2 gap-4">
                {mess.weekendSpecial && <div className="rounded-3xl p-5 text-[#0F1F1C] bg-[#FFC93C]" style={{ border: "3px solid #fff" }}><p className="font-extrabold flex items-center gap-1.5" style={HEAD}><MdWbSunny /> Weekend special</p><p className="text-sm font-semibold whitespace-pre-line mt-1">{mess.weekendSpecial}</p></div>}
                {mess.festivalSpecial && <div className="rounded-3xl p-5 text-[#0F1F1C] bg-[#FF9A7A]" style={{ border: "3px solid #fff" }}><p className="font-extrabold flex items-center gap-1.5" style={HEAD}><MdCelebration /> Festival special</p><p className="text-sm font-semibold whitespace-pre-line mt-1">{mess.festivalSpecial}</p></div>}
              </div>
            </div>
          </Reveal></section>
        )}

        <section id="rooms" className="mt-16 scroll-mt-20"><Reveal>
          <Head hand="Rooms" title="Rooms and availability" sub="Pick the room that suits you, then sign up to send a request." />
          <div className="flex flex-wrap gap-2">{ROOM_TYPES.map(([k, l]) => <button key={k} onClick={() => setFilter(k)} className={"px-4 py-2 rounded-full text-sm font-extrabold " + (filter === k ? "bg-[#0F1F1C] text-[#7DF9C1]" : "bg-white text-[#0F1F1C]")} style={{ border: "2px solid " + INK }}>{l}</button>)}</div>
          {shown.length === 0 && <p className="mt-8 text-[#0F1F1C]/60">No rooms of this type.</p>}
          <div className="mt-6 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {shown.map((r) => {
              const free = Math.max(0, r.capacity - r.occupied);
              const rimgs = (r.images || []).map((p) => ({ src: imgUrl(p), cap: "Room " + r.roomNumber }));
              return (
                <div key={r._id} className="hp-lift bg-white rounded-3xl overflow-hidden" style={sticker(4)}>
                  <div className="relative h-44 bg-[#16302B] flex items-center justify-center overflow-hidden">
                    {rimgs[0] ? <img src={rimgs[0].src} alt={"Room " + r.roomNumber} loading="lazy" onClick={() => setBox({ items: rimgs, i: 0 })} className="hp-photo w-full h-full object-cover cursor-pointer" /> : <MdApartment className="text-[#7DF9C1]/70" size={44} />}
                    <span className="absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-extrabold" style={{ background: free ? "#7DF9C1" : "#FF9A7A", border: "2px solid " + INK }}>{free ? free + " free" : "Full"}</span>
                    <span className="absolute bottom-3 left-3 px-3 py-1.5 rounded-xl font-extrabold bg-[#FFC93C]" style={{ border: "2px solid " + INK, transform: "rotate(-3deg)", ...HEAD }}>{money(r.rent)}<span className="text-xs opacity-60">/mo</span></span>
                  </div>
                  <div className="p-4">
                    <div className="flex items-center justify-between"><div className="text-xl font-extrabold" style={HEAD}>Room {r.roomNumber}</div><div className="text-xs font-bold text-[#0F1F1C]/60 flex items-center gap-1 capitalize"><MdLayers /> Floor {r.floor} | {r.type}</div></div>
                    <div className="mt-3 flex gap-1.5">{Array.from({ length: Math.min(r.capacity, 8) }).map((_, i) => <span key={i} className="w-7 h-7 rounded-lg flex items-center justify-center text-base" style={{ background: i < r.occupied ? INK : "#7DF9C1", color: i < r.occupied ? "#7DF9C1" : INK, border: "2px solid " + INK }}><MdBed /></span>)}</div>
                    {r.facilities && r.facilities.length > 0 && <div className="mt-3 flex flex-wrap gap-1">{r.facilities.slice(0, 4).map((f) => <span key={f} className="px-2 py-0.5 rounded-full bg-[#F5F7F2] text-xs font-bold text-[#0F1F1C]/70">{f}</span>)}{r.facilities.length > 4 && <span className="px-2 py-0.5 rounded-full bg-[#FFC93C] text-xs font-extrabold">+{r.facilities.length - 4}</span>}</div>}
                  </div>
                </div>
              );
            })}
          </div>
        </Reveal></section>

        {(rules.length > 0 || activities.length > 0) && (
          <section id="rules" className="mt-16 scroll-mt-20 grid md:grid-cols-2 gap-8">
            {rules.length > 0 && <Reveal><Head hand="House rules" title="Good to know" /><ol className="bg-white rounded-3xl p-5 space-y-3" style={sticker(5)}>{rules.map((r, i) => <li key={i} className="flex gap-3 items-start"><span className="w-7 h-7 rounded-full bg-[#FF6A3D] text-white text-sm font-extrabold flex items-center justify-center flex-shrink-0">{i + 1}</span><span className="text-sm text-[#0F1F1C]/80 pt-0.5">{r}</span></li>)}</ol></Reveal>}
            {activities.length > 0 && <Reveal delay={100}><Head hand="Activities" title="Never a dull week" /><div className="grid gap-3">{activities.map((a, i) => <div key={i} className="hp-lift rounded-2xl p-4 flex items-center gap-3 font-bold" style={{ background: i % 2 ? "#7DF9C1" : "#FFC93C", ...sticker(3) }}><MdStar className="text-xl flex-shrink-0" /> {a}</div>)}</div></Reveal>}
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
                  <button key={m._id} onClick={() => setBox({ items, i: 0 })} className="hp-lift text-left bg-white rounded-3xl overflow-hidden" style={sticker(4)}>
                    <div className="h-48 bg-[#16302B] overflow-hidden"><img src={items[0].src} alt={m.title} loading="lazy" className="hp-photo w-full h-full object-cover" /></div>
                    <div className="p-4 flex items-center justify-between gap-2"><span className="font-extrabold" style={HEAD}>{m.title}</span><span className="text-xs font-bold px-2.5 py-1 rounded-full bg-[#F5F7F2] capitalize" style={{ border: "2px solid " + INK }}>{m.category}</span></div>
                  </button>
                );
              })}
            </div>
          </Reveal></section>
        )}

        <section id="contact" className="mt-16 scroll-mt-20"><Reveal>
          <div className="rounded-3xl bg-[#0F1F1C] text-white p-6 md:p-10" style={{ border: "3px solid #7DF9C1", boxShadow: "6px 6px 0 #7DF9C1" }}>
            <span className="text-[11px] font-extrabold tracking-[0.18em] uppercase text-[#7DF9C1]">Find us</span>
            <h2 className="mt-2 text-3xl md:text-4xl font-extrabold" style={HEAD}>Come visit {hostel.name}</h2>
            <div className="mt-5 grid md:grid-cols-2 gap-3 text-white/85">
              {place && <p className="flex items-start gap-2"><MdLocationOn className="text-[#FFC93C] text-xl flex-shrink-0" /> {place}</p>}
              {hostel.contactPhone && <p className="flex items-center gap-2"><MdPhone className="text-[#FFC93C] text-xl" /> {hostel.contactPhone}</p>}
              {hostel.contactEmail && <p className="flex items-center gap-2"><MdEmail className="text-[#FFC93C] text-xl" /> {hostel.contactEmail}</p>}
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              {hasMap && <a href={hostel.mapLink} target="_blank" rel="noreferrer" className="px-5 py-3 rounded-full font-extrabold bg-white text-[#0F1F1C] flex items-center gap-2"><MdMap /> Open in Maps</a>}
              <Link to={reg} className="px-5 py-3 rounded-full font-extrabold bg-[#FFC93C] text-[#0F1F1C]">Sign up for this hostel</Link>
              <Link to={log} className="px-5 py-3 rounded-full font-extrabold border-2 border-white/40">Log in</Link>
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
