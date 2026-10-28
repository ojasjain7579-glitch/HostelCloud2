import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import Layout from "../../components/common/Layout";
import VerifyCard from "./VerifyCard";
import KycCard from "../../components/student/KycCard";
import { useAuth } from "../../context/AuthContext";
import { KitCSS, Loading, ErrorBox, Reveal, INK, H, HAND, stk, API } from "../../components/student/StudentKit";
import {
  MdEmail, MdPhone, MdMeetingRoom, MdCalendarToday, MdEdit, MdClose, MdCheck, MdCameraAlt, MdVerified,
  MdCurrencyRupee, MdLocationOn, MdBadge, MdReceiptLong, MdArrowForward, MdApartment,
} from "react-icons/md";

const StudentProfile = () => {
  const { token, user, updateUser } = useAuth();
  const [me, setMe] = useState(null);
  const [room, setRoom] = useState(null);
  const [rentInfo, setRentInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "" });
  const [saving, setSaving] = useState(false);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [go, setGo] = useState(false);
  const fileRef = useRef(null);
  const headers = { Authorization: `Bearer ${token}` };

  const load = async () => {
    try {
      const res = await fetch(`${API}/api/auth/me`, { headers, cache: "no-store" });
      const data = await res.json();
      if (res.ok) {
        setMe(data);
        setForm({ name: data.name || "", phone: data.phone || "" });
        if (data.roomNumber) {
          const rooms = await (await fetch(`${API}/api/rooms`, { headers })).json();
          setRoom(Array.isArray(rooms) ? rooms.find((r) => r.roomNumber === data.roomNumber) || null : null);
        }
      }
      const pr = await fetch(`${API}/api/payments/my`, { headers, cache: "no-store" });
      const pays = await pr.json();
      if (Array.isArray(pays)) {
        const unpaid = pays.filter((p) => p.status !== "paid");
        setRentInfo({ unpaid: unpaid.length, due: unpaid.reduce((s, p) => s + (p.totalPayable || p.amount), 0), total: pays.length });
      }
    } catch (err) {
      setError("Could not load your profile.");
    }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);
  useEffect(() => { const t = setTimeout(() => setGo(true), 150); return () => clearTimeout(t); }, []);

  const flash = (msg) => { setSuccess(msg); setTimeout(() => setSuccess(""), 3000); };

  const send = async (fd) => {
    const res = await fetch(`${API}/api/auth/profile`, { method: "PUT", headers, body: fd });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Could not save");
    setMe(data);
    updateUser({ name: data.name, phone: data.phone, photo: data.photo });
    return data;
  };

  const saveDetails = async () => {
    setError("");
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append("name", form.name);
      fd.append("phone", form.phone);
      await send(fd);
      setEditing(false);
      flash("Profile updated everywhere.");
    } catch (err) {
      setError(err.message);
    }
    setSaving(false);
  };

  const onPhoto = async (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) { setError("Only JPG, PNG or WebP images are allowed"); return; }
    if (file.size > 2 * 1024 * 1024) { setError("Photo must be 2 MB or smaller"); return; }
    setError("");
    setPhotoBusy(true);
    try {
      const fd = new FormData();
      fd.append("photo", file);
      await send(fd);
      flash("Photo updated.");
    } catch (err) {
      setError(err.message);
    }
    setPhotoBusy(false);
  };

  if (loading) return <Layout title="My Profile"><Loading text="Loading profile..." /></Layout>;

  const p = me || user || {};
  const joined = p.createdAt ? new Date(p.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "-";
  const checks = [!!p.name, !!p.email, !!p.phone, !!p.photo, !!p.isVerified, !!p.roomNumber];
  const pct = Math.round((checks.filter(Boolean).length / checks.length) * 100);
  const R = 66, CI = 2 * Math.PI * R;

  const rows = [
    { icon: <MdBadge />, label: "Full name", value: p.name },
    { icon: <MdEmail />, label: "Email", value: p.email },
    { icon: <MdPhone />, label: "Mobile", value: p.phone || "Not added" },
    { icon: <MdCalendarToday />, label: "Member since", value: joined },
  ];

  return (
    <Layout title="My Profile">
      <KitCSS />
      <style>{`
        @keyframes pfRing{to{transform:rotate(360deg)}}
        .pf-spin{animation:pfRing 18s linear infinite}
        @media (prefers-reduced-motion: reduce){.pf-spin{animation:none}}
      `}</style>
      <div className="space-y-6">
        <div className="sk-in relative overflow-hidden rounded-3xl text-white" style={{ background: "linear-gradient(115deg,#0F1F1C,#16302B 55%,#1F4A3E)", border: "3px solid " + INK, boxShadow: "6px 6px 0 #7DF9C1" }}>
          <div className="sk-shine pointer-events-none absolute inset-y-0 left-0 w-1/5 bg-white/10" />
          <div className="absolute inset-0 opacity-25" style={{ backgroundImage: "radial-gradient(rgba(125,249,193,.35) 1px, transparent 1px)", backgroundSize: "22px 22px" }} />
          <div className="relative flex flex-col sm:flex-row items-center gap-7 p-7 md:p-9 text-center sm:text-left">
            <div className="relative flex-shrink-0" style={{ width: 160, height: 160 }}>
              <svg width="160" height="160" viewBox="0 0 160 160" className="absolute inset-0" aria-hidden="true">
                <circle cx="80" cy="80" r="76" fill="none" stroke="#7DF9C1" strokeOpacity=".35" strokeWidth="1.5" strokeDasharray="3 7" className="pf-spin" style={{ transformOrigin: "80px 80px" }} />
                <circle cx="80" cy="80" r={R} fill="none" stroke="rgba(255,255,255,.12)" strokeWidth="8" />
                <circle cx="80" cy="80" r={R} fill="none" stroke="#7DF9C1" strokeWidth="8" strokeLinecap="round" transform="rotate(-90 80 80)" strokeDasharray={(go ? (pct / 100) * CI : 0) + " " + CI} style={{ transition: "stroke-dasharray 1.4s cubic-bezier(.2,.8,.2,1)" }} />
              </svg>
              <div className="absolute rounded-full overflow-hidden bg-[#16302B] flex items-center justify-center text-5xl font-extrabold text-[#7DF9C1]" style={{ inset: 16 }}>
                {p.photo ? <img src={`${API}/uploads/profiles/${p.photo}`} alt="" className="w-full h-full object-cover" /> : (p.name || "?").charAt(0).toUpperCase()}
              </div>
              <button onClick={() => fileRef.current && fileRef.current.click()} disabled={photoBusy} className="absolute bottom-1 right-1 w-10 h-10 rounded-full bg-[#FFC93C] text-[#0F1F1C] flex items-center justify-center text-xl disabled:opacity-60" style={{ border: "3px solid " + INK }} title="Change photo">
                {photoBusy ? <span className="w-4 h-4 border-2 border-[#0F1F1C] border-t-transparent rounded-full animate-spin" /> : <MdCameraAlt />}
              </button>
              <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={onPhoto} />
              <span className="absolute -top-1 left-1/2 -translate-x-1/2 text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-[#7DF9C1] text-[#0F1F1C]" style={{ border: "2px solid " + INK }}>{pct}%</span>
            </div>
            <div className="min-w-0">
              <p className="text-2xl text-[#7DF9C1] leading-none" style={HAND}>profile</p>
              <h2 className="text-3xl md:text-5xl font-extrabold leading-tight" style={H}>{p.name}</h2>
              <div className="flex flex-wrap gap-2 mt-3 justify-center sm:justify-start">
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold px-3 py-1.5 rounded-full bg-white/15 capitalize"><MdApartment /> {p.role || "student"}</span>
                <span className="inline-flex items-center gap-1 text-xs font-extrabold px-3 py-1.5 rounded-full" style={{ background: p.isVerified ? "#7DF9C1" : "rgba(255,255,255,.15)", color: p.isVerified ? INK : "#fff" }}><MdVerified /> {p.isVerified ? "Verified" : "Not verified yet"}</span>
                {p.roomNumber && <span className="inline-flex items-center gap-1 text-xs font-extrabold px-3 py-1.5 rounded-full bg-[#FFC93C] text-[#0F1F1C]"><MdMeetingRoom /> Room {p.roomNumber}</span>}
              </div>
              <p className="text-xs text-white/60 mt-3 font-semibold">Profile {pct}% complete {pct < 100 ? "(add a photo, mobile or get a room to finish)" : "- all done"}</p>
            </div>
          </div>
        </div>

        {error && <ErrorBox>{error}</ErrorBox>}
        {success && <div className="bg-[#7DF9C1] font-bold text-sm rounded-2xl px-4 py-3 flex items-center gap-2" style={{ border: "2px solid " + INK }}><MdCheck /> {success}</div>}

        <KycCard />

        <VerifyCard me={p} token={token} onVerified={(c) => { setMe((m) => ({ ...(m || {}), ...c })); updateUser(c); }} />

        <div className="grid lg:grid-cols-3 gap-6">
          <Reveal className="lg:col-span-2">
            <div className="bg-white rounded-3xl p-5 h-full" style={stk(5)}>
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-extrabold text-xl" style={H}>Personal details</h3>
                {!editing ? (
                  <button onClick={() => { setEditing(true); setError(""); }} className="flex items-center gap-1.5 text-sm font-extrabold bg-[#FFC93C] px-4 py-2 rounded-full" style={{ border: "2px solid " + INK, boxShadow: "2px 2px 0 " + INK }}><MdEdit /> Edit</button>
                ) : (
                  <button onClick={() => { setEditing(false); setForm({ name: p.name || "", phone: p.phone || "" }); setError(""); }} className="flex items-center gap-1.5 text-sm font-extrabold bg-white px-4 py-2 rounded-full" style={{ border: "2px solid " + INK }}><MdClose /> Cancel</button>
                )}
              </div>
              {editing ? (
                <div className="space-y-4">
                  <div><label className="block text-sm font-extrabold mb-1.5">Full name</label><input className="input-field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
                  <div><label className="block text-sm font-extrabold mb-1.5">Mobile (10 digits)</label><input className="input-field" inputMode="numeric" maxLength={10} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/\D/g, "") })} /></div>
                  <div><label className="block text-sm font-extrabold mb-1.5">Email</label><input className="input-field bg-gray-100" value={p.email || ""} disabled /><p className="text-xs text-[#0F1F1C]/50 mt-1">Email can be changed after OTP verification (coming soon).</p></div>
                  <button onClick={saveDetails} disabled={saving} className="w-full bg-[#7DF9C1] font-extrabold py-3 rounded-full flex items-center justify-center gap-2 disabled:opacity-60" style={stk(3)}>{saving ? "Saving..." : <><MdCheck /> Save changes</>}</button>
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 gap-3">
                  {rows.map((r, i) => (
                    <div key={r.label} style={{ animationDelay: i * 70 + "ms", border: "2px solid " + INK }} className="sk-in flex items-center gap-3 rounded-2xl p-3.5 bg-[#F5F7F2]">
                      <span className="w-11 h-11 rounded-xl flex items-center justify-center text-xl flex-shrink-0" style={{ background: ["#7DF9C1", "#FFC93C", "#FF9A7A", "#7DF9C1"][i], border: "2px solid " + INK }}>{r.icon}</span>
                      <div className="min-w-0"><p className="text-xs font-bold text-[#0F1F1C]/50">{r.label}</p><p className="font-extrabold truncate">{r.value}</p></div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Reveal>

          <div className="space-y-6">
            <Reveal delay={80}>
              <div className="sk-lift rounded-3xl p-5 bg-[#7DF9C1]" style={stk(5)}>
                <span className="w-11 h-11 rounded-xl bg-[#0F1F1C] text-[#7DF9C1] flex items-center justify-center text-xl"><MdMeetingRoom /></span>
                <p className="mt-3 text-xs font-bold opacity-60">Hostel and room</p>
                {p.hostelName && <p className="text-sm font-extrabold flex items-center gap-1"><MdApartment /> {p.hostelName}</p>}
                {room ? (
                  <>
                    <p className="text-3xl font-extrabold" style={H}>Room {room.roomNumber}</p>
                    <p className="text-sm font-semibold flex items-center gap-1 mt-1 capitalize"><MdLocationOn /> Floor {room.floor} {"\u00B7"} {room.type} sharing</p>
                    <p className="text-sm font-extrabold flex items-center mt-1"><MdCurrencyRupee className="text-xs" />{Number(room.rent || 0).toLocaleString("en-IN")} / month</p>
                    <Link to="/student/my-room" className="inline-flex items-center gap-1 text-sm font-extrabold mt-3 underline">View room <MdArrowForward /></Link>
                  </>
                ) : (
                  <>
                    <p className="text-xl font-extrabold" style={H}>Not allotted yet</p>
                    <Link to="/student/rooms" className="inline-flex items-center gap-1 text-sm font-extrabold mt-2 underline">Browse rooms <MdArrowForward /></Link>
                  </>
                )}
              </div>
            </Reveal>
            <Reveal delay={160}>
              <div className="sk-lift rounded-3xl p-5 bg-[#0F1F1C] text-white" style={{ border: "3px solid " + INK, boxShadow: "5px 5px 0 #FFC93C" }}>
                <span className="w-11 h-11 rounded-xl bg-[#FFC93C] text-[#0F1F1C] flex items-center justify-center text-xl"><MdReceiptLong /></span>
                <p className="mt-3 text-xs font-bold text-white/50">Rent status</p>
                {rentInfo && rentInfo.unpaid > 0 ? (
                  <>
                    <p className="text-3xl font-extrabold flex items-center" style={H}><MdCurrencyRupee className="text-[#7DF9C1]" />{rentInfo.due.toLocaleString("en-IN")} due</p>
                    <p className="text-sm text-white/50 mt-1">{rentInfo.unpaid} bill(s) pending</p>
                  </>
                ) : (
                  <p className="text-3xl font-extrabold text-[#7DF9C1]" style={H}>{rentInfo && rentInfo.total > 0 ? "All paid" : "No bills yet"}</p>
                )}
                <Link to="/student/rent-payment" className="inline-flex items-center gap-1 text-sm font-extrabold text-[#7DF9C1] mt-3 underline">Open rent page <MdArrowForward /></Link>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default StudentProfile;
