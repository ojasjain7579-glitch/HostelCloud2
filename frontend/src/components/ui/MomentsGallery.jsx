import { useState, useEffect, useCallback } from "react";
import { useAuth } from "../../context/AuthContext";
import { useApi } from "./Premium";
import { AuthImg } from "./Desk";
import { HzShell, Head, ago } from "./Hz";
import { MdAdd, MdClose, MdDelete, MdChevronLeft, MdChevronRight } from "react-icons/md";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";
const CATS = [["festival", "Festival", "\u{1FA94}"], ["trip", "Trip", "\u{1F68C}"], ["party", "Party", "\u{1F389}"], ["other", "Other", "\u2728"]];
const em = (c) => (CATS.find((x) => x[0] === c) || CATS[3])[2];

const CSS = `
.mg-g{columns:3 260px;column-gap:16px}
.mg-c{break-inside:avoid;margin-bottom:16px;background:#fff;border:1px solid var(--line);border-radius:20px;overflow:hidden;box-shadow:var(--sh);cursor:pointer;animation:hz-up .5s backwards;animation-delay:calc(var(--i,0) * 50ms);transition:transform .2s,box-shadow .2s}
.mg-c:hover{transform:translateY(-4px) rotate(-.4deg);box-shadow:0 24px 34px -24px rgba(15,23,42,.6)}
.mg-im{position:relative;background:var(--soft)}
.mg-im img,.mg-im .dk-ph{width:100%;display:block;min-height:170px;object-fit:cover}
.mg-n{position:absolute;right:10px;top:10px;background:rgba(15,23,42,.75);color:#fff;font:800 12px 'Manrope',sans-serif;padding:3px 10px;border-radius:99px}
.mg-b{padding:13px 15px 14px}
.mg-b b{display:block;font:800 16px 'Sora',sans-serif;letter-spacing:-.02em}
.mg-b small{color:var(--mute);font-size:12.5px}
.mg-x{margin-top:10px;display:flex;justify-content:flex-end}
.mg-lb{position:fixed;inset:0;z-index:90;background:rgba(5,10,20,.92);display:flex;align-items:center;justify-content:center;padding:20px}
.mg-lb img{max-width:min(94vw,1100px);max-height:80vh;border-radius:14px;box-shadow:0 30px 60px rgba(0,0,0,.6)}
.mg-lc{position:absolute;left:0;right:0;bottom:22px;text-align:center;color:#fff;font-weight:700}
.mg-nv{position:absolute;top:50%;width:48px;height:48px;border-radius:50%;border:0;background:rgba(255,255,255,.15);color:#fff;font-size:28px;cursor:pointer;display:flex;align-items:center;justify-content:center}
.mg-nv.l{left:18px}
.mg-nv.r{right:18px}
.mg-cl{position:absolute;right:18px;top:18px;width:44px;height:44px;border-radius:50%;border:0;background:rgba(255,255,255,.15);color:#fff;font-size:24px;cursor:pointer;display:flex;align-items:center;justify-content:center}
.mg-pv{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:10px}
.mg-pv img{width:100%;aspect-ratio:1/1;object-fit:cover;border-radius:10px}
.mg-e{text-align:center;padding:50px 10px;color:var(--mute)}
.mg-e div{font-size:56px}
`;

