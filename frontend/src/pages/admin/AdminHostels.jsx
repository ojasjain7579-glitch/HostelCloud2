import { useState, useEffect, useMemo } from "react";
import Layout from "../../components/common/Layout";
import { useAuth } from "../../context/AuthContext";
import { imgUrl } from "../../components/landing/HostelsSection";
import { HcCss, Hero, Toast, B, call, API, INK, HEAD, RS } from "../../components/hc/HcKit";
import { Modal, Err, useHostels } from "../../components/hc/AdminKit";
import { MdApartment, MdAdd, MdEdit, MdDelete, MdPeople, MdMeetingRoom, MdSupervisorAccount, MdVisibility, MdRestaurant } from "react-icons/md";

const MAX = 6;
const EMPTY = { name: "", type: "coed", city: "", address: "", description: "", contactPhone: "", mapLink: "", tagline: "", about: "", contactEmail: "", features: "", rules: "", activities: "" };

export default function AdminHostels() {
  const { token } = useAuth();
  const { hostels, loading, error, reload } = useHostels(token);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [files, setFiles] = useState([]);
  const [saving, setSaving] = useState(false);
  const [fe, setFe] = useState("");
  const [toast, setToast] = useState("");
  const auth = { Authorization: "Bearer " + token };
  const say = (m) => { setToast(m); setTimeout(() => setToast(""), 2400); };

  const openAdd = () => { setEditing(null); setForm(EMPTY); setFiles([]); setFe(""); setModal(true); };
  const openEdit = (h) => {
    setEditing(h);
    setForm({ name: h.name || "", type: h.type || "coed", city: h.city || "", address: h.address || "", description: h.description || "", contactPhone: h.contactPhone || "", mapLink: h.mapLink || "", tagline: h.tagline || "", about: h.about || "", contactEmail: h.contactEmail || "", features: (h.features || []).join("\n"), rules: (h.rules || []).join("\n"), activities: (h.activities || []).join("\n") });
    setFiles([]); setFe(""); setModal(true);
  };
  const existing = editing ? (editing.images || []).length : 0;

  const save = async () => {
    setFe("");
    if (!form.name.trim()) return setFe("Hostel name is required");
    if (existing + files.length > MAX) return setFe("At most " + MAX + " photos allowed (you already have " + existing + ")");
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      files.forEach((x) => fd.append("images", x));
      const res = await fetch(API + "/api/admin/hostels" + (editing ? "/" + editing._id : ""), { method: editing ? "PUT" : "POST", headers: auth, body: fd });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || "Could not save");
      setModal(false); say(editing ? "Hostel updated" : "Hostel created"); reload();
    } catch (e) { setFe(e.message); }
    setSaving(false);
  };
  const toggle = async (h) => { const fd = new FormData(); fd.append("isActive", String(!h.isActive)); await fetch(API + "/api/admin/hostels/" + h._id, { method: "PUT", headers: auth, body: fd }); say(h.isActive ? "Hostel hidden" : "Hostel visible"); reload(); };
  const rmImg = async (h, img) => {
    if (!window.confirm("Delete this photo?")) return;
    const r = await fetch(API + "/api/admin/hostels/" + h._id + "/images/" + encodeURIComponent(img.split("/").pop()), { method: "DELETE", headers: auth });
    const d = await r.json().catch(() => null);
    if (r.ok && d) setEditing(d);
    reload();
  };
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const sum = (k) => hostels.reduce((a, h) => a + (Array.isArray(h[k]) ? h[k].length : Number(h[k] || 0)), 0);

  return (
    <Layout title="Hostels">
      <HcCss />
      <div className="hk space-y-6">
        <Hero kicker="Admin panel" title="Hostels" sub="Create hostels and manage their details, photos and public page." tiles={[["Hostels", hostels.length, <MdApartment />, "#7DF9C1"], ["Rooms", sum("roomCount"), <MdMeetingRoom />, "#FFC93C"], ["Students", sum("studentCount"), <MdPeople />, "#FF8A5C"], ["Wardens", sum("wardens"), <MdSupervisorAccount />, "#6CC4FF"]]}>
          <B c="#FFC93C" onClick={openAdd}><MdAdd /> Add hostel</B>
        </Hero>
        <Err>{error}</Err>
        {loading ? <p className="text-center py-16" style={{ color: "#6B7B73" }}>Loading hostels...</p> : hostels.length === 0 ? <p className="text-center py-16" style={{ color: "#6B7B73" }}>No hostels yet. Add your first hostel.</p> : (
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
            {hostels.map((h, i) => (
              <div key={h._id} className="hk-card hk-in overflow-hidden" style={{ animationDelay: i * 60 + "ms", padding: 0 }}>
                <div className="relative h-44 bg-[#16302B] flex items-center justify-center">
                  {h.images && h.images[0] ? <img src={imgUrl(h.images[0])} alt={h.name} className="w-full h-full object-cover" /> : <MdApartment className="text-[#7DF9C1]" size={56} />}
                  <span className="absolute top-3 right-3 text-xs font-extrabold px-3 py-1 rounded-full" style={{ background: h.isActive ? "#7DF9C1" : "#E3E9E4", border: "2px solid " + INK }}>{h.isActive ? "Visible" : "Hidden"}</span>
                  {h.mess && h.mess.enabled && <span className="absolute top-3 left-3 text-xs font-extrabold px-3 py-1 rounded-full flex items-center gap-1" style={{ background: "#FFC93C", border: "2px solid " + INK }}><MdRestaurant /> Mess {RS}{h.mess.monthlyFee}</span>}
                </div>
                <div className="p-5">
                  <h3 className="text-xl font-extrabold" style={HEAD}>{h.name}</h3>
                  <p className="text-sm capitalize" style={{ color: "#6B7B73" }}>{h.type}{h.city ? " | " + h.city : ""}</p>
                  <div className="grid grid-cols-3 gap-2 mt-4 text-center text-xs font-bold">
                    <div className="rounded-xl p-2" style={{ background: "#EAF3EE" }}><MdMeetingRoom className="mx-auto text-lg" />{h.roomCount} rooms</div>
                    <div className="rounded-xl p-2" style={{ background: "#FFF3CC" }}><MdPeople className="mx-auto text-lg" />{h.studentCount} students</div>
                    <div className="rounded-xl p-2" style={{ background: "#FFE5DC" }}><MdSupervisorAccount className="mx-auto text-lg" />{(h.wardens || []).length} wardens</div>
                  </div>
                  <div className="flex gap-2 mt-4"><B c="#7DF9C1" onClick={() => openEdit(h)}><MdEdit /> Edit</B><B c="#fff" onClick={() => toggle(h)}><MdVisibility /> {h.isActive ? "Hide" : "Show"}</B><a href={"/hostel/" + h._id} target="_blank" rel="noreferrer" className="hk-btn inline-flex items-center text-sm font-extrabold px-4 py-2.5 rounded-full" style={{ border: "2px solid " + INK }}>Public page</a></div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      {modal && (
        <Modal title={editing ? "Edit hostel" : "Add hostel"} onClose={() => setModal(false)} wide>
          <div className="space-y-3">
            <Err>{fe}</Err>
            <input className="hk-inp" placeholder="Hostel name *" value={form.name} onChange={set("name")} />
            <select className="hk-inp" value={form.type} onChange={set("type")}><option value="boys">Boys hostel</option><option value="girls">Girls hostel</option><option value="coed">Co-ed hostel</option></select>
            <div className="grid grid-cols-2 gap-3"><input className="hk-inp" placeholder="City" value={form.city} onChange={set("city")} /><input className="hk-inp" placeholder="Contact phone" value={form.contactPhone} onChange={set("contactPhone")} /></div>
            <input className="hk-inp" placeholder="Address" value={form.address} onChange={set("address")} />
            <div className="grid grid-cols-2 gap-3"><input className="hk-inp" placeholder="Contact email" value={form.contactEmail} onChange={set("contactEmail")} /><input className="hk-inp" placeholder="Google Maps link (optional)" value={form.mapLink} onChange={set("mapLink")} /></div>
            <input className="hk-inp" placeholder="Tagline" value={form.tagline} onChange={set("tagline")} />
            <textarea className="hk-inp" rows={2} placeholder="Short description" value={form.description} onChange={set("description")} />
            <div><label className="block text-sm font-bold mb-1">About this hostel (shown on the public hostel page)</label><textarea className="hk-inp" rows={5} placeholder="Write about the hostel: location, surroundings, food, study environment and life here." value={form.about} onChange={set("about")} /></div>
            <textarea className="hk-inp" rows={3} placeholder="Features, one per line (WiFi, Laundry, CCTV...)" value={form.features} onChange={set("features")} />
            <textarea className="hk-inp" rows={3} placeholder="Rules, one per line" value={form.rules} onChange={set("rules")} />
            <textarea className="hk-inp" rows={2} placeholder="Activities, one per line" value={form.activities} onChange={set("activities")} />
            {editing && existing > 0 && (
              <div><p className="text-sm font-bold mb-2">Current photos ({existing}/{MAX}). The first one is the cover.</p>
                <div className="grid grid-cols-3 gap-2">{editing.images.map((img) => <div key={img} className="relative"><img src={imgUrl(img)} alt="" className="h-20 w-full object-cover rounded-xl" /><button onClick={() => rmImg(editing, img)} className="absolute top-1 right-1 bg-white/90 text-[#FF6A3D] rounded-full p-1"><MdDelete /></button></div>)}</div></div>
            )}
            <div><p className="text-sm font-bold mb-1">Add photos (JPG, PNG or WebP, max 3 MB each)</p><input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={(e) => setFiles(Array.from(e.target.files || []))} className="text-sm" />{files.length > 0 && <p className="text-xs mt-1" style={{ color: "#6B7B73" }}>{files.length} new photo(s) selected</p>}</div>
            <B c="#7DF9C1" full onClick={save} disabled={saving}>{saving ? "Saving..." : editing ? "Save changes" : "Create hostel"}</B>
          </div>
        </Modal>
      )}
      <Toast msg={toast} />
    </Layout>
  );
}
