import { useState, useEffect, useCallback } from "react";
import Layout from "../../components/common/Layout";
import { useAuth } from "../../context/AuthContext";
import { PremCss, Hero, Toast, useApi } from "../../components/ui/Premium";
import { MdAdd, MdDelete, MdEmail, MdPhone } from "react-icons/md";

const COL = ["#12B886", "#F59F00", "#FF6A3D", "#228BE6", "#7950F2", "#E64980"];
const EMPTY = { name: "", email: "", phone: "", password: "" };

export default function HostelAdminWardens() {
  const { token } = useAuth();
  const api = useApi(token);
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [modal, setModal] = useState(false);
  const [f, setF] = useState(EMPTY);
  const [fe, setFe] = useState("");
  const [saving, setSaving] = useState(false);
  const [del, setDel] = useState(null);
  const [toast, setToast] = useState("");
  const say = (m) => { setToast(m); setTimeout(() => setToast(""), 2600); };

  const load = useCallback(async () => {
    const r = await api("/api/hostel-admin/wardens");
    if (r.ok && Array.isArray(r.data)) { setList(r.data); setErr(""); } else setErr(r.data.message || "Could not load wardens");
    setLoading(false);
  }, [api]);
  useEffect(() => { load(); }, [load]);

  const create = async () => {
    setFe(""); setSaving(true);
    const r = await api("/api/hostel-admin/wardens", "POST", f);
    setSaving(false);
    if (r.ok) { setModal(false); setF(EMPTY); say("Warden created"); load(); } else setFe(r.data.message || "Could not create warden");
  };
  const remove = async () => {
    const r = await api("/api/hostel-admin/wardens/" + del._id, "DELETE");
    say(r.ok ? "Warden removed" : r.data.message || "Failed");
    setDel(null); load();
  };
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  return (
    <Layout title="Wardens">
      <PremCss />
      <div className="pm-wrap space-y-6">
        <Hero kicker="Hostel Admin" title="Your wardens" sub="Appoint wardens for your hostel. They can only see and manage your hostel.">
          <button className="pm-btn" style={{ background: "#FFC93C", color: "#0F1F1C" }} onClick={() => { setF(EMPTY); setFe(""); setModal(true); }}><MdAdd /> Add warden</button>
        </Hero>
        {err && <div className="pm-err">{err}</div>}
        {loading ? <div className="pm-grid">{[0, 1, 2].map((i) => <div key={i} className="pm-sk" />)}</div>
          : list.length === 0 ? <p style={{ textAlign: "center", padding: "50px 0", color: "#6B7B73" }}>No wardens yet. Add your first warden.</p>
          : (
            <div className="pm-grid">
              {list.map((w, i) => { const c = COL[i % COL.length]; return (
                <div key={w._id} className="pm-card" style={{ animationDelay: i * 60 + "ms" }}>
                  <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                    <span style={{ width: 50, height: 50, borderRadius: 16, background: c, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 20 }}>{(w.name || "?").charAt(0).toUpperCase()}</span>
                    <p style={{ flex: 1, fontWeight: 800, color: "#0F1F1C" }}>{w.name}</p>
                    <button onClick={() => setDel(w)} aria-label="Remove warden" style={{ color: "#FF6A3D", fontSize: 22, background: "none", border: 0, cursor: "pointer" }}><MdDelete /></button>
                  </div>
                  <p style={{ fontSize: 14, marginTop: 12, display: "flex", gap: 8, alignItems: "center" }}><MdEmail style={{ color: "#6B7B73" }} />{w.email}</p>
                  {w.phone && <p style={{ fontSize: 14, marginTop: 6, display: "flex", gap: 8, alignItems: "center" }}><MdPhone style={{ color: "#6B7B73" }} />{w.phone}</p>}
                </div>
              ); })}
            </div>
          )}
      </div>

      {modal && (
        <div className="pm-ov" onClick={() => !saving && setModal(false)}>
          <div className="pm-modal" onClick={(e) => e.stopPropagation()}>
            <p style={{ fontWeight: 800, fontSize: 20, color: "#0F1F1C", marginBottom: 12 }}>Add warden</p>
            {fe && <div className="pm-err" style={{ marginBottom: 10 }}>{fe}</div>}
            <div style={{ display: "grid", gap: 10 }}>
              <input className="pm-inp" placeholder="Full name *" value={f.name} onChange={set("name")} />
              <input className="pm-inp" type="email" placeholder="Email *" value={f.email} onChange={set("email")} />
              <input className="pm-inp" inputMode="numeric" maxLength={10} placeholder="Mobile (10 digits)" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value.replace(/\D/g, "") })} />
              <input className="pm-inp" type="password" placeholder="Password (min 8 characters) *" value={f.password} onChange={set("password")} />
              <button className="pm-btn" disabled={saving} onClick={create} style={{ background: "#7DF9C1", color: "#0F1F1C" }}>{saving ? "Creating..." : "Create warden"}</button>
            </div>
          </div>
        </div>
      )}
      {del && (
        <div className="pm-ov" onClick={() => setDel(null)}>
          <div className="pm-modal" onClick={(e) => e.stopPropagation()}>
            <p style={{ fontWeight: 800, fontSize: 18, color: "#0F1F1C" }}>Remove warden</p>
            <p style={{ fontSize: 14, marginTop: 8 }}>Remove <b>{del.name}</b>? They will no longer be able to log in. Their notices and moments stay as Former warden.</p>
            <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
              <button className="pm-btn" style={{ flex: 1, background: "#fff", border: "1.5px solid #dfe5dc" }} onClick={() => setDel(null)}>Cancel</button>
              <button className="pm-btn" style={{ flex: 1, background: "#FF6A3D", color: "#fff" }} onClick={remove}>Remove</button>
            </div>
          </div>
        </div>
      )}
      <Toast msg={toast} />
    </Layout>
  );
}
