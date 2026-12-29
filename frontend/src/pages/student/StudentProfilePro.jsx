import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useApi, API } from "../../components/ui/Premium";
import { HzShell, Head, Card, inr, fmtD } from "../../components/ui/Hz";
import IconTile from "../../components/ui/IconTile";
import { MdCameraAlt, MdMeetingRoom, MdPayment, MdEmail, MdPhone, MdSave, MdVerifiedUser } from "react-icons/md";

const TL = { single: "Single", double: "Double", triple: "Triple", four: "4 sharing" };

const CSS = `
@keyframes pf-in{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}
.pf-g{display:grid;grid-template-columns:minmax(260px,340px) minmax(0,1fr);gap:18px;align-items:start}
@media (max-width:900px){.pf-g{grid-template-columns:minmax(0,1fr)}}
.pf-id{position:relative;overflow:hidden;border-radius:26px;color:#fff;background:linear-gradient(160deg,var(--h1),var(--h2));box-shadow:0 34px 60px -36px rgba(10,24,52,.9);animation:pf-in .5s backwards}
.pf-id::before{content:"";position:absolute;inset:0;background:radial-gradient(300px 180px at 0% 0%,rgba(var(--glow),.4),transparent 70%)}
.pf-top{position:relative;display:flex;justify-content:space-between;align-items:center;padding:16px 20px;font:800 11px 'Manrope',sans-serif;letter-spacing:.24em;color:var(--acl)}
.pf-chip{width:34px;height:25px;border-radius:6px;background:linear-gradient(135deg,#E9D8A6,#B8963E)}
.pf-ph{position:relative;margin:6px auto 0;width:132px;height:132px}
.pf-ph img,.pf-ph>span{width:100%;height:100%;border-radius:36px;object-fit:cover;border:4px solid rgba(255,255,255,.9);box-shadow:0 20px 30px -16px rgba(0,0,0,.7)}
.pf-ph>span{display:flex;align-items:center;justify-content:center;background:var(--dk2);font:800 56px 'Sora',sans-serif}
.pf-cam{position:absolute;right:-6px;bottom:-6px;width:42px;height:42px;border-radius:50%;border:0;background:var(--acl);color:var(--dk);font-size:20px;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 10px 16px -8px rgba(0,0,0,.6);transition:transform .15s}
.pf-cam:hover{transform:scale(1.1) rotate(-6deg)}
.pf-cam:disabled{opacity:.6}
.pf-nm{position:relative;text-align:center;padding:16px 20px 0}
.pf-nm h2{font:800 24px 'Sora',sans-serif;letter-spacing:-.035em}
.pf-nm p{color:rgba(255,255,255,.75);font-size:13.5px;margin-top:2px}
.pf-bd{position:relative;display:inline-flex;gap:6px;align-items:center;margin-top:10px;font:800 12px 'Manrope',sans-serif;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.28);padding:4px 12px;border-radius:99px}
.pf-gr{position:relative;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:22px 18px 0;padding-top:18px;border-top:2px dashed rgba(255,255,255,.22)}
.pf-gr small{display:block;font:700 10.5px 'Manrope',sans-serif;letter-spacing:.12em;text-transform:uppercase;color:rgba(255,255,255,.6)}
.pf-gr b{display:block;font:800 17px 'Sora',sans-serif;margin-top:2px}
.pf-ft{position:relative;margin:18px 18px 18px;display:flex;justify-content:space-between;font-size:12px;color:rgba(255,255,255,.65)}
.pf-bars{display:flex;gap:2px;height:22px;align-items:stretch}
.pf-bars i{display:block;width:2px;background:rgba(255,255,255,.6)}
.pf-f{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
@media (max-width:620px){.pf-f{grid-template-columns:minmax(0,1fr)}}
.pf-l{display:block;font-size:13px;font-weight:700;margin-bottom:5px;color:var(--ink)}
.pf-i{width:100%;background:var(--soft);border:1.5px solid var(--line);border-radius:12px;padding:12px 14px;font:500 15px 'Manrope',sans-serif;color:var(--ink);outline:none;transition:border-color .2s,box-shadow .2s}
.pf-i:focus{border-color:var(--ac);background:#fff;box-shadow:0 0 0 4px rgba(var(--glow),.18)}
.pf-i[readonly]{opacity:.7;cursor:not-allowed}
.pf-sv{display:inline-flex;align-items:center;gap:8px;height:48px;padding:0 26px;margin-top:18px;border:0;border-radius:14px;background:var(--dk);color:#fff;font:800 15px 'Manrope',sans-serif;cursor:pointer;transition:transform .15s}
.pf-sv:hover{transform:translateY(-3px)}
.pf-sv:disabled{opacity:.55;cursor:not-allowed;transform:none}
.pf-sm{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
@media (max-width:620px){.pf-sm{grid-template-columns:minmax(0,1fr)}}
.pf-c{display:flex;gap:14px;align-items:center;background:#fff;border:1px solid var(--line);border-radius:20px;padding:16px;box-shadow:var(--sh);color:var(--ink);transition:transform .2s,box-shadow .2s;animation:pf-in .5s backwards}
.pf-c:hover{transform:translateY(-4px);box-shadow:0 22px 30px -22px rgba(15,42,74,.55)}
.pf-c small{display:block;font:800 11px 'Manrope',sans-serif;letter-spacing:.1em;text-transform:uppercase;color:var(--mute)}
.pf-c b{display:block;font:800 19px 'Sora',sans-serif;letter-spacing:-.03em;margin-top:2px}
.pf-c span{font-size:12.5px;color:var(--mute);font-weight:600}
.pf-t{position:fixed;left:50%;bottom:28px;transform:translateX(-50%);background:var(--dk);color:#fff;font-weight:700;padding:12px 22px;border-radius:99px;z-index:95}
@media (prefers-reduced-motion:reduce){.pf-id,.pf-c{animation:none}}
`;

