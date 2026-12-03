import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import RoomMap from "../../components/ui/RoomMap";
import { useAuth } from "../../context/AuthContext";
import { useApi, API } from "../../components/ui/Premium";
import { HzShell, Head, SearchBox, Num, inr } from "../../components/ui/Hz";
import { MdAdd, MdEdit, MdDelete, MdPhotoLibrary, MdClose, MdOpenInNew, MdCloudUpload } from "react-icons/md";

const TYPES = [["single", "Single", 1], ["double", "Double", 2], ["triple", "Triple", 3], ["four", "4 sharing", 4]];
const FAC = ["WiFi", "Study Table", "Study Chair", "Bed with Mattress", "Cupboard", "Attached Bathroom", "Ceiling Fan", "LED Lights", "24x7 Water", "RO Drinking Water", "Geyser (Hot Water)", "Power Backup", "Laundry Access", "CCTV Corridor", "AC", "Balcony"];
const TL = { single: "Single", double: "Double", triple: "Triple", four: "4 sharing" };
const stOf = (r) => (r.occupied >= r.capacity ? "full" : r.occupied > 0 ? "part" : "free");
const EMPTY = { roomNumber: "", floor: "1", type: "double", capacity: "2", rent: "", facilities: [] };

const CSS = `
.mr-st{display:flex;gap:12px;flex-wrap:wrap}
.mr-s{background:#F8FAFC;border:1px solid #E2E8F0;border-radius:12px;padding:10px 16px;min-width:110px;animation:hz-up .5s both;animation-delay:calc(var(--i,0)*60ms)}
.mr-s b{display:block;font:800 24px 'Sora',sans-serif;letter-spacing:-.03em}
.mr-s span{font-size:12.5px;font-weight:700;color:#64748B}
.mr-bar{display:flex;gap:10px;flex-wrap:wrap;align-items:center}
.mr-c{border:1.5px solid #E2E8F0;background:#fff;color:#334155;font:700 13.5px 'Manrope',sans-serif;padding:7px 14px;border-radius:99px;cursor:pointer;transition:transform .15s}
.mr-c:hover{transform:translateY(-2px)}
.mr-c.on{background:var(--dk);color:#fff;border-color:var(--dk)}
.mr-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:18px}
.mr-card{position:relative;background:#fff;border:1px solid #E2E8F0;border-radius:14px;overflow:hidden;animation:mr-in .6s cubic-bezier(.2,1.2,.4,1) both;animation-delay:calc(var(--k)*45ms);transition:transform .2s,box-shadow .2s}
@keyframes mr-in{from{opacity:0;transform:translateY(24px) scale(.96)}to{opacity:1;transform:none}}
.mr-card:hover{transform:translateY(-6px) rotate(-.4deg);box-shadow:0 26px 36px -24px rgba(58,33,18,.7)}
.mr-im{position:relative;height:140px;background:linear-gradient(135deg,var(--a),var(--dk));display:flex;align-items:center;justify-content:center;overflow:hidden}
.mr-im img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform .5s}
.mr-card:hover .mr-im img{transform:scale(1.08)}
.mr-im>b{font:800 52px 'Sora',sans-serif;color:#fff;opacity:.92}
.mr-tg{position:absolute;left:10px;top:10px;display:flex;gap:6px}
.mr-tg i{font:800 11.5px 'Manrope',sans-serif;font-style:normal;background:rgba(255,255,255,.95);color:var(--dk);padding:3px 10px;border-radius:99px}
.mr-no{position:absolute;right:10px;bottom:8px;font:800 24px 'Sora',sans-serif;color:#fff;text-shadow:0 2px 8px rgba(0,0,0,.5)}
.mr-b{padding:14px 15px 12px}
.mr-r{display:flex;justify-content:space-between;align-items:center;gap:10px}
.mr-r b{font:800 20px 'Sora',sans-serif;letter-spacing:-.03em}
.mr-r small{font-size:12.5px;color:#64748B;font-weight:700}
.mr-d{display:flex;gap:5px;margin:10px 0}
.mr-d i{width:14px;height:14px;border-radius:50%;border:2px solid var(--acText)}
.mr-d i.f{background:var(--acText)}
.mr-fc{display:flex;gap:6px;flex-wrap:wrap;min-height:26px}
.mr-fc span{font-size:11.5px;font-weight:700;background:#E0F2FE;color:#0E7490;padding:3px 9px;border-radius:99px}
.mr-ac{display:flex;gap:8px;margin-top:12px;padding-top:11px;border-top:1px dashed #E2E8F0}
.mr-ac button{flex:1;display:inline-flex;gap:6px;align-items:center;justify-content:center;border:1.5px solid #E2E8F0;background:#fff;color:var(--dk);font:700 13px 'Manrope',sans-serif;padding:7px 8px;border-radius:10px;cursor:pointer;transition:background .15s,border-color .15s}
.mr-ac button:hover{background:#F1F5F9;border-color:var(--ac)}
.mr-ac button.del:hover{background:#FFE9E2;border-color:#FF6B3D;color:#C2410C}
.mr-ac button:disabled{opacity:.4;cursor:not-allowed}
.mr-stat{position:absolute;right:10px;top:10px;font:800 11px 'Manrope',sans-serif;letter-spacing:.06em;padding:3px 10px;border-radius:99px;color:#fff}
.mr-fl{margin-top:6px}
.mr-fh{font:800 17px 'Sora',sans-serif;margin:16px 0 10px}
.mr-row{display:flex;flex-wrap:wrap;gap:10px}
.mr-tile{width:92px;padding:9px 10px;border-radius:12px;border:1.5px solid var(--e);background:var(--b);cursor:pointer;animation:mr-in .5s both;animation-delay:calc(var(--k)*18ms);transition:transform .15s}
.mr-tile:hover{transform:translateY(-4px) scale(1.05)}
.mr-tile.free{--b:#E6F8EF;--e:#8AE0B8}
.mr-tile.part{--b:#FFF5D9;--e:#F2C85B}
.mr-tile.full{--b:#FFE9E2;--e:#FF9C7E}
.mr-tile b{display:block;font:800 17px 'Sora',sans-serif}
.mr-tile span{font-size:11.5px;color:#5B6E65;font-weight:700}
.mr-ov{position:fixed;inset:0;background:rgba(15,23,42,.5);z-index:70;animation:hz-in .2s both}
.mr-dr{position:fixed;top:0;right:0;bottom:0;width:min(460px,100%);background:#F8FAFC;z-index:71;overflow:auto;padding:22px;box-shadow:-24px 0 40px rgba(0,0,0,.3);animation:mr-slide .3s cubic-bezier(.2,.8,.2,1)}
@keyframes mr-slide{from{transform:translateX(100%)}to{transform:none}}
.mr-dr h3{font:800 22px 'Sora',sans-serif;letter-spacing:-.03em}
.mr-l{display:block;font-size:13px;font-weight:700;color:#334155;margin:14px 0 5px}
.mr-i{width:100%;background:#fff;border:1.5px solid #E2E8F0;border-radius:12px;padding:11px 13px;font:500 15px 'Manrope',sans-serif;color:#0F172A;outline:none}
.mr-i:focus{border-color:var(--ac);box-shadow:0 0 0 4px rgba(6,182,212,.18)}
.mr-g2{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.mr-ft{display:flex;gap:8px;flex-wrap:wrap}
.mr-ft button{border:1.5px solid #E2E8F0;background:#fff;color:#334155;font:700 12.5px 'Manrope',sans-serif;padding:6px 12px;border-radius:99px;cursor:pointer}
.mr-ft button.on{background:#CFFAFE;border-color:var(--ac);color:#155E75}
.mr-ph{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:12px}
.mr-pi{position:relative;aspect-ratio:1/1;border-radius:10px;overflow:hidden;background:#E2E8F0}
.mr-pi img{width:100%;height:100%;object-fit:cover}
.mr-pi button{position:absolute;right:5px;top:5px;width:26px;height:26px;border-radius:50%;border:0;background:#fff;color:#C2410C;cursor:pointer;display:flex;align-items:center;justify-content:center}
.mr-up{display:flex;flex-direction:column;align-items:center;gap:4px;border:2px dashed #CBD5E1;border-radius:14px;padding:18px;margin-top:12px;cursor:pointer;color:#0E7490;font-weight:700;text-align:center}
.mr-up svg{font-size:28px;color:var(--ac)}
.mr-toast{position:fixed;left:50%;bottom:28px;transform:translateX(-50%);background:var(--dk);color:#fff;font-weight:700;padding:12px 22px;border-radius:99px;z-index:95;box-shadow:0 12px 24px rgba(0,0,0,.3)}
.mr-em{text-align:center;padding:50px 10px;color:#64748B}
.mr-em div{font-size:56px}
@media (prefers-reduced-motion:reduce){.mr-card,.mr-tile,.mr-dr,.mr-s{animation:none}.mr-card:hover{transform:none}}
`;

