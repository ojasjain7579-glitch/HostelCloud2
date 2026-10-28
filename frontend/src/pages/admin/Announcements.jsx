import { useState, useEffect, useMemo } from "react";
import Layout from "../../components/common/Layout";
import { useAuth } from "../../context/AuthContext";
import { HcCss, Hero, Toast, B, call, fmtD, INK, HEAD } from "../../components/hc/HcKit";
import { Err } from "../../components/hc/AdminKit";
import { MdCampaign, MdSend, MdDelete, MdInfo, MdPriorityHigh, MdWarning } from "react-icons/md";

const PRI = { info: ["#7DF9C1", "Info"], important: ["#FFC93C", "Important"], urgent: ["#FF6A3D", "Urgent"] };

export default function Announcements() {
  const { token } = useAuth();
  const api = useMemo(() => call(token), [token]);
  const [list, setList] = useState([]);
  const [f, setF] = useState({ title: "", message: "", priority: "info" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState("");
  const say = (m) => { setToast(m); setTimeout(() => setToast(""), 2400); };
  const load = async () => { const r = await api("/api/notices"); if (r.ok && Array.isArray(r.data)) setList(r.data); else setErr(r.data.message || "Could not load announcements"); };
  useEffect(() => { load(); }, []);

  const post = async () => {
    setErr("");
    if (!f.title.trim() || !f.message.trim()) return setErr("Title and message are required");
    setBusy(true);
    const r = await api("/api/notices", "POST", f);
    if (r.ok) { say("Announcement sent to all students"); setF({ title: "", message: "", priority: "info" }); load(); } else setErr(r.data.message || "Could not post");
    setBusy(false);
  };
  const del = async (id) => { if (!window.confirm("Delete this announcement?")) return; const r = await api("/api/notices/" + id, "DELETE"); say(r.ok ? "Deleted" : r.data.message || "Failed"); load(); };

  return (
    <Layout title="Announcements">
      <HcCss />
      <div className="hk space-y-6">
        <Hero kicker="Admin panel" title="Announcements" sub="Post a notice that reaches students of every hostel." tiles={[["Posted", list.length, <MdCampaign />, "#7DF9C1"], ["Urgent", list.filter((n) => n.priority === "urgent").length, <MdWarning />, "#FF8A5C"], ["Important", list.filter((n) => n.priority === "important").length, <MdPriorityHigh />, "#FFC93C"], ["Info", list.filter((n) => n.priority === "info").length, <MdInfo />, "#6CC4FF"]]} />
        <div className="grid lg:grid-cols-5 gap-6">
          <div className="hk-card p-6 space-y-3 lg:col-span-2 h-fit">
            <h3 className="font-extrabold text-xl" style={HEAD}>New announcement</h3>
            <Err>{err}</Err>
            <input className="hk-inp" placeholder="Title" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} />
            <textarea className="hk-inp" rows={5} placeholder="Write your message" value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} />
            <div className="flex gap-2">{Object.entries(PRI).map(([k, [c, l]]) => <button key={k} onClick={() => setF({ ...f, priority: k })} className="hk-btn flex-1 py-2 rounded-full text-sm font-extrabold" style={{ background: f.priority === k ? c : "#fff", border: "2px solid " + INK, color: f.priority === "urgent" && k === "urgent" ? "#fff" : INK }}>{l}</button>)}</div>
            <B c="#7DF9C1" full onClick={post} disabled={busy}><MdSend /> {busy ? "Sending..." : "Send to all students"}</B>
          </div>
          <div className="lg:col-span-3 space-y-4">
            {list.length === 0 ? <p className="text-center py-12" style={{ color: "#6B7B73" }}>No announcements yet.</p> : list.map((n, i) => {
              const p = PRI[n.priority] || PRI.info;
              return (
                <div key={n._id} className="hk-card hk-in overflow-hidden" style={{ padding: 0, animationDelay: i * 50 + "ms" }}>
                  <div className="px-5 py-2.5 flex items-center justify-between" style={{ background: p[0], borderBottom: "2px solid " + INK, color: n.priority === "urgent" ? "#fff" : INK }}><span className="text-xs font-extrabold tracking-widest uppercase">{p[1]}</span><span className="text-xs font-bold">{fmtD(n.createdAt)}</span></div>
                  <div className="p-5 flex justify-between gap-3"><div><h4 className="font-extrabold text-lg" style={HEAD}>{n.title}</h4><p className="text-sm mt-1 whitespace-pre-line">{n.message}</p><p className="text-xs font-bold mt-2" style={{ color: "#6B7B73" }}>{(n.postedBy && n.postedBy.name) || n.posterName || "Former warden"}</p></div><button onClick={() => del(n._id)} className="text-[#FF6A3D] text-xl self-start" aria-label="Delete"><MdDelete /></button></div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
      <Toast msg={toast} />
    </Layout>
  );
}
