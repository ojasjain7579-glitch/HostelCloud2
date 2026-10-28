import { useState, useEffect, useMemo } from "react";
import Layout from "../../components/common/Layout";
import { useAuth } from "../../context/AuthContext";
import { KitCSS, PageHead, Empty, Loading, ErrorBox, Reveal, INK, H, HAND, stk, API } from "../../components/student/StudentKit";
import { MdCelebration, MdPerson, MdPhotoLibrary, MdClose, MdChevronLeft, MdChevronRight, MdZoomIn } from "react-icons/md";

const TONE = { festival: "#FFC93C", trip: "#7DF9C1", party: "#FF6A3D", other: "#ffffff" };
const CATS = ["all", "festival", "trip", "party", "other"];

function usePhotoSrc(momentId, index, token) {
  const [src, setSrc] = useState("");
  useEffect(() => {
    let revoked = false;
    let objectUrl = "";
    (async () => {
      try {
        const res = await fetch(API + "/api/moments/" + momentId + "/image/" + index, { headers: { Authorization: "Bearer " + token } });
        if (!res.ok) return;
        const blob = await res.blob();
        objectUrl = URL.createObjectURL(blob);
        if (!revoked) setSrc(objectUrl);
      } catch (err) {}
    })();
    return () => { revoked = true; if (objectUrl) URL.revokeObjectURL(objectUrl); };
  }, [momentId, index, token]);
  return src;
}

function Photo({ m, index, token, className = "", onOpen }) {
  const src = usePhotoSrc(m._id, index, token);
  return (
    <button type="button" onClick={() => onOpen(m, index)} className={"mo-ph relative overflow-hidden bg-[#16302B] block " + className} aria-label="Open photo">
      {src ? <img src={src} alt="" className="mo-img w-full h-full object-cover" /> : <div className="w-full h-full animate-pulse bg-[#1F4A3E]" />}
      <span className="mo-zoom absolute inset-0 flex items-center justify-center bg-black/30 text-white text-3xl"><MdZoomIn /></span>
    </button>
  );
}

