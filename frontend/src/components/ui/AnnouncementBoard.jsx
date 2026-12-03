import { useState, useEffect, useCallback } from "react";
import { useAuth } from "../../context/AuthContext";
import { PremCss, Hero, Toast, useApi } from "./Premium";
import { ChartsCss } from "./Charts";
import { MdSend, MdDelete, MdSchool, MdSupervisorAccount, MdApartment, MdCampaign } from "react-icons/md";

const PRI = { info: ["#12B886", "Info"], important: ["#F59F00", "Important"], urgent: ["#FF6A3D", "Urgent"] };
const AUD = { student: ["Students", <MdSchool />, "#228BE6"], warden: ["Wardens", <MdSupervisorAccount />, "#7950F2"], hosteladmin: ["Hostel Admins", <MdApartment />, "#E64980"] };
const fmt = (d) => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

export default function AnnouncementBoard({ mode }) {
  const { token } = useAuth();
  const api = useApi(token);
  const isAdmin = mode === "admin";
  const choices = isAdmin ? ["student", "warden", "hosteladmin"] : ["student", "warden"];

  const [list, setList] = useState([]);
  const [hostels, setHostels] = useState([]);
  const [f, setF] = useState({ title: "", message: "", priority: "info", audience: ["student"], hostelId: "" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState("");
  const say = (m) => { setToast(m); setTimeout(() => setToast(""), 2600); };

  const load = useCallback(async () => {
    const r = await api("/api/notices");
    if (r.ok && Array.isArray(r.data)) setList(r.data); else setErr(r.data.message || "Could not load announcements");
  }, [api]);
  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    if (!isAdmin) return;
    api("/api/admin/hostels").then((r) => { if (r.ok && Array.isArray(r.data)) setHostels(r.data); });
  }, [api, isAdmin]);

  const toggle = (a) => setF((s) => ({ ...s, audience: s.audience.includes(a) ? s.audience.filter((x) => x !== a) : [...s.audience, a] }));
  const hostelName = (id) => (hostels.find((h) => h._id === id) || {}).name;
  const goesTo = f.audience.length === 0 ? "nobody yet" : f.audience.map((a) => AUD[a][0]).join(", ") + (isAdmin ? (f.hostelId ? " of " + (hostelName(f.hostelId) || "the chosen hostel") : " of every hostel") : " of your hostel");

  const post = async () => {
    setErr("");
    if (!f.title.trim() || !f.message.trim()) return setErr("Title and message are required");
    if (f.audience.length === 0) return setErr("Please choose who this announcement is for");
    setBusy(true);
    const body = { title: f.title, message: f.message, priority: f.priority, audience: f.audience };
    if (isAdmin && f.hostelId) body.hostelId = f.hostelId;
    const r = await api("/api/notices", "POST", body);
    setBusy(false);
    if (r.ok) { say("Sent to " + goesTo); setF({ title: "", message: "", priority: "info", audience: ["student"], hostelId: "" }); load(); } else setErr(r.data.message || "Could not post");
  };
  const del = async (id) => {
    if (!window.confirm("Delete this announcement?")) return;
    const r = await api("/api/notices/" + id, "DELETE");
    say(r.ok ? "Deleted" : r.data.message || "Failed");
    load();
  };

  const count = (p) => list.filter((n) => n.priority === p).length;

  return (
    <>
      <PremCss /><ChartsCss />
      <div className="pm-wrap space-y-6">
        <Hero kicker={isAdmin ? "Super Admin" : "Hostel Admin"} title="Announcements" sub={isAdmin ? "Send a notice to students, wardens or hostel admins, for every hostel or just one." : "Send a notice to the students or wardens of your hostel."}>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", fontSize: 13 }}>
            <span className="pm-badge" style={{ background: "rgba(255,255,255,.14)", color: "#fff" }}>{list.length} posted</span>
            <span className="pm-badge" style={{ background: "#FF6A3D", color: "#fff" }}>{count("urgent")} urgent</span>
            <span className="pm-badge" style={{ background: "#F59F00", color: "#fff" }}>{count("important")} important</span>
          </div>
        </Hero>

        <div className="cx-grid" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(340px,1fr))" }}>
          <div className="cx-card" style={{ height: "fit-content" }}>
            <p className="cx-h">New announcement</p>
            {err && <div className="pm-err" style={{ margin: "10px 0" }}>{err}</div>}
            <div style={{ display: "grid", gap: 10, marginTop: 12 }}>
              <input className="pm-inp" placeholder="Title" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} />
              <textarea className="pm-inp" rows={5} placeholder="Write your message" value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} />

              <div>
                <label className="pm-lab">Who is this for?</label>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {choices.map((a) => (
                    <button type="button" key={a} onClick={() => toggle(a)} className="pm-chip" style={f.audience.includes(a) ? { background: AUD[a][2], color: "#fff", borderColor: AUD[a][2], display: "inline-flex", gap: 6, alignItems: "center" } : { display: "inline-flex", gap: 6, alignItems: "center" }}>
                      {AUD[a][1]} {AUD[a][0]}
                    </button>
                  ))}
                </div>
              </div>

              {isAdmin && (
                <div>
                  <label className="pm-lab">Which hostel?</label>
                  <select className="pm-inp" value={f.hostelId} onChange={(e) => setF({ ...f, hostelId: e.target.value })}>
                    <option value="">All hostels</option>
                    {hostels.map((h) => <option key={h._id} value={h._id}>{h.name}</option>)}
                  </select>
                </div>
              )}

              <div>
                <label className="pm-lab">Priority</label>
                <div style={{ display: "flex", gap: 8 }}>
                  {Object.entries(PRI).map(([k, [c, l]]) => (
                    <button type="button" key={k} onClick={() => setF({ ...f, priority: k })} className="pm-chip" style={{ flex: 1, ...(f.priority === k ? { background: c, color: "#fff", borderColor: c } : {}) }}>{l}</button>
                  ))}
                </div>
              </div>

              <p style={{ fontSize: 12, color: "#6B7B73" }}>This will reach: <b style={{ color: "#0F1F1C" }}>{goesTo}</b></p>
              <button className="pm-btn" disabled={busy} onClick={post} style={{ background: "#7DF9C1", color: "#0F1F1C" }}><MdSend /> {busy ? "Sending..." : "Send announcement"}</button>
            </div>
          </div>

          <div style={{ display: "grid", gap: 14, alignContent: "start" }}>
            {list.length === 0 ? (
              <div style={{ textAlign: "center", padding: "50px 10px" }}><div style={{ fontSize: 52 }}><MdCampaign /></div><p style={{ color: "#6B7B73" }}>No announcements yet.</p></div>
            ) : list.map((n, i) => {
              const p = PRI[n.priority] || PRI.info;
              const aud = n.audience && n.audience.length ? n.audience : ["student"];
              const canDel = isAdmin || n.posterRole !== "admin";
              return (
                <div key={n._id} className="cx-card" style={{ padding: 0, animationDelay: i * 50 + "ms", borderLeft: "5px solid " + p[0] }}>
                  <div style={{ padding: 16 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                      <div style={{ minWidth: 0 }}>
                        <p style={{ fontWeight: 800, color: "#0F1F1C", fontSize: 16 }}>{n.title}</p>
                        <p style={{ fontSize: 13, color: "#33413c", marginTop: 6, whiteSpace: "pre-line" }}>{n.message}</p>
                      </div>
                      {canDel && <button onClick={() => del(n._id)} aria-label="Delete" style={{ color: "#FF6A3D", fontSize: 21, background: "none", border: 0, cursor: "pointer", alignSelf: "flex-start" }}><MdDelete /></button>}
                    </div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 12, alignItems: "center" }}>
                      <span className="pm-badge" style={{ background: p[0] + "22", color: p[0] }}>{p[1]}</span>
                      {aud.map((a) => <span key={a} className="pm-badge" style={{ background: AUD[a][2] + "22", color: AUD[a][2] }}>{AUD[a][0]}</span>)}
                      {isAdmin && <span className="pm-badge" style={{ background: "#eef1ec", color: "#6B7B73" }}>{n.hostel && n.hostel.name ? n.hostel.name : "All hostels"}</span>}
                      <span style={{ fontSize: 12, color: "#6B7B73", marginLeft: "auto" }}>{(n.postedBy && n.postedBy.name) || n.posterName || "Former warden"} | {fmt(n.createdAt)}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
      <Toast msg={toast} />
    </>
  );
}
