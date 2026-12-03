import { useState, useEffect, useCallback, useMemo } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useApi, API } from "../../components/ui/Premium";
import { HzShell, Head, Ring, Badge, C } from "../../components/ui/Hz";
import { MdAdd, MdSwapHoriz, MdDelete, MdSave, MdCloudUpload, MdCheckCircle, MdRadioButtonUnchecked, MdVerified, MdLocationOn } from "react-icons/md";

const TYPES = [["boys", "\u{1F6B9}", "Boys"], ["girls", "\u{1F6BA}", "Girls"], ["coed", "\u{1F465}", "Co-ed"]];
const PRESET = [["WiFi", "\u{1F4F6}"], ["Mess / Food", "\u{1F37D}\uFE0F"], ["Laundry", "\u{1F9FA}"], ["CCTV", "\u{1F4F9}"], ["Parking", "\u{1F17F}\uFE0F"], ["Study Room", "\u{1F4DA}"], ["AC Rooms", "\u2744\uFE0F"], ["Power Backup", "\u{1F50B}"], ["Hot Water", "\u{1F6BF}"], ["RO Water", "\u{1F4A7}"], ["Gym", "\u{1F3CB}\uFE0F"], ["Housekeeping", "\u{1F9F9}"], ["Lift", "\u{1F6D7}"], ["Common TV", "\u{1F4FA}"]];
const ST = { approved: [C.mint, "Live"], pending: [C.sun, "Pending"], rejected: [C.coral, "Rejected"], suspended: [C.coral, "Suspended"], draft: ["#8A9A92", "Draft"] };
const FIELDS = ["name", "tagline", "type", "city", "locality", "state", "pincode", "address", "mapLink", "contactPhone", "contactEmail", "description", "about", "rules", "activities"];

