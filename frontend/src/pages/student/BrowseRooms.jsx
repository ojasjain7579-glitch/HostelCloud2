import { useState, useEffect, useCallback } from "react";
import { useAuth } from "../../context/AuthContext";
import { useApi, API } from "../../components/ui/Premium";
import { HzShell, Head, Num, inr } from "../../components/ui/Hz";
import RoomMap from "../../components/ui/RoomMap";
import { MdClose } from "react-icons/md";

const TYPES = [["single", "Single"], ["double", "Double"], ["triple", "Triple"], ["four", "4 sharing"]];
const TL = { single: "Single", double: "Double", triple: "Triple", four: "4 sharing" };
const BUD = [["any", "Any budget"], ["u5", "Under 5k"], ["m58", "5k to 8k"], ["o8", "Above 8k"]];
const inBud = (r, b) => b === "any" || (b === "u5" && r.rent < 5000) || (b === "m58" && r.rent >= 5000 && r.rent <= 8000) || (b === "o8" && r.rent > 8000);
const free = (r) => Math.max(0, (r.capacity || 1) - (r.occupied || 0));

const CSS = `
.br-st{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}
@media (max-width:800px){.br-st{grid-template-columns:repeat(2,minmax(0,1fr))}}
.br-s{background:linear-gradient(135deg,var(--h1),var(--h2));color:#fff;border-radius:20px;padding:14px 18px;animation:hz-up .5s backwards;animation-delay:calc(var(--i,0) * 70ms)}
.br-s b{display:block;font:800 28px 'Sora',sans-serif;letter-spacing:-.03em}
.br-s span{font-size:12.5px;font-weight:700;color:var(--acl)}
.br-f{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.br-c{border:1.5px solid var(--line);background:#fff;color:var(--ink);font:700 13px 'Manrope',sans-serif;padding:7px 14px;border-radius:99px;cursor:pointer;transition:transform .15s}
.br-c:hover{transform:translateY(-2px)}
.br-c.on{background:var(--dk);color:#fff;border-color:var(--dk)}
.br-sep{width:1px;height:22px;background:var(--line)}
.br-ban{border-radius:18px;padding:12px 16px;font-weight:700;font-size:14px;background:#FEF3C7;border:1px solid #FCD34D;color:#92400E}
.br-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:18px}
.br-cd{background:#fff;border:1px solid var(--line);border-radius:24px;overflow:hidden;cursor:pointer;box-shadow:var(--sh);animation:hz-up .5s backwards;animation-delay:calc(var(--i,0) * 45ms);transition:transform .2s,box-shadow .2s}
.br-cd:hover{transform:translateY(-6px);box-shadow:0 26px 36px -24px rgba(15,42,74,.6)}
.br-ci{position:relative;height:140px;background:linear-gradient(135deg,var(--ac),var(--dk2));display:flex;align-items:center;justify-content:center;overflow:hidden}
.br-ci img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform .5s}
.br-cd:hover .br-ci img{transform:scale(1.08)}
.br-ci>b{font:800 50px 'Sora',sans-serif;color:#fff;opacity:.9}
.br-tg{position:absolute;left:10px;top:10px;font:800 11.5px 'Manrope',sans-serif;background:rgba(255,255,255,.95);color:#0F172A;padding:3px 10px;border-radius:99px}
.br-cb{padding:14px 16px}
.br-cb b{font:800 20px 'Sora',sans-serif;letter-spacing:-.03em}
.br-cb small{color:var(--mute);font-weight:700;font-size:12.5px}
.br-d{display:flex;gap:5px;margin:9px 0}
.br-d i{width:14px;height:14px;border-radius:50%;border:2px solid var(--ac)}
.br-d i.f{background:var(--ac)}
.br-fc{display:flex;gap:6px;flex-wrap:wrap}
.br-fc span{font-size:11.5px;font-weight:700;background:var(--soft);padding:3px 9px;border-radius:99px}
.br-ov{position:fixed;inset:0;background:rgba(15,23,42,.5);z-index:70;animation:hz-in .2s both}
.br-dr{position:fixed;top:0;right:0;bottom:0;width:min(500px,100%);background:#fff;z-index:71;overflow:auto;box-shadow:-24px 0 40px rgba(0,0,0,.25);animation:dk-sl .3s cubic-bezier(.2,.8,.2,1)}
.br-gh{position:relative;height:210px;background:linear-gradient(135deg,var(--ac),var(--dk2));display:flex;align-items:center;justify-content:center;overflow:hidden}
.br-gh img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.br-gh>b{font:800 64px 'Sora',sans-serif;color:#fff;opacity:.9}
.br-x{position:absolute;right:14px;top:14px;z-index:2;width:38px;height:38px;border-radius:50%;border:0;background:rgba(255,255,255,.95);cursor:pointer;font-size:20px;display:flex;align-items:center;justify-content:center}
.br-th{display:flex;gap:8px;padding:10px 20px 0}
.br-th img{width:56px;height:44px;object-fit:cover;border-radius:10px;cursor:pointer;border:2px solid transparent}
.br-th img.on{border-color:var(--ac)}
.br-bd{padding:16px 20px 22px}
.br-bd h3{font:800 26px 'Sora',sans-serif;letter-spacing:-.03em}
.br-pr{font:800 22px 'Sora',sans-serif;color:var(--acText);margin-top:4px}
.br-l{display:block;font-size:13px;font-weight:700;margin:13px 0 5px}
.br-i{width:100%;background:var(--soft);border:1.5px solid var(--line);border-radius:12px;padding:11px 13px;font:500 15px 'Manrope',sans-serif;color:var(--ink);outline:none}
.br-i:focus{border-color:var(--ac);background:#fff}
.br-go{width:100%;height:50px;margin-top:18px;border:0;border-radius:99px;background:var(--dk);color:#fff;font:800 15.5px 'Manrope',sans-serif;cursor:pointer}
.br-go:disabled{opacity:.55;cursor:not-allowed}
.br-t{position:fixed;left:50%;bottom:28px;transform:translateX(-50%);background:var(--dk);color:#fff;font-weight:700;padding:12px 22px;border-radius:99px;z-index:95}
`;