export default function MomentsGallery({ canPost, kicker }) {
  const { token } = useAuth();
  const api = useApi(token);
  const [list, setList] = useState(null);
  const [err, setErr] = useState("");
  const [lb, setLb] = useState(null);
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [cat, setCat] = useState("festival");
  const [files, setFiles] = useState([]);
  const [fe, setFe] = useState("");
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState("");
  const say = (m) => { setToast(m); setTimeout(() => setToast(""), 2600); };

  const load = useCallback(async () => {
    const r = await api("/api/moments");
    if (r.ok) { setList(Array.isArray(r.data) ? r.data : (r.data && r.data.items) || []); setErr(""); } else setErr((r.data && r.data.message) || "Could not load moments");
  }, [api]);
  useEffect(() => { load(); }, [load]);

  const previews = files.map((f) => URL.createObjectURL(f));
  useEffect(() => () => previews.forEach((u) => URL.revokeObjectURL(u)), [files]);

  const post = async () => {
    setFe("");
    if (!title.trim()) return setFe("Give the moment a title");
    if (!files.length) return setFe("Add at least one photo");
    const fd = new FormData();
    fd.append("title", title.trim());
    fd.append("category", cat);
    files.forEach((f) => fd.append("images", f));
    setBusy(true);
    const r = await api("/api/moments", "POST", fd);
    setBusy(false);
    if (r.ok) { setOpen(false); setTitle(""); setFiles([]); say("Moment shared"); load(); } else setFe((r.data && r.data.message) || "Could not share it");
  };
  const del = async (m) => {
    if (!window.confirm("Delete this moment?")) return;
    const r = await api("/api/moments/" + m._id, "DELETE");
    say(r.ok ? "Moment deleted" : (r.data && r.data.message) || "Could not delete");
    load();
  };
  const img = (m, i) => API + "/api/moments/" + m._id + "/image/" + i;
  const step = (d) => setLb((s) => ({ m: s.m, i: (s.i + d + s.m.images.length) % s.m.images.length }));

  return (
    <HzShell title="Moments">
      <style>{CSS}</style>
      <Head kicker={kicker} em={"\u{1F389}"} title="Hostel moments" sub="Festivals, trips and parties from your hostel.">
        {canPost && <button type="button" className="hz-btn main" onClick={() => { setOpen(true); setFe(""); }}><MdAdd /> Share a moment</button>}
      </Head>
      {err && <div className="hz-err">{err}</div>}
      {!list && !err && <div className="hz-sk" style={{ height: 240 }} />}
      {list && list.length === 0 && <div className="mg-e"><div>{"\u{1F4F8}"}</div><p style={{ fontWeight: 800, fontSize: 18, marginTop: 6 }}>No moments yet</p><p>{canPost ? "Share the first one." : "Your warden will share photos here."}</p></div>}
      {list && list.length > 0 && (
        <div className="mg-g">
          {list.map((m, i) => (
            <div className="mg-c" key={m._id} style={{ "--i": i }} onClick={() => (m.images || []).length && setLb({ m, i: 0 })}>
              <div className="mg-im">
                {(m.images || []).length ? <AuthImg src={img(m, 0)} alt={m.title} /> : <div className="dk-ph" />}
                {(m.images || []).length > 1 && <span className="mg-n">{m.images.length} photos</span>}
              </div>
              <div className="mg-b">
                <b>{em(m.category)} {m.title}</b>
                <small>{m.posterName || (m.postedBy && m.postedBy.name) || "Warden"} | {ago(m.createdAt)}</small>
                {canPost && <div className="mg-x"><button type="button" className="dk-bt no" onClick={(e) => { e.stopPropagation(); del(m); }}><MdDelete /> Delete</button></div>}
              </div>
            </div>
          ))}
        </div>
      )}

      {lb && (
        <div className="mg-lb" onClick={() => setLb(null)}>
          <button type="button" className="mg-cl" onClick={() => setLb(null)} aria-label="Close"><MdClose /></button>
          {lb.m.images.length > 1 && <button type="button" className="mg-nv l" onClick={(e) => { e.stopPropagation(); step(-1); }} aria-label="Previous"><MdChevronLeft /></button>}
          <div onClick={(e) => e.stopPropagation()}><AuthImg key={lb.m._id + lb.i} src={img(lb.m, lb.i)} alt={lb.m.title} /></div>
          {lb.m.images.length > 1 && <button type="button" className="mg-nv r" onClick={(e) => { e.stopPropagation(); step(1); }} aria-label="Next"><MdChevronRight /></button>}
          <div className="mg-lc">{lb.m.title} | {lb.i + 1} of {lb.m.images.length}</div>
        </div>
      )}

      {open && (
        <>
          <div className="dk-ov" onClick={() => !busy && setOpen(false)} />
          <aside className="dk-dr">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h3>Share a moment</h3>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close" style={{ background: "none", border: 0, fontSize: 24, cursor: "pointer" }}><MdClose /></button>
            </div>
            {fe && <div className="hz-err" style={{ marginTop: 12 }}>{fe}</div>}
            <label className="dk-l2">Title *</label>
            <input className="dk-i" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Diwali night" />
            <label className="dk-l2">Type</label>
            <select className="dk-i" value={cat} onChange={(e) => setCat(e.target.value)}>{CATS.map((c) => <option key={c[0]} value={c[0]}>{c[1]}</option>)}</select>
            <label className="dk-l2">Photos (up to 6) *</label>
            <input className="dk-i" type="file" multiple accept="image/*" onChange={(e) => setFiles(Array.from(e.target.files || []).slice(0, 6))} />
            {previews.length > 0 && <div className="mg-pv">{previews.map((u) => <img key={u} src={u} alt="" />)}</div>}
            <div className="dk-row"><button type="button" onClick={() => setOpen(false)}>Cancel</button><button type="button" className="ok" disabled={busy} onClick={post}>{busy ? "Sharing..." : "Share"}</button></div>
          </aside>
        </>
      )}
      {toast && <div className="dk-toast">{toast}</div>}
    </HzShell>
  );
}

export const WardenMoments = () => <MomentsGallery canPost kicker="Warden" />;
export const StudentMoments = () => <MomentsGallery kicker="Student" />;