const CSS = `
.mh-sw{display:flex;gap:10px;flex-wrap:wrap}
.mh-pill{display:flex;align-items:center;gap:10px;background:#fff;border:1.5px solid #E3E8DF;border-radius:16px;padding:10px 14px;cursor:pointer;transition:transform .15s,border-color .2s,box-shadow .2s}
.mh-pill:hover{transform:translateY(-2px)}
.mh-pill.on{border-color:#0F1F1C;box-shadow:0 12px 20px -14px rgba(15,31,28,.6)}
.mh-pill b{font:800 15px 'Sora',sans-serif}
.mh-pill small{display:block;color:#5B6E65;font-size:12.5px}
.mh-prev{position:relative;overflow:hidden;border-radius:26px;color:#fff;background-color:#0c1d19;background-size:cover;background-position:center;border:1px solid rgba(125,249,193,.25);box-shadow:0 30px 56px -34px rgba(0,0,0,.7);animation:hz-up .5s both}
.mh-prev::before{content:"";position:absolute;inset:0;background:radial-gradient(420px 220px at 95% -20%,rgba(125,249,193,.3),transparent 70%)}
.mh-pin{position:relative;z-index:1;display:flex;gap:22px;align-items:center;justify-content:space-between;flex-wrap:wrap;padding:24px 26px}
.mh-pn{font:800 clamp(24px,3.4vw,38px) 'Sora',sans-serif;letter-spacing:-.03em;line-height:1.1}
.mh-pt{font:700 21px 'Caveat',cursive;color:#7DF9C1;margin-top:2px}
.mh-pm{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}
.mh-tag{display:inline-flex;align-items:center;gap:6px;font-size:12.5px;font-weight:700;padding:5px 12px;border-radius:99px;background:rgba(255,255,255,.13);border:1px solid rgba(255,255,255,.2)}
.mh-comp{display:flex;gap:16px;align-items:center;background:rgba(255,255,255,.09);border:1px solid rgba(255,255,255,.16);border-radius:20px;padding:14px 18px;backdrop-filter:blur(8px)}
.mh-comp ul{list-style:none;margin:0;padding:0;display:grid;gap:3px;font-size:13px}
.mh-comp li{display:flex;gap:6px;align-items:center;color:rgba(255,255,255,.85)}
.mh-comp li.ok{color:#7DF9C1}
.mh-cols{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);gap:18px;align-items:start}
@media (max-width:1100px){.mh-cols{grid-template-columns:minmax(0,1fr)}}
.mh-stack{display:grid;gap:18px}
.mh-sec{background:#fff;border:1px solid #E3E8DF;border-radius:22px;padding:20px;box-shadow:0 1px 2px rgba(20,32,28,.05),0 14px 30px -22px rgba(20,32,28,.25);animation:hz-up .5s both;animation-delay:calc(var(--i,0)*60ms)}
.mh-sh{display:flex;gap:10px;align-items:center;margin-bottom:14px}
.mh-sh em{font-style:normal;width:36px;height:36px;border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:19px;background:#F1F5EE;transform:rotate(-6deg)}
.mh-sh b{font:800 18px 'Sora',sans-serif;color:#14201C}
.mh-sh small{display:block;color:#5B6E65;font-size:13px;font-weight:500}
.mh-g2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
@media (max-width:620px){.mh-g2{grid-template-columns:minmax(0,1fr)}}
.mh-l{display:block;font-size:13px;font-weight:700;color:#33443c;margin-bottom:5px}
.mh-i{width:100%;background:#FAFBF8;border:1.5px solid #E3E8DF;border-radius:13px;padding:11px 13px;font:500 15px 'Manrope',sans-serif;color:#14201C;outline:none;transition:border-color .2s,box-shadow .2s,background .2s}
.mh-i:focus{background:#fff;border-color:#1FCB8D;box-shadow:0 0 0 4px rgba(31,203,141,.18)}
textarea.mh-i{resize:vertical;min-height:84px}
.mh-types{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.mh-type{border:2px solid #E3E8DF;background:#FAFBF8;border-radius:16px;padding:12px 8px;text-align:center;cursor:pointer;font:700 14px 'Manrope',sans-serif;color:#33443c;transition:transform .15s,border-color .2s,background .2s}
.mh-type span{display:block;font-size:28px;margin-bottom:2px}
.mh-type:hover{transform:translateY(-2px)}
.mh-type.on{border-color:#0F1F1C;background:#0F1F1C;color:#fff}
.mh-chips{display:flex;flex-wrap:wrap;gap:8px}
.mh-chip{display:inline-flex;align-items:center;gap:7px;border:1.5px solid #E3E8DF;background:#FAFBF8;color:#33443c;font:700 14px 'Manrope',sans-serif;padding:8px 14px;border-radius:99px;cursor:pointer;transition:transform .15s,background .2s}
.mh-chip:hover{transform:translateY(-2px) rotate(-1deg)}
.mh-chip.on{background:#D9F6E6;border-color:#1FCB8D;color:#0B5F43}
.mh-add{display:flex;gap:8px;margin-top:12px}
.mh-ph{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.mh-im{position:relative;aspect-ratio:4/3;border-radius:16px;overflow:hidden;background:#E8EDE5;animation:hz-pop .5s both}
.mh-im:first-child{grid-column:span 2;aspect-ratio:16/9}
.mh-im img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .4s}
.mh-im:hover img{transform:scale(1.06)}
.mh-cv{position:absolute;left:8px;top:8px;background:#0F1F1C;color:#7DF9C1;font:800 11px 'Manrope',sans-serif;letter-spacing:.08em;padding:3px 9px;border-radius:99px}
.mh-x{position:absolute;right:8px;top:8px;width:32px;height:32px;border-radius:50%;border:0;background:rgba(255,255,255,.95);color:#D6452B;display:flex;align-items:center;justify-content:center;font-size:18px;cursor:pointer;opacity:0;transition:opacity .2s}
.mh-im:hover .mh-x{opacity:1}
.mh-new{outline:3px dashed #1FCB8D;outline-offset:-3px}
.mh-up{display:flex;flex-direction:column;align-items:center;gap:4px;border:2px dashed #BFD0C5;border-radius:18px;padding:20px;text-align:center;cursor:pointer;background:#FAFBF8;color:#33443c;font-weight:600;margin-top:12px;transition:background .2s,border-color .2s}
.mh-up:hover{background:#F1F8F3;border-color:#1FCB8D}
.mh-up svg{font-size:30px;color:#0B7A55}
.mh-up small{color:#6f8379;font-weight:500}
.mh-save{position:sticky;bottom:14px;z-index:6;display:flex;gap:12px;align-items:center;justify-content:space-between;flex-wrap:wrap;background:#0F1F1C;color:#fff;border-radius:20px;padding:12px 16px 12px 20px;box-shadow:0 26px 40px -18px rgba(0,0,0,.6);animation:hz-up .35s both}
.mh-save b{font:700 20px 'Caveat',cursive;color:#7DF9C1}
@media (prefers-reduced-motion:reduce){.mh-sec,.mh-prev,.mh-im,.mh-save{animation:none}}
`;