export default function BrowseRooms() {
  const { token } = useAuth();
  const api = useApi(token);
  const [rooms, setRooms] = useState(null);
  const [me, setMe] = useState(null);
  const [mine, setMine] = useState([]);
  const [err, setErr] = useState("");
  const [view, setView] = useState("map");
  const [fl, setFl] = useState("all");
  const [ft, setFt] = useState("all");
  const [fb, setFb] = useState("any");
  const [open, setOpen] = useState(false);
  const [sel, setSel] = useState(null);
  const [gi, setGi] = useState(0);
  const [f, setF] = useState({ reason: "", message: "", aadhar: "", parentPhone: "", college: "", course: "" });
  const [file, setFile] = useState(null);
  const [fe, setFe] = useState("");
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState("");
  const say = (m) => { setToast(m); setTimeout(() => setToast(""), 3000); };

  const load = useCallback(async () => {
    const [a, b, c] = await Promise.all([api("/api/rooms"), api("/api/auth/me"), api("/api/room-requests/my")]);
    if (a.ok && Array.isArray(a.data)) { setRooms(a.data); setErr(""); } else setErr((a.data && a.data.message) || "Could not load rooms");
    if (b.ok) { setMe(b.data); setF((x) => Object.assign({}, x, { college: x.college || b.data.college || "", course: x.course || b.data.course || "", parentPhone: x.parentPhone || b.data.parentPhone || "" })); }
    if (c.ok && Array.isArray(c.data)) setMine(c.data);
  }, [api]);
  useEffect(() => { load(); }, [load]);

  const all = rooms || [];
  const floors = Array.from(new Set(all.map((r) => r.floor))).sort((a, b) => a - b);
  const shown = all.filter((r) => (fl === "all" || String(r.floor) === String(fl)) && (ft === "all" || r.type === ft) && inBud(r, fb) && (!open || free(r) > 0));
  const freeBeds = all.reduce((a, r) => a + free(r), 0);
  const cheapest = all.filter((r) => free(r) > 0).reduce((m, r) => (m === 0 || r.rent < m ? r.rent : m), 0);
  const stay = me && me.roomNumber;
  const pending = sel && mine.find((m) => m.status === "pending" && m.room && String(m.room._id || m.room) === String(sel._id));
  const pick = (r) => { setSel(r); setGi(0); setFe(""); };

  const submit = async () => {
    setFe("");
    const aad = f.aadhar.replace(/\s+/g, "");
    const par = f.parentPhone.replace(/\D/g, "");
    if (!f.reason.trim()) return setFe("Tell the warden why you want this room");
    if (!/^\d{12}$/.test(aad)) return setFe("Aadhaar number must be 12 digits");
    if (!file) return setFe("Please attach a photo of your Aadhaar");
    if (!/^\d{10}$/.test(par)) return setFe("Parent phone must be 10 digits");
    if (!f.college.trim() || !f.course.trim()) return setFe("College and course are required");
    const fd = new FormData();
    fd.append("roomId", sel._id);
    fd.append("message", f.message);
    fd.append("reason", f.reason.trim());
    fd.append("aadharNumber", aad);
    fd.append("aadharImage", file);
    fd.append("parentPhone", par);
    fd.append("college", f.college.trim());
    fd.append("course", f.course.trim());
    setBusy(true);
    const r = await api("/api/room-requests", "POST", fd);
    setBusy(false);
    if (r.ok) { say("Request sent for room " + sel.roomNumber); setSel(null); setFile(null); load(); } else setFe((r.data && r.data.message) || "Could not send the request");
  };

  const imgs = (sel && sel.images) || [];
  const setV = (k) => (e) => setF((x) => Object.assign({}, x, { [k]: e.target.value }));

  return (
    <HzShell title="Browse rooms">
      <style>{CSS}</style>
      <Head kicker="Student" em={"\u{1F50E}"} title="Find your room" sub="Walk the hostel floor by floor. Hover a door to open it, tap it to see the room." />
      {err && <div className="hz-err">{err}</div>}
      {!rooms && !err && <div className="hz-sk" style={{ height: 300 }} />}
      {stay && <div className="br-ban">You already stay in room {stay}. You can still look around.</div>}

      {rooms && (
        <>
          <div className="br-st">
            {[["Rooms", all.length], ["Free beds", freeBeds], ["Floors", floors.length], ["Cheapest free bed", cheapest, (v) => inr(Math.round(v))]].map((x, i) => (
              <div className="br-s" key={x[0]} style={{ "--i": i }}><b><Num v={x[1]} f={x[2]} /></b><span>{x[0]}</span></div>
            ))}
          </div>

          <div className="br-f">
            <button type="button" className={"br-c" + (view === "map" ? " on" : "")} onClick={() => setView("map")}>Hostel map</button>
            <button type="button" className={"br-c" + (view === "cards" ? " on" : "")} onClick={() => setView("cards")}>Cards</button>
            <span className="br-sep" />
            <button type="button" className={"br-c" + (open ? " on" : "")} onClick={() => setOpen((v) => !v)}>Only rooms with a free bed</button>
          </div>
          <div className="br-f">
            <button type="button" className={"br-c" + (fl === "all" ? " on" : "")} onClick={() => setFl("all")}>All floors</button>
            {floors.map((x) => <button type="button" key={x} className={"br-c" + (String(fl) === String(x) ? " on" : "")} onClick={() => setFl(x)}>{x === 0 ? "Ground" : "Floor " + x}</button>)}
            <span className="br-sep" />
            <button type="button" className={"br-c" + (ft === "all" ? " on" : "")} onClick={() => setFt("all")}>Any type</button>
            {TYPES.map((t) => <button type="button" key={t[0]} className={"br-c" + (ft === t[0] ? " on" : "")} onClick={() => setFt(t[0])}>{t[1]}</button>)}
            <span className="br-sep" />
            {BUD.map((b) => <button type="button" key={b[0]} className={"br-c" + (fb === b[0] ? " on" : "")} onClick={() => setFb(b[0])}>{b[1]}</button>)}
          </div>

          {view === "map" ? (
            <RoomMap rooms={shown} mode="student" selectedId={sel && sel._id} onPick={pick} />
          ) : shown.length === 0 ? (
            <p className="hz-empty">No rooms match these filters.</p>
          ) : (
            <div className="br-g">
              {shown.map((r, i) => (
                <div className="br-cd" key={r._id} style={{ "--i": i }} onClick={() => pick(r)}>
                  <div className="br-ci">
                    {r.images && r.images[0] ? <img src={API + "/uploads/rooms/" + r.images[0]} alt="" /> : <b>{r.roomNumber}</b>}
                    <span className="br-tg">{TL[r.type] || r.type} | {r.floor === 0 ? "Ground" : "Floor " + r.floor}</span>
                  </div>
                  <div className="br-cb">
                    <b>{inr(r.rent)}<small> / month</small></b>
                    <div className="br-d">{Array.from({ length: Math.min(r.capacity || 1, 8) }, (_, k) => <i key={k} className={k < (r.occupied || 0) ? "f" : ""} />)}</div>
                    <small>{free(r) ? free(r) + " bed" + (free(r) > 1 ? "s" : "") + " free" : "Full"} | Room {r.roomNumber}</small>
                    <div className="br-fc" style={{ marginTop: 8 }}>{(r.facilities || []).slice(0, 3).map((x) => <span key={x}>{x}</span>)}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {sel && (
        <>
          <div className="br-ov" onClick={() => !busy && setSel(null)} />
          <aside className="br-dr">
            <div className="br-gh">
              {imgs[gi] ? <img src={API + "/uploads/rooms/" + imgs[gi]} alt="" /> : <b>{sel.roomNumber}</b>}
              <button type="button" className="br-x" onClick={() => setSel(null)} aria-label="Close"><MdClose /></button>
            </div>
            {imgs.length > 1 && <div className="br-th">{imgs.map((x, k) => <img key={x} className={k === gi ? "on" : ""} src={API + "/uploads/rooms/" + x} alt="" onClick={() => setGi(k)} />)}</div>}
            <div className="br-bd">
              <h3>Room {sel.roomNumber}</h3>
              <p style={{ color: "var(--mute)", fontWeight: 700 }}>{TL[sel.type] || sel.type} | {sel.floor === 0 ? "Ground floor" : "Floor " + sel.floor} | {free(sel)} of {sel.capacity} beds free</p>
              <p className="br-pr">{inr(sel.rent)} <small style={{ fontSize: 14, color: "var(--mute)" }}>/ month</small></p>
              {(sel.facilities || []).length > 0 && <div className="br-fc" style={{ marginTop: 12 }}>{sel.facilities.map((x) => <span key={x}>{x}</span>)}</div>}

              {stay ? <div className="br-ban" style={{ marginTop: 16 }}>You already have room {stay}, so you cannot request another one.</div>
                : pending ? <div className="br-ban" style={{ marginTop: 16 }}>You already asked for this room. Please wait for your warden.</div>
                : free(sel) === 0 ? <div className="br-ban" style={{ marginTop: 16 }}>This room is full right now.</div>
                : (
                  <>
                    <p style={{ font: "800 17px 'Sora',sans-serif", marginTop: 20 }}>Request this room</p>
                    {fe && <div className="hz-err" style={{ marginTop: 10 }}>{fe}</div>}
                    <label className="br-l">Why do you want this room? *</label>
                    <textarea className="br-i" rows={3} value={f.reason} onChange={setV("reason")} />
                    <label className="br-l">Message to the warden</label>
                    <input className="br-i" value={f.message} onChange={setV("message")} />
                    <label className="br-l">Aadhaar number (12 digits) *</label>
                    <input className="br-i" inputMode="numeric" maxLength={14} value={f.aadhar} onChange={setV("aadhar")} />
                    <label className="br-l">Photo of your Aadhaar *</label>
                    <input className="br-i" type="file" accept="image/*" onChange={(e) => setFile((e.target.files && e.target.files[0]) || null)} />
                    <label className="br-l">Parent phone (10 digits) *</label>
                    <input className="br-i" inputMode="numeric" maxLength={10} value={f.parentPhone} onChange={setV("parentPhone")} />
                    <label className="br-l">College *</label>
                    <input className="br-i" value={f.college} onChange={setV("college")} />
                    <label className="br-l">Course *</label>
                    <input className="br-i" value={f.course} onChange={setV("course")} />
                    <button type="button" className="br-go" disabled={busy} onClick={submit}>{busy ? "Sending..." : "Send request"}</button>
                  </>
                )}
            </div>
          </aside>
        </>
      )}
      {toast && <div className="br-t">{toast}</div>}
    </HzShell>
  );
}