export default function ManageRoomsPro() {
  const { token } = useAuth();
  const api = useApi(token);
  const [rooms, setRooms] = useState(null);
  const [err, setErr] = useState("");
  const [q, setQ] = useState("");
  const [fl, setFl] = useState("all");
  const [ft, setFt] = useState("all");
  const [fs, setFs] = useState("all");
  const [view, setView] = useState("cards");
  const [form, setForm] = useState(null);
  const [editId, setEditId] = useState("");
  const [photos, setPhotos] = useState(null);
  const [busy, setBusy] = useState(false);
  const [fe, setFe] = useState("");
  const [toast, setToast] = useState("");
  const say = (m) => { setToast(m); setTimeout(() => setToast(""), 2600); };

  const load = useCallback(async () => {
    const r = await api("/api/rooms");
    if (r.ok && Array.isArray(r.data)) { setRooms(r.data); setErr(""); } else setErr((r.data && r.data.message) || "Could not load rooms");
  }, [api]);
  useEffect(() => { load(); }, [load]);

  const all = rooms || [];
  const floors = Array.from(new Set(all.map((r) => r.floor))).sort((a, b) => a - b);
  const beds = all.reduce((a, r) => a + r.capacity, 0);
  const filled = all.reduce((a, r) => a + r.occupied, 0);
  const shown = all.filter((r) =>
    (!q.trim() || String(r.roomNumber).toLowerCase().includes(q.trim().toLowerCase())) &&
    (fl === "all" || String(r.floor) === String(fl)) && (ft === "all" || r.type === ft) &&
    (fs === "all" || (fs === "open" && r.occupied < r.capacity) || (fs === "full" && r.occupied >= r.capacity) || (fs === "empty" && r.occupied === 0))
  ).sort((a, b) => (a.floor - b.floor) || String(a.roomNumber).localeCompare(String(b.roomNumber), undefined, { numeric: true }));
  const heat = (r) => ({ free: "#1FCB8D", part: "#F5B400", full: "#FF6B3D" })[stOf(r)];

  const openNew = () => { setForm({ ...EMPTY }); setEditId(""); setFe(""); };
  const openEdit = (r) => { setForm({ roomNumber: r.roomNumber, floor: String(r.floor), type: r.type, capacity: String(r.capacity), rent: String(r.rent), facilities: r.facilities || [] }); setEditId(r._id); setFe(""); };
  const setF = (k) => (e) => setForm((s) => ({ ...s, [k]: e.target.value }));
  const pickType = (t) => setForm((s) => ({ ...s, type: t, capacity: String((TYPES.find((x) => x[0] === t) || [0, 0, 1])[2]) }));
  const togFac = (n) => setForm((s) => ({ ...s, facilities: s.facilities.includes(n) ? s.facilities.filter((x) => x !== n) : s.facilities.concat([n]) }));

  const save = async () => {
    setFe("");
    if (!editId && !form.roomNumber.trim()) return setFe("Room number is required");
    if (!Number(form.rent) || Number(form.rent) <= 0) return setFe("Please enter the monthly rent");
    if (!Number(form.capacity) || Number(form.capacity) < 1) return setFe("Capacity must be at least 1");
    setBusy(true);
    const body = { floor: Number(form.floor) || 0, type: form.type, capacity: Number(form.capacity), rent: Number(form.rent), facilities: form.facilities };
    const r = editId ? await api("/api/rooms/" + editId, "PUT", body) : await api("/api/rooms", "POST", Object.assign({ roomNumber: form.roomNumber.trim() }, body));
    setBusy(false);
    if (r.ok) { say(editId ? "Room updated" : "Room added"); setForm(null); load(); } else setFe(r.data.message || "Could not save the room");
  };
  const del = async (r) => {
    if (!window.confirm("Delete room " + r.roomNumber + "? This cannot be undone.")) return;
    const x = await api("/api/rooms/" + r._id, "DELETE");
    say(x.ok ? "Room " + r.roomNumber + " deleted" : x.data.message || "Could not delete");
    load();
  };
  const sync = (room) => { setPhotos(room); setRooms((l) => (l || []).map((x) => (x._id === room._id ? Object.assign({}, x, { images: room.images }) : x))); };
  const upload = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (!files.length) return;
    const fd = new FormData();
    files.forEach((f) => fd.append("images", f));
    const r = await api("/api/rooms/" + photos._id + "/images", "POST", fd);
    if (r.ok) { sync(r.data); say("Photos added"); } else say(r.data.message || "Upload failed");
  };
  const delPhoto = async (file) => {
    const r = await api("/api/rooms/" + photos._id + "/images/" + file, "DELETE");
    if (r.ok) { sync(r.data); say("Photo removed"); } else say(r.data.message || "Could not remove");
  };

  return (
    <HzShell title="Manage rooms">
      <style>{CSS}</style>
      <Head kicker="Warden" em={"\u{1F6CF}\uFE0F"} title="Manage rooms" sub="Add rooms, set the rent, keep the photos fresh.">
        <Link to="/warden/manage-rooms-classic" className="hz-btn"><MdOpenInNew /> Classic view</Link>
        <button type="button" className="hz-btn main" onClick={openNew}><MdAdd /> Add room</button>
      </Head>
      {err && <div className="hz-err">{err}</div>}
      {!rooms && !err && <div className="hz-sk" style={{ height: 260 }} />}

      {rooms && (
        <>
          <div className="mr-st">
            {[["Rooms", all.length], ["Beds", beds], ["Filled", filled], ["Free beds", Math.max(0, beds - filled)], ["Empty rooms", all.filter((r) => r.occupied === 0).length]].map((x, i) => (
              <div className="mr-s" key={x[0]} style={{ "--i": i }}><b><Num v={x[1]} /></b><span>{x[0]}</span></div>
            ))}
          </div>

          <div className="mr-bar">
            <SearchBox value={q} onChange={setQ} placeholder="Search room number" />
            <button type="button" className={"mr-c" + (view === "cards" ? " on" : "")} onClick={() => setView("cards")}>Cards</button>
            <button type="button" className={"mr-c" + (view === "plan" ? " on" : "")} onClick={() => setView("plan")}>Hostel map</button>
          </div>
          <div className="mr-bar">
            <button type="button" className={"mr-c" + (fl === "all" ? " on" : "")} onClick={() => setFl("all")}>All floors</button>
            {floors.map((f) => <button type="button" key={f} className={"mr-c" + (String(fl) === String(f) ? " on" : "")} onClick={() => setFl(f)}>{f === 0 ? "Ground" : "Floor " + f}</button>)}
            <span style={{ width: 1, height: 22, background: "#E2E8F0" }} />
            <button type="button" className={"mr-c" + (ft === "all" ? " on" : "")} onClick={() => setFt("all")}>Any type</button>
            {TYPES.map((t) => <button type="button" key={t[0]} className={"mr-c" + (ft === t[0] ? " on" : "")} onClick={() => setFt(t[0])}>{t[1]}</button>)}
            <span style={{ width: 1, height: 22, background: "#E2E8F0" }} />
            {[["all", "All"], ["open", "Has a free bed"], ["full", "Full"], ["empty", "Empty"]].map((x) => <button type="button" key={x[0]} className={"mr-c" + (fs === x[0] ? " on" : "")} onClick={() => setFs(x[0])}>{x[1]}</button>)}
          </div>

          {shown.length === 0 && (
            <div className="mr-em"><div>{"\u{1F6CF}\uFE0F"}</div><p style={{ fontWeight: 800, fontSize: 18, marginTop: 6 }}>{all.length === 0 ? "No rooms yet" : "No rooms match"}</p><p>{all.length === 0 ? "Add your first room to get started." : "Try a different filter."}</p></div>
          )}

          {shown.length > 0 && view === "cards" && (
            <div className="mr-grid">
              {shown.map((r, k) => {
                const s = stOf(r);
                return (
                  <div className="mr-card" key={r._id} style={{ "--k": k, "--a": heat(r) }}>
                    <div className="mr-im">
                      {r.images && r.images[0] ? <img src={API + "/uploads/rooms/" + r.images[0]} alt="" /> : <b>{r.roomNumber}</b>}
                      <div className="mr-tg"><i>{TL[r.type] || r.type}</i><i>{r.floor === 0 ? "Ground" : "Floor " + r.floor}</i></div>
                      <span className="mr-stat" style={{ background: heat(r) }}>{s === "full" ? "FULL" : s === "part" ? "PARTLY FILLED" : "EMPTY"}</span>
                      {r.images && r.images[0] && <span className="mr-no">{r.roomNumber}</span>}
                    </div>
                    <div className="mr-b">
                      <div className="mr-r"><b>{inr(r.rent)}<small> / month</small></b><small>{r.occupied} of {r.capacity} beds</small></div>
                      <div className="mr-d">{Array.from({ length: Math.min(r.capacity, 8) }, (_, i) => <i key={i} className={i < r.occupied ? "f" : ""} />)}</div>
                      <div className="mr-fc">{(r.facilities || []).slice(0, 3).map((f) => <span key={f}>{f}</span>)}{(r.facilities || []).length > 3 && <span>+{r.facilities.length - 3}</span>}</div>
                      <div className="mr-ac">
                        <button type="button" onClick={() => openEdit(r)}><MdEdit /> Edit</button>
                        <button type="button" onClick={() => setPhotos(r)}><MdPhotoLibrary /> {(r.images || []).length}</button>
                        <button type="button" className="del" disabled={r.occupied > 0} title={r.occupied > 0 ? "Remove the students first" : "Delete room"} onClick={() => del(r)}><MdDelete /></button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {shown.length > 0 && view === "plan" && <RoomMap rooms={shown} mode="warden" onPick={openEdit} />}
        </>
      )}

      {form && (
        <>
          <div className="mr-ov" onClick={() => !busy && setForm(null)} />
          <aside className="mr-dr">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h3>{editId ? "Edit room " + form.roomNumber : "Add a room"}</h3>
              <button type="button" onClick={() => setForm(null)} aria-label="Close" style={{ background: "none", border: 0, fontSize: 24, cursor: "pointer" }}><MdClose /></button>
            </div>
            {fe && <div className="hz-err" style={{ marginTop: 12 }}>{fe}</div>}
            {!editId && (<><label className="mr-l">Room number</label><input className="mr-i" value={form.roomNumber} onChange={setF("roomNumber")} placeholder="e.g. 203" /></>)}
            <label className="mr-l">Room type</label>
            <div className="mr-ft">{TYPES.map((t) => <button type="button" key={t[0]} className={form.type === t[0] ? "on" : ""} onClick={() => pickType(t[0])}>{t[1]}</button>)}</div>
            <div className="mr-g2">
              <div><label className="mr-l">Floor (0 = ground)</label><input className="mr-i" inputMode="numeric" value={form.floor} onChange={setF("floor")} /></div>
              <div><label className="mr-l">Beds</label><input className="mr-i" inputMode="numeric" value={form.capacity} onChange={setF("capacity")} /></div>
            </div>
            <label className="mr-l">Rent per month</label>
            <input className="mr-i" inputMode="numeric" value={form.rent} onChange={setF("rent")} placeholder="e.g. 6000" />
            <label className="mr-l">Facilities <small style={{ fontWeight: 500, color: "#64748B" }}>(leave empty for the standard set)</small></label>
            <div className="mr-ft">{FAC.map((n) => <button type="button" key={n} className={form.facilities.includes(n) ? "on" : ""} onClick={() => togFac(n)}>{n}</button>)}</div>
            <button type="button" className="hz-btn main" disabled={busy} onClick={save} style={{ width: "100%", justifyContent: "center", marginTop: 22, height: 48 }}>{busy ? "Saving..." : editId ? "Save changes" : "Add room"}</button>
          </aside>
        </>
      )}

      {photos && (
        <>
          <div className="mr-ov" onClick={() => setPhotos(null)} />
          <aside className="mr-dr">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h3>Room {photos.roomNumber} photos</h3>
              <button type="button" onClick={() => setPhotos(null)} aria-label="Close" style={{ background: "none", border: 0, fontSize: 24, cursor: "pointer" }}><MdClose /></button>
            </div>
            <p className="hz-sub">{(photos.images || []).length} of 12. The first photo is the cover.</p>
            <div className="mr-ph">
              {(photos.images || []).map((f) => (
                <div className="mr-pi" key={f}><img src={API + "/uploads/rooms/" + f} alt="" /><button type="button" onClick={() => delPhoto(f)} aria-label="Remove photo"><MdDelete /></button></div>
              ))}
            </div>
            <label className="mr-up"><MdCloudUpload />Add photos<small style={{ fontWeight: 500 }}>JPG, PNG or WebP</small>
              <input type="file" multiple accept="image/*" style={{ display: "none" }} onChange={upload} />
            </label>
          </aside>
        </>
      )}
      {toast && <div className="mr-toast">{toast}</div>}
    </HzShell>
  );
}