export default function MyHostel() {
  const { token, updateUser } = useAuth();
  const api = useApi(token);
  const [list, setList] = useState([]);
  const [active, setActive] = useState(null);
  const [h, setH] = useState(null);
  const [form, setForm] = useState({});
  const [feat, setFeat] = useState([]);
  const [files, setFiles] = useState([]);
  const [orig, setOrig] = useState("");
  const [custom, setCustom] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const say = (m) => { setMsg(m); setTimeout(() => setMsg(""), 2600); };
  const sigOf = (f, ft, n) => JSON.stringify([f, ft]) + "|" + n;

  const fill = (x) => {
    const o = {};
    FIELDS.forEach((k) => { o[k] = Array.isArray(x[k]) ? x[k].join("\n") : x[k] || ""; });
    if (!o.type) o.type = "coed";
    const ft = Array.isArray(x.features) ? x.features : [];
    setForm(o); setFeat(ft); setFiles([]); setOrig(sigOf(o, ft, 0));
  };

  const load = useCallback(async () => {
    const a = await api("/api/hostel-admin/hostels");
    if (a.ok) { setList(a.data.hostels || []); setActive(a.data.active); }
    const b = await api("/api/hostel-admin/hostel");
    if (b.ok) { setH(b.data); fill(b.data); setErr(""); } else setErr(b.data.message || "Could not load your hostel");
  }, [api]);
  useEffect(() => { load(); }, [load]);

  const previews = useMemo(() => files.map((f) => URL.createObjectURL(f)), [files]);
  useEffect(() => () => previews.forEach((u) => URL.revokeObjectURL(u)), [previews]);

  const dirty = h && sigOf(form, feat, files.length) !== orig;
  const set = (k) => (e) => setForm((s) => ({ ...s, [k]: e.target.value }));
  const toggle = (n) => setFeat((l) => (l.includes(n) ? l.filter((x) => x !== n) : [...l, n]));
  const addCustom = () => { const v = custom.trim().slice(0, 40); if (v && !feat.includes(v)) setFeat((l) => [...l, v]); setCustom(""); };

  const imgs = (h && h.images) || [];
  const checks = h ? [
    ["Hostel photos", imgs.length > 0], ["Short description", !!form.description], ["Contact phone", !!form.contactPhone],
    ["Contact email", !!form.contactEmail], ["Map link", !!form.mapLink], ["3 or more facilities", feat.length >= 3], ["House rules", !!form.rules],
  ] : [];
  const pct = checks.length ? Math.round((checks.filter((c) => c[1]).length * 100) / checks.length) : 0;

  const save = async () => {
    if (!form.name || !form.name.trim()) return say("Hostel name cannot be empty");
    if (imgs.length + files.length > 6) return say("A hostel can have at most 6 photos");
    setBusy(true); setErr("");
    const fd = new FormData();
    FIELDS.forEach((k) => fd.append(k, form[k] || ""));
    fd.append("features", feat.join("\n"));
    files.forEach((f) => fd.append("images", f));
    const r = await api("/api/hostel-admin/hostel", "PUT", fd);
    setBusy(false);
    if (r.ok) { setH(r.data); fill(r.data); say("Saved. Students now see the new details."); } else setErr(r.data.message || "Could not save");
  };
  const discard = () => { if (h) fill(h); };
  const delImg = async (img) => {
    const r = await api("/api/hostel-admin/hostel/images/" + img.split("/").pop(), "DELETE");
    if (r.ok) { setH(r.data); say("Photo removed"); } else say(r.data.message || "Failed");
  };
  const swap = async (x) => {
    const r = await api("/api/hostel-admin/switch", "POST", { hostelId: x._id });
    if (r.ok) { updateUser({ hostel: x._id, hostelName: x.name }); say("Now managing " + x.name); load(); } else say(r.data.message || "Could not switch");
  };
  const pickFiles = (e) => {
    const picked = Array.from(e.target.files || []).filter((f) => /^image\/(jpeg|png|webp)$/.test(f.type) && f.size <= 3 * 1024 * 1024);
    if (picked.length !== (e.target.files || []).length) say("Only JPG, PNG or WebP up to 3 MB are accepted");
    setFiles((l) => l.concat(picked).slice(0, 6));
    e.target.value = "";
  };

  const cover = imgs[0] ? API + "/" + imgs[0] : "";
  const s = h && (ST[h.verificationStatus] || ST.draft);

  return (
    <HzShell title="My Hostel">
      <style>{CSS}</style>
      <Head kicker="Hostel Admin" em={"\u{1F3E2}"} title="My hostel" sub="This is what students see. Keep it complete and they will trust it.">
        <Link to="/hosteladmin/add-hostel" className="hz-btn main"><MdAdd /> Add another hostel</Link>
      </Head>
      {err && <div className="hz-err">{err}</div>}
      {!h && !err && <div className="hz-sk" style={{ height: 220 }} />}

      {list.length > 1 && (
        <div className="mh-sw">
          {list.map((x) => { const st = ST[x.verificationStatus] || ST.draft; const on = String(x._id) === String(active); return (
            <div key={x._id} className={"mh-pill" + (on ? " on" : "")} onClick={() => !on && x.verificationStatus === "approved" && swap(x)}>
              <div><b>{x.name}</b><small>{x.city}</small></div>
              <Badge color={st[0]}>{st[1]}</Badge>
              {on ? <MdCheckCircle style={{ color: "#0B7A55", fontSize: 20 }} /> : x.verificationStatus === "approved" && <MdSwapHoriz style={{ fontSize: 20 }} />}
            </div>
          ); })}
        </div>
      )}

      {h && (
        <>
          <div className="mh-ban">
            <style>{`
.mh-ban{display:flex;gap:18px;align-items:center;flex-wrap:wrap;background:#fff;border:1px solid #E3E8DF;border-radius:22px;padding:16px 20px;box-shadow:0 1px 2px rgba(20,32,28,.05),0 14px 30px -22px rgba(20,32,28,.25);animation:hz-up .5s both}
.mh-bt{width:84px;height:84px;border-radius:20px;overflow:hidden;flex:none;background:linear-gradient(135deg,#1FCB8D,#0F5C45);color:#fff;display:flex;align-items:center;justify-content:center;font:800 34px 'Sora',sans-serif}
.mh-bt img{width:100%;height:100%;object-fit:cover;display:block}
.mh-bi{flex:1;min-width:220px}
.mh-bi h2{font:800 26px 'Sora',sans-serif;letter-spacing:-.03em;color:#14201C;line-height:1.15}
.mh-bi p{color:#5B6E65;margin-top:3px;font-size:15px}
.mh-bm{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}
.mh-bm span{display:inline-flex;gap:6px;align-items:center;font-size:12.5px;font-weight:700;padding:4px 11px;border-radius:99px;background:#F1F5EE;border:1px solid #E3E8DF;color:#33443c}
.mh-bm span.ok{background:#DDF5EA;border-color:#9fdcc0;color:#0B6B4B}
.mh-bc{display:flex;gap:14px;align-items:center;padding:8px 14px;border-radius:18px;background:#F6F9F3;border:1px solid #E3E8DF}
.mh-bc b{display:block;font:800 16px 'Sora',sans-serif;color:#14201C}
.mh-bc small{color:#5B6E65;font-size:13px}
            `}</style>
            <div className="mh-bt">{cover ? <img src={cover} alt="" /> : (form.name || h.name || "H").charAt(0).toUpperCase()}</div>
            <div className="mh-bi">
              <h2>{form.name || h.name}</h2>
              <p>{form.tagline || "Add a tagline so students remember you"}</p>
              <div className="mh-bm">
                <span>{(TYPES.find((t) => t[0] === form.type) || TYPES[2])[1]} {(TYPES.find((t) => t[0] === form.type) || TYPES[2])[2]}</span>
                {(form.locality || form.city) && <span><MdLocationOn /> {[form.locality, form.city].filter(Boolean).join(", ")}</span>}
                {h.verificationStatus === "approved" && <span className="ok"><MdVerified /> Verified</span>}
                {s && <span>{s[1]}</span>}
              </div>
            </div>
            <div className="mh-bc">
              <Ring value={pct} size={64} color={C.mint} label={pct + "%"} />
              <div>
                <b>Profile complete</b>
                <small>{checks.filter((x) => !x[1]).length === 0 ? "Everything is filled in" : "Next: " + checks.filter((x) => !x[1])[0][0]}</small>
              </div>
            </div>
          </div>

          <div className="mh-cols">
            <div className="mh-stack">
              <div className="mh-sec" style={{ "--i": 0 }}>
                <div className="mh-sh"><em>{"\u{1F3E0}"}</em><div><b>The basics</b><small>Name, tagline and who it is for</small></div></div>
                <div className="mh-g2">
                  <div><label className="mh-l">Hostel name</label><input className="mh-i" value={form.name || ""} onChange={set("name")} /></div>
                  <div><label className="mh-l">Tagline</label><input className="mh-i" placeholder="e.g. Home away from home" value={form.tagline || ""} onChange={set("tagline")} /></div>
                </div>
                <label className="mh-l" style={{ marginTop: 14 }}>Hostel type</label>
                <div className="mh-types">
                  {TYPES.map((t) => <div key={t[0]} className={"mh-type" + (form.type === t[0] ? " on" : "")} onClick={() => setForm((f) => ({ ...f, type: t[0] }))}><span>{t[1]}</span>{t[2]}</div>)}
                </div>
              </div>

              <div className="mh-sec" style={{ "--i": 1 }}>
                <div className="mh-sh"><em>{"\u{1F4CD}"}</em><div><b>Location</b><small>Where students will find you</small></div></div>
                <div className="mh-g2">
                  <div><label className="mh-l">City</label><input className="mh-i" value={form.city || ""} onChange={set("city")} /></div>
                  <div><label className="mh-l">Locality</label><input className="mh-i" value={form.locality || ""} onChange={set("locality")} /></div>
                  <div><label className="mh-l">State</label><input className="mh-i" value={form.state || ""} onChange={set("state")} /></div>
                  <div><label className="mh-l">Pincode</label><input className="mh-i" inputMode="numeric" maxLength={6} value={form.pincode || ""} onChange={set("pincode")} /></div>
                </div>
                <label className="mh-l" style={{ marginTop: 12 }}>Full address</label>
                <textarea className="mh-i" value={form.address || ""} onChange={set("address")} />
                <label className="mh-l" style={{ marginTop: 12 }}>Google Maps link</label>
                <input className="mh-i" placeholder="https://maps.google.com/..." value={form.mapLink || ""} onChange={set("mapLink")} />
              </div>

              <div className="mh-sec" style={{ "--i": 2 }}>
                <div className="mh-sh"><em>{"\u{1F4DE}"}</em><div><b>Contact</b><small>How students reach the hostel</small></div></div>
                <div className="mh-g2">
                  <div><label className="mh-l">Phone</label><input className="mh-i" inputMode="numeric" maxLength={10} value={form.contactPhone || ""} onChange={set("contactPhone")} /></div>
                  <div><label className="mh-l">Email</label><input className="mh-i" type="email" value={form.contactEmail || ""} onChange={set("contactEmail")} /></div>
                </div>
              </div>

              <div className="mh-sec" style={{ "--i": 3 }}>
                <div className="mh-sh"><em>{"\u270D\uFE0F"}</em><div><b>Your story</b><small>A short intro and a longer description</small></div></div>
                <label className="mh-l">Short description</label>
                <textarea className="mh-i" value={form.description || ""} onChange={set("description")} />
                <label className="mh-l" style={{ marginTop: 12 }}>About the hostel</label>
                <textarea className="mh-i" style={{ minHeight: 120 }} value={form.about || ""} onChange={set("about")} />
              </div>

              <div className="mh-sec" style={{ "--i": 4 }}>
                <div className="mh-sh"><em>{"\u2728"}</em><div><b>Facilities</b><small>Tap to switch on or off</small></div></div>
                <div className="mh-chips">
                  {PRESET.map((p) => <button type="button" key={p[0]} className={"mh-chip" + (feat.includes(p[0]) ? " on" : "")} onClick={() => toggle(p[0])}>{p[1]} {p[0]}</button>)}
                  {feat.filter((x) => !PRESET.some((p) => p[0] === x)).map((x) => <button type="button" key={x} className="mh-chip on" onClick={() => toggle(x)}>{"\u2B50"} {x} {"\u00D7"}</button>)}
                </div>
                <div className="mh-add">
                  <input className="mh-i" placeholder="Add your own facility" value={custom} onChange={(e) => setCustom(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addCustom(); } }} />
                  <button type="button" className="hz-btn" onClick={addCustom}><MdAdd /> Add</button>
                </div>
              </div>

              <div className="mh-sec" style={{ "--i": 5 }}>
                <div className="mh-sh"><em>{"\u{1F4CB}"}</em><div><b>Rules and activities</b><small>One point per line</small></div></div>
                <div className="mh-g2">
                  <div><label className="mh-l">House rules</label><textarea className="mh-i" style={{ minHeight: 120 }} value={form.rules || ""} onChange={set("rules")} /></div>
                  <div><label className="mh-l">Activities</label><textarea className="mh-i" style={{ minHeight: 120 }} value={form.activities || ""} onChange={set("activities")} /></div>
                </div>
              </div>
            </div>

            <div className="mh-stack">
              <div className="mh-sec" style={{ "--i": 2 }}>
                <div className="mh-sh"><em>{"\u{1F4F8}"}</em><div><b>Photos</b><small>{imgs.length + files.length} of 6. The first is your cover.</small></div></div>
                <div className="mh-ph">
                  {imgs.map((img, i) => (
                    <div className="mh-im" key={img}>
                      <img src={API + "/" + img} alt="Hostel" />
                      {i === 0 && <span className="mh-cv">COVER</span>}
                      <button type="button" className="mh-x" onClick={() => delImg(img)} aria-label="Remove photo"><MdDelete /></button>
                    </div>
                  ))}
                  {previews.map((u, i) => (
                    <div className="mh-im mh-new" key={u}>
                      <img src={u} alt="New" />
                      <span className="mh-cv">NEW</span>
                      <button type="button" className="mh-x" style={{ opacity: 1 }} onClick={() => setFiles((l) => l.filter((_, k) => k !== i))} aria-label="Remove"><MdDelete /></button>
                    </div>
                  ))}
                </div>
                {imgs.length + files.length < 6 && (
                  <label className="mh-up">
                    <MdCloudUpload />
                    Add photos
                    <small>JPG, PNG or WebP, up to 3 MB each</small>
                    <input type="file" multiple accept="image/jpeg,image/png,image/webp" style={{ display: "none" }} onChange={pickFiles} />
                  </label>
                )}
              </div>
            </div>
          </div>

          {(dirty || msg) && (
            <div className="mh-save">
              <b>{msg || "You have unsaved changes"}</b>
              {dirty && (
                <div style={{ display: "flex", gap: 8 }}>
                  <button type="button" className="hz-btn" onClick={discard} style={{ background: "transparent", color: "#fff", borderColor: "rgba(255,255,255,.3)" }}>Discard</button>
                  <button type="button" className="hz-btn" disabled={busy} onClick={save} style={{ background: "#7DF9C1", color: "#06130F", borderColor: "#7DF9C1" }}><MdSave /> {busy ? "Saving..." : "Save changes"}</button>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </HzShell>
  );
}