export default function StudentProfilePro() {
  const { token, updateUser } = useAuth();
  const api = useApi(token);
  const [me, setMe] = useState(null);
  const [room, setRoom] = useState(null);
  const [rent, setRent] = useState(null);
  const [form, setForm] = useState({ name: "", phone: "" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [pbusy, setPbusy] = useState(false);
  const [toast, setToast] = useState("");
  const fileRef = useRef(null);
  const say = (m) => { setToast(m); setTimeout(() => setToast(""), 3000); };

  useEffect(() => {
    (async () => {
      const a = await api("/api/auth/me");
      if (a.ok) {
        setMe(a.data); setForm({ name: a.data.name || "", phone: a.data.phone || "" });
        if (a.data.roomNumber) { const rs = await api("/api/rooms"); if (rs.ok && Array.isArray(rs.data)) setRoom(rs.data.find((r) => String(r.roomNumber) === String(a.data.roomNumber)) || null); }
      } else setErr((a.data && a.data.message) || "Could not load your profile");
      const p = await api("/api/payments/my");
      if (p.ok && Array.isArray(p.data)) {
        const un = p.data.filter((x) => x.status !== "paid");
        setRent({ unpaid: un.length, due: un.reduce((s, x) => s + Number(x.totalPayable || Number(x.amount || 0) + Number(x.messFee || 0) + Number(x.lateFee || 0)), 0), total: p.data.length });
      }
    })();
  }, [api]);

  const apply = (u) => {
    const ch = {};
    ["name", "phone", "photo"].forEach((k) => { if (u && u[k] !== undefined) ch[k] = u[k]; });
    setMe((m) => Object.assign({}, m, ch));
    updateUser(ch);
  };

  const save = async () => {
    setErr("");
    const name = form.name.trim(), phone = form.phone.replace(/\D/g, "");
    if (name.length < 2) return setErr("Please enter your full name");
    if (!/^\d{10}$/.test(phone)) return setErr("Mobile number must be 10 digits");
    setBusy(true);
    const fd = new FormData();
    fd.append("name", name); fd.append("phone", phone);
    const r = await api("/api/auth/profile", "PUT", fd);
    setBusy(false);
    if (r.ok) { apply((r.data && (r.data.user || r.data)) || { name, phone }); say("Profile saved"); } else setErr((r.data && r.data.message) || "Could not save your profile");
  };

  const onPhoto = async (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!file) return;
    if (!/^image\//.test(file.type) || file.size > 3 * 1024 * 1024) return say("Choose an image up to 3 MB");
    setPbusy(true);
    const fd = new FormData();
    fd.append("photo", file);
    const r = await api("/api/auth/profile", "PUT", fd);
    setPbusy(false);
    if (r.ok) { apply((r.data && (r.data.user || r.data)) || {}); say("Photo updated"); } else say((r.data && r.data.message) || "Could not upload the photo");
  };

  const photo = me && me.photo ? API + "/uploads/profiles/" + me.photo : "";
  const dirty = me && (form.name !== (me.name || "") || form.phone !== (me.phone || ""));

  return (
    <HzShell title="Profile">
      <style>{CSS}</style>
      <Head kicker="Student" title="My profile" sub="Your details, your photo and a summary of your stay." />
      {!me && !err && <div className="hz-sk" style={{ height: 320 }} />}
      {err && !me && <div className="hz-err">{err}</div>}

      {me && (
        <>
          <div className="pf-g">
            <div className="pf-id">
              <div className="pf-top"><span>STUDENT ID</span><i className="pf-chip" /></div>
              <div className="pf-ph">
                {photo ? <img src={photo} alt="" /> : <span>{(me.name || "?").charAt(0).toUpperCase()}</span>}
                <button type="button" className="pf-cam" disabled={pbusy} onClick={() => fileRef.current && fileRef.current.click()} aria-label="Change photo"><MdCameraAlt /></button>
                <input ref={fileRef} type="file" accept="image/*" style={{ display: "none" }} onChange={onPhoto} />
              </div>
              <div className="pf-nm">
                <h2>{me.name}</h2>
                <p>{me.hostelName || "HostelCloud"}</p>
                <span className="pf-bd"><MdVerifiedUser /> {me.isVerified === false ? "Email not verified" : "Verified student"}</span>
              </div>
              <div className="pf-gr">
                <div><small>Room</small><b>{me.roomNumber || "-"}</b></div>
                <div><small>Floor</small><b>{room ? (room.floor === 0 ? "G" : room.floor) : "-"}</b></div>
                <div><small>Type</small><b>{room ? TL[room.type] || room.type : "-"}</b></div>
              </div>
              <div className="pf-ft"><span>Since {fmtD(me.createdAt)}</span><span className="pf-bars" aria-hidden="true">{[3, 1, 2, 1, 3, 2, 1, 3, 1, 2].map((w, i) => <i key={i} style={{ width: w }} />)}</span></div>
            </div>

            <Card i={1} title="Personal details" sub="Your email is your login, so it cannot be changed here.">
              {err && <div className="hz-err" style={{ marginBottom: 12 }}>{err}</div>}
              <div className="pf-f">
                <div><label className="pf-l">Full name</label><input className="pf-i" value={form.name} onChange={(e) => setForm((f) => Object.assign({}, f, { name: e.target.value }))} /></div>
                <div><label className="pf-l">Mobile number</label><input className="pf-i" inputMode="numeric" maxLength={10} value={form.phone} onChange={(e) => setForm((f) => Object.assign({}, f, { phone: e.target.value.replace(/\D/g, "") }))} /></div>
                <div style={{ gridColumn: "1/-1" }}><label className="pf-l">Email</label><input className="pf-i" value={me.email || ""} readOnly /></div>
              </div>
              <button type="button" className="pf-sv" disabled={busy || !dirty} onClick={save}><MdSave /> {busy ? "Saving..." : "Save changes"}</button>
            </Card>
          </div>

          <div className="pf-sm">
            <Link to={me.roomNumber ? "/student/my-room" : "/student/rooms"} className="pf-c">
              <IconTile icon={<MdMeetingRoom />} size={52} />
              <div><small>Your stay</small><b>{me.roomNumber ? "Room " + me.roomNumber : "No room yet"}</b><span>{room ? (TL[room.type] || room.type) + " | " + inr(room.rent) + " per month" : "Find a room on the hostel map"}</span></div>
            </Link>
            <Link to="/student/rent-payment" className="pf-c" style={{ animationDelay: ".08s" }}>
              <IconTile icon={<MdPayment />} tone="amber" size={52} />
              <div><small>Rent</small><b>{rent ? (rent.unpaid ? inr(rent.due) + " due" : "All clear") : "..."}</b><span>{rent ? (rent.unpaid ? rent.unpaid + " bill" + (rent.unpaid > 1 ? "s" : "") + " waiting" : rent.total + " bill" + (rent.total === 1 ? "" : "s") + " paid so far") : ""}</span></div>
            </Link>
          </div>
        </>
      )}
      {toast && <div className="pf-t">{toast}</div>}
    </HzShell>
  );
}