function Lightbox({ moment, token, start, onClose }) {
  const [i, setI] = useState(start);
  const n = moment.images.length;
  const src = usePhotoSrc(moment._id, i, token);
  useEffect(() => {
    const k = (e) => { if (e.key === "Escape") onClose(); if (e.key === "ArrowRight") setI((x) => (x + 1) % n); if (e.key === "ArrowLeft") setI((x) => (x - 1 + n) % n); };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [n, onClose]);
  return (
    <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4" onClick={onClose}>
      <button className="absolute top-4 right-4 text-white text-3xl" onClick={onClose} aria-label="Close"><MdClose /></button>
      {n > 1 && (<>
        <button className="absolute left-3 text-white text-5xl" onClick={(e) => { e.stopPropagation(); setI((i - 1 + n) % n); }} aria-label="Previous"><MdChevronLeft /></button>
        <button className="absolute right-3 text-white text-5xl" onClick={(e) => { e.stopPropagation(); setI((i + 1) % n); }} aria-label="Next"><MdChevronRight /></button>
      </>)}
      <figure className="max-w-4xl w-full" onClick={(e) => e.stopPropagation()}>
        {src ? <img src={src} alt="" className="max-h-[80vh] w-full object-contain rounded-xl" /> : <div className="h-64 flex items-center justify-center text-white/60">Loading...</div>}
        <figcaption className="mt-3 text-center text-white/80 text-sm">{moment.title} {"\u00B7"} {i + 1}/{n}</figcaption>
      </figure>
    </div>
  );
}

const who = (m) => (m.postedBy && m.postedBy.name) || m.posterName || "Former warden";
const when = (m) => new Date(m.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

function Tag({ m }) {
  return <span className="inline-block text-[11px] font-extrabold px-3 py-1 rounded-full capitalize" style={{ background: TONE[m.category] || "#fff", border: "2px solid " + INK, color: m.category === "party" ? "#fff" : INK }}>{m.category}</span>;
}

function Featured({ m, token, open }) {
  const n = m.images.length;
  return (
    <div className="mo-feat grid md:grid-cols-5 gap-0 rounded-3xl overflow-hidden bg-[#0F1F1C] text-white" style={{ border: "3px solid " + INK, boxShadow: "7px 7px 0 #7DF9C1" }}>
      <Photo m={m} index={0} token={token} onOpen={open} className="md:col-span-3 h-72 md:h-96" />
      <div className="md:col-span-2 p-6 md:p-7 flex flex-col">
        <span className="self-start text-[10px] font-extrabold tracking-widest px-3 py-1 rounded-full bg-[#FF6A3D]">LATEST</span>
        <h3 className="mt-3 text-3xl md:text-4xl font-extrabold leading-tight" style={H}>{m.title}</h3>
        <div className="mt-3 flex flex-wrap items-center gap-2"><Tag m={m} /><span className="text-xs font-semibold text-white/60 flex items-center gap-1"><MdPhotoLibrary /> {n} photo{n > 1 ? "s" : ""}</span></div>
        <p className="mt-3 text-xs font-semibold text-white/60 flex items-center gap-1"><MdPerson /> {who(m)} {"\u00B7"} {when(m)}</p>
        {n > 1 && (
          <div className="mt-auto pt-5 grid grid-cols-3 gap-2">
            {m.images.slice(1, 4).map((_, k) => <Photo key={k} m={m} index={k + 1} token={token} onOpen={open} className="h-20 rounded-xl" />)}
          </div>
        )}
      </div>
    </div>
  );
}

function MomentCard({ m, token, i, open }) {
  const src = usePhotoSrc(m._id, 0, token);
  const n = m.images.length;
  return (
    <div className="mo-card sk-in relative rounded-3xl overflow-hidden cursor-pointer" style={{ ...stk(5), height: i % 3 === 0 ? 340 : 280, animationDelay: i * 60 + "ms" }} onClick={() => open(m, 0)}>
      {src ? <img src={src} alt="" className="mo-img absolute inset-0 w-full h-full object-cover" /> : <div className="absolute inset-0 animate-pulse bg-[#1F4A3E]" />}
      <div className="absolute inset-0" style={{ background: "linear-gradient(0deg,rgba(15,31,28,.92) 0%,rgba(15,31,28,.1) 55%,transparent)" }} />
      <span className="absolute top-3 left-3"><Tag m={m} /></span>
      <span className="absolute top-3 right-3 text-xs font-extrabold px-2.5 py-1 rounded-full bg-white flex items-center gap-1" style={{ border: "2px solid " + INK }}><MdPhotoLibrary /> {n}</span>
      <div className="mo-meta absolute inset-x-0 bottom-0 p-4 text-white">
        <h3 className="text-xl font-extrabold leading-tight" style={H}>{m.title}</h3>
        <p className="text-[11px] font-semibold text-white/70 mt-1 flex items-center gap-1"><MdPerson /> {who(m)} {"\u00B7"} {when(m)}</p>
      </div>
    </div>
  );
}

function MomentsStudent() {
  const { token } = useAuth();
  const [moments, setMoments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [box, setBox] = useState(null);
  const [cat, setCat] = useState("all");

  useEffect(() => { fetchMoments(); }, []);

  const fetchMoments = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(API + "/api/moments", { headers: { Authorization: "Bearer " + token } });
      const data = await res.json();
      setMoments(res.ok && Array.isArray(data) ? data.filter((m) => Array.isArray(m.images) && m.images.length > 0) : []);
    } catch (err) {
      setError("Could not load moments.");
    } finally {
      setLoading(false);
    }
  };

  const shown = useMemo(() => (cat === "all" ? moments : moments.filter((m) => m.category === cat)), [moments, cat]);
  const photos = moments.reduce((s, m) => s + m.images.length, 0);
  const open = (m, i) => setBox({ m, i });
  const featured = shown[0];
  const rest = shown.slice(1);

  return (
    <Layout title="Moments">
      <KitCSS />
      <style>{`
        .mo-card{transition:transform .25s ease,box-shadow .25s ease}
        .mo-card:hover{transform:translate(-3px,-5px) rotate(-.6deg);box-shadow:9px 9px 0 ${INK}!important}
        .mo-img{transition:transform .7s ease}
        .mo-card:hover .mo-img,.mo-ph:hover .mo-img{transform:scale(1.08)}
        .mo-meta{transition:transform .3s ease}.mo-card:hover .mo-meta{transform:translateY(-4px)}
        .mo-zoom{opacity:0;transition:opacity .25s}.mo-ph:hover .mo-zoom{opacity:1}
        @keyframes moStat{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
        .mo-feat{animation:moStat .7s cubic-bezier(.2,.8,.2,1) both}
        @media (prefers-reduced-motion: reduce){.mo-card,.mo-img,.mo-meta,.mo-zoom,.mo-feat{transition:none;animation:none}}
      `}</style>
      <div className="space-y-6">
        <PageHead hand="the hostel's best bits" title="Hostel moments" sub="Festivals, trips and memories worth bragging about. Tap any photo to see it big."
          right={<div className="flex gap-3">
            <span className="px-4 py-2 rounded-2xl bg-[#7DF9C1] font-extrabold text-sm" style={{ border: "2px solid " + INK }}>{moments.length} moments</span>
            <span className="px-4 py-2 rounded-2xl bg-[#FFC93C] font-extrabold text-sm" style={{ border: "2px solid " + INK }}>{photos} photos</span>
          </div>} />

        <div className="flex gap-2 flex-wrap">
          {CATS.map((k) => (
            <button key={k} onClick={() => setCat(k)} className={"px-4 py-2 rounded-full text-sm font-extrabold capitalize transition-all " + (cat === k ? "bg-[#0F1F1C] text-[#7DF9C1]" : "bg-white hover:-translate-y-0.5")} style={{ border: "2px solid " + INK, boxShadow: cat === k ? "3px 3px 0 #7DF9C1" : "none" }}>{k}</button>
          ))}
        </div>

        {error && <ErrorBox>{error}</ErrorBox>}
        {loading ? <Loading text="Loading moments..." /> : shown.length === 0 ? (
          <Empty icon={<MdCelebration />} title="No moments here" text={moments.length ? "Nothing in this category yet." : "Your warden has not shared any photos yet."} />
        ) : (
          <>
            <Featured m={featured} token={token} open={open} />
            {rest.length > 0 && (
              <>
                <Reveal><p className="text-3xl text-[#FF6A3D] leading-none" style={HAND}>more memories</p></Reveal>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 items-start">
                  {rest.map((m, i) => <MomentCard key={m._id} m={m} token={token} i={i} open={open} />)}
                </div>
              </>
            )}
          </>
        )}
      </div>
      {box && <Lightbox moment={box.m} token={token} start={box.i} onClose={() => setBox(null)} />}
    </Layout>
  );
}

export default MomentsStudent;
