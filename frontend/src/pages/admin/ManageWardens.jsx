import { useState, useEffect, useMemo } from "react";
import Layout from "../../components/common/Layout";
import { useAuth } from "../../context/AuthContext";
import { HcCss, Hero, Toast, B, call, INK, HEAD } from "../../components/hc/HcKit";
import { Modal, Err, useHostels } from "../../components/hc/AdminKit";
import { MdSupervisorAccount, MdAdd, MdDelete, MdApartment, MdEmail, MdPhone, MdWarning } from "react-icons/md";

const COL = ["#12B886", "#F59F00", "#FF6A3D", "#228BE6", "#7950F2", "#E64980"];
const EMPTY = { name: "", email: "", phone: "", password: "", hostelId: "" };

export default function ManageWardens() {
  const { token } = useAuth();
  const api = useMemo(() => call(token), [token]);
  const { hostels } = useHostels(token);
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [modal, setModal] = useState(false);
  const [f, setF] = useState(EMPTY);
  const [fe, setFe] = useState("");
  const [saving, setSaving] = useState(false);
  const [del, setDel] = useState(null);
  const [toast, setToast] = useState("");
  const say = (m) => { setToast(m); setTimeout(() => setToast(""), 2400); };

  const load = async () => { const r = await api("/api/admin/wardens"); if (r.ok && Array.isArray(r.data)) { setList(r.data); setErr(""); } else setErr(r.data.message || "Could not load wardens"); setLoading(false); };
  useEffect(() => { load(); }, []);

  const create = async () => {
    setFe(""); setSaving(true);
    const r = await api("/api/admin/wardens", "POST", f);
    if (r.ok) { setModal(false); setF(EMPTY); say("Warden created"); load(); } else setFe(r.data.message || "Could not create warden");
    setSaving(false);
  };
  const remove = async () => { const r = await api("/api/admin/wardens/" + del._id, "DELETE"); say(r.ok ? "Warden removed" : r.data.message || "Failed"); setDel(null); load(); };
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const noWarden = hostels.filter((h) => !(h.wardens || []).length).length;

  return (
    <Layout title="Wardens">
      <HcCss />
      <div className="hk space-y-6">
        <Hero kicker="Admin panel" title="Wardens" sub="Appoint a warden for each hostel. Wardens can only see their own hostel." tiles={[["Wardens", list.length, <MdSupervisorAccount />, "#7DF9C1"], ["Hostels", hostels.length, <MdApartment />, "#FFC93C"], ["Hostels without warden", noWarden, <MdWarning />, "#FF8A5C"]]}>
          <B c="#FFC93C" onClick={() => { setF({ ...EMPTY, hostelId: hostels[0] ? hostels[0]._id : "" }); setFe(""); setModal(true); }}><MdAdd /> Add warden</B>
        </Hero>
        <Err>{err}</Err>
        {loading ? <p className="text-center py-16" style={{ color: "#6B7B73" }}>Loading wardens...</p> : list.length === 0 ? <p className="text-center py-16" style={{ color: "#6B7B73" }}>No wardens yet.</p> : (
          <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
            {list.map((w, i) => { const c = COL[i % COL.length]; return (
              <div key={w._id} className="hk-card hk-in p-5" style={{ animationDelay: i * 60 + "ms" }}>
                <div className="flex items-center gap-3">
                  <span className="w-14 h-14 rounded-full flex items-center justify-center text-xl font-extrabold text-white" style={{ background: c }}>{w.name && w.name.charAt(0).toUpperCase()}</span>
                  <div className="min-w-0 flex-1"><p className="font-extrabold truncate" style={HEAD}>{w.name}</p><p className="text-xs font-bold px-2 py-0.5 rounded-full inline-block mt-1" style={{ background: c + "22", color: c }}>{(w.hostel && w.hostel.name) || "No hostel"}</p></div>
                  <button onClick={() => setDel(w)} className="text-[#FF6A3D] text-xl p-1" aria-label="Remove warden"><MdDelete /></button>
                </div>
                <p className="text-sm mt-3 flex items-center gap-2"><MdEmail style={{ color: "#6B7B73" }} />{w.email}</p>
                {w.phone && <p className="text-sm mt-1 flex items-center gap-2"><MdPhone style={{ color: "#6B7B73" }} />{w.phone}</p>}
              </div>
            ); })}
          </div>
        )}
      </div>
      {modal && (
        <Modal title="Add warden" onClose={() => setModal(false)}>
          <div className="space-y-3">
            <Err>{fe}</Err>
            <input className="hk-inp" placeholder="Full name *" value={f.name} onChange={set("name")} />
            <input className="hk-inp" placeholder="Email *" value={f.email} onChange={set("email")} />
            <input className="hk-inp" inputMode="numeric" maxLength={10} placeholder="Mobile (10 digits)" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value.replace(/\D/g, "") })} />
            <input className="hk-inp" type="password" placeholder="Password (min 8 characters) *" value={f.password} onChange={set("password")} />
            <select className="hk-inp" value={f.hostelId} onChange={set("hostelId")}>{hostels.map((h) => <option key={h._id} value={h._id}>{h.name}</option>)}</select>
            <B c="#7DF9C1" full onClick={create} disabled={saving}>{saving ? "Creating..." : "Create warden"}</B>
          </div>
        </Modal>
      )}
      {del && (
        <Modal title="Remove warden" onClose={() => setDel(null)}>
          <p className="text-sm">Remove <b>{del.name}</b>? They will no longer be able to log in. Their notices and moments stay as "Former warden".</p>
          <div className="flex gap-3 pt-5"><B c="#fff" full onClick={() => setDel(null)}>Cancel</B><B c="#FF6A3D" full onClick={remove}>Remove</B></div>
        </Modal>
      )}
      <Toast msg={toast} />
    </Layout>
  );
}
