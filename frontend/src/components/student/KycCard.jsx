import { useState, useEffect, useRef } from "react";
import { useAuth } from "../../context/AuthContext";
import { MdBadge, MdFamilyRestroom, MdSchool, MdImage, MdCheck, MdCloudUpload, MdVerified, MdWarning, MdClose } from "react-icons/md";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";
const INK = "#0F1F1C";
const H = { fontFamily: "'Bricolage Grotesque', sans-serif", letterSpacing: "-0.02em" };

export default function KycCard() {
  const { token } = useAuth();
  const auth = { Authorization: "Bearer " + token };
  const [d, setD] = useState(null);
  const [f, setF] = useState({ aadharNumber: "", parentPhone: "", college: "", course: "" });
  const [file, setFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [img, setImg] = useState("");
  const ref = useRef(null);

  const load = async () => {
    try {
      const r = await fetch(API + "/api/rooms/my-kyc", { headers: auth, cache: "no-store" });
      const j = await r.json();
      if (r.ok) { setD(j); setF({ aadharNumber: j.aadharNumber || "", parentPhone: j.parentPhone || "", college: j.college || "", course: j.course || "" }); }
    } catch (e) {}
  };
  useEffect(() => { load(); }, []);
  useEffect(() => () => { if (img) URL.revokeObjectURL(img); }, [img]);

  const view = async () => {
    setErr("");
    try {
      const r = await fetch(API + "/api/rooms/my-kyc/image", { headers: auth });
      if (!r.ok) { const j = await r.json().catch(() => ({})); throw new Error(j.message || "Could not load image"); }
      setImg(URL.createObjectURL(await r.blob()));
    } catch (e) { setErr(e.message); }
  };

  const save = async () => {
    setErr(""); setMsg("");
    const num = f.aadharNumber.replace(/\s+/g, "");
    if (num && !/^\d{12}$/.test(num)) return setErr("Aadhar number must be exactly 12 digits");
    if (f.parentPhone && !/^\d{10}$/.test(f.parentPhone)) return setErr("Parents mobile must be exactly 10 digits");
    if (file && file.size > 2 * 1024 * 1024) return setErr("Image must be 2 MB or smaller");
    setSaving(true);
    try {
      const fd = new FormData();
      if (num) fd.append("aadharNumber", num);
      fd.append("parentPhone", f.parentPhone); fd.append("college", f.college); fd.append("course", f.course);
      if (file) fd.append("aadharImage", file);
      const r = await fetch(API + "/api/rooms/my-kyc", { method: "POST", headers: auth, body: fd });
      const j = await r.json();
      if (!r.ok) throw new Error(j.message || "Could not save");
      setMsg("Saved. Your warden can now see these details."); setFile(null); if (ref.current) ref.current.value = ""; load();
    } catch (e) { setErr(e.message); }
    setSaving(false);
  };

  const done = d && d.hasImage && d.aadharNumber && d.parentPhone && d.college;
  const inp = "input-field text-sm";
  const lbl = "block text-sm font-extrabold mb-1.5 flex items-center gap-1.5";
  return (
    <div className="bg-white rounded-3xl p-5" style={{ border: "3px solid " + INK, boxShadow: "5px 5px 0 " + INK }}>
      <div className="flex items-center justify-between flex-wrap gap-2 mb-4">
        <h3 className="font-extrabold text-xl" style={H}>KYC and guardian details</h3>
        <span className="flex items-center gap-1 text-xs font-extrabold px-3 py-1.5 rounded-full" style={{ background: done ? "#7DF9C1" : "#FFC93C", border: "2px solid " + INK }}>{done ? <MdVerified /> : <MdWarning />} {done ? "Complete" : "Incomplete"}</span>
      </div>
      <p className="text-xs text-[#0F1F1C]/60 mb-4">Only your hostel warden can see this. Aadhar photo: JPG, PNG or WebP, max 2 MB.</p>
      {err && <div className="text-[#FF6A3D] font-bold text-sm rounded-xl px-4 py-3 mb-3" style={{ border: "2px solid #FF6A3D" }}>{err}</div>}
      {msg && <div className="bg-[#7DF9C1] font-bold text-sm rounded-xl px-4 py-3 mb-3 flex items-center gap-2" style={{ border: "2px solid " + INK }}><MdCheck /> {msg}</div>}
      <div className="grid sm:grid-cols-2 gap-4">
        <div><label className={lbl}><MdBadge /> Aadhar number (12 digits)</label><input className={inp} inputMode="numeric" maxLength={14} value={f.aadharNumber} onChange={(e) => setF({ ...f, aadharNumber: e.target.value.replace(/[^\d\s]/g, "") })} placeholder="1234 5678 9012" /></div>
        <div><label className={lbl}><MdFamilyRestroom /> Parents / guardian mobile</label><input className={inp} inputMode="numeric" maxLength={10} value={f.parentPhone} onChange={(e) => setF({ ...f, parentPhone: e.target.value.replace(/\D/g, "") })} placeholder="10 digits" /></div>
        <div><label className={lbl}><MdSchool /> College / coaching</label><input className={inp} value={f.college} onChange={(e) => setF({ ...f, college: e.target.value })} placeholder="Where do you study?" /></div>
        <div><label className={lbl}>Course / class (optional)</label><input className={inp} value={f.course} onChange={(e) => setF({ ...f, course: e.target.value })} placeholder="e.g. B.Tech 2nd year" /></div>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <input ref={ref} type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setFile(e.target.files && e.target.files[0])} className="text-sm file:mr-3 file:py-2 file:px-4 file:rounded-full file:border-2 file:border-[#0F1F1C] file:bg-[#7DF9C1] file:font-bold" />
        {d && d.hasImage && <button onClick={view} className="flex items-center gap-1.5 text-xs font-extrabold px-4 py-2 rounded-full bg-[#FFC93C]" style={{ border: "2px solid " + INK }}><MdImage /> View my upload</button>}
      </div>
      <button onClick={save} disabled={saving} className="mt-4 w-full bg-[#7DF9C1] font-extrabold py-3 rounded-full flex items-center justify-center gap-2 disabled:opacity-60" style={{ border: "3px solid " + INK, boxShadow: "3px 3px 0 " + INK }}>{saving ? "Saving..." : <><MdCloudUpload /> Save details</>}</button>
      {img && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4" onClick={() => setImg("")}>
          <div className="bg-white rounded-2xl p-4 max-w-lg w-full" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-2"><b>Your Aadhar upload</b><button onClick={() => setImg("")}><MdClose className="text-xl" /></button></div>
            <img src={img} alt="Aadhar" className="w-full max-h-[70vh] object-contain rounded-xl bg-[#F5F7F2]" />
          </div>
        </div>
      )}
    </div>
  );
}
