import { useState, useEffect } from "react";
import Layout from "../../components/common/Layout";
import { useAuth } from "../../context/AuthContext";
import { KitCSS, PageHead, Empty, Loading, ErrorBox, INK, H, stk, API } from "../../components/student/StudentKit";
import { MdCampaign, MdPerson, MdCalendarToday, MdInfo, MdPriorityHigh, MdWarning } from "react-icons/md";

const PRI = {
  info: { bg: "#7DF9C1", t: "Info", i: <MdInfo /> },
  important: { bg: "#FFC93C", t: "Important", i: <MdPriorityHigh /> },
  urgent: { bg: "#FF6A3D", t: "Urgent", i: <MdWarning />, light: true },
};

function NoticeBoardPage() {
  const { token } = useAuth();
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [f, setF] = useState("all");

  useEffect(() => { fetchNotices(); }, []);

  const fetchNotices = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API}/api/notices`, { headers: { Authorization: `Bearer ${token}` } });
      const data = await res.json();
      setNotices(res.ok && Array.isArray(data) ? data : []);
    } catch (err) {
      setError("Could not load notices.");
    } finally {
      setLoading(false);
    }
  };

  const shown = f === "all" ? notices : notices.filter((n) => n.priority === f);
  const urgent = notices.filter((n) => n.priority === "urgent").length;

  return (
    <Layout title="Notice Board">
      <KitCSS />
      <div className="space-y-6">
        <PageHead hand="pinned for you" title="Notice board" sub={notices.length + " announcement" + (notices.length === 1 ? "" : "s") + (urgent ? " (" + urgent + " urgent)" : "")}
          right={<div className="flex gap-2 flex-wrap">{["all", "info", "important", "urgent"].map((k) => (
            <button key={k} onClick={() => setF(k)} className={"px-4 py-2 rounded-full text-sm font-extrabold capitalize " + (f === k ? "bg-[#0F1F1C] text-[#7DF9C1]" : "bg-white")} style={{ border: "2px solid " + INK }}>{k}</button>))}</div>} />
        {error && <ErrorBox>{error}</ErrorBox>}
        {loading ? <Loading text="Loading notices..." /> : shown.length === 0 ? (
          <Empty icon={<MdCampaign />} title="No notices" text="Your warden has not posted anything here yet." />
        ) : (
          <div className="grid lg:grid-cols-2 gap-5">
            {shown.map((n, i) => {
              const p = PRI[n.priority] || PRI.info;
              return (
                <div key={n._id} className="sk-in sk-lift bg-white rounded-3xl overflow-hidden relative" style={{ ...stk(5), animationDelay: i * 60 + "ms" }}>
                  <span className="absolute -top-3 left-6 w-4 h-4 rounded-full bg-[#FF6A3D]" style={{ border: "2px solid " + INK }} />
                  <div className="px-5 py-3 flex items-center justify-between" style={{ background: p.bg, color: p.light ? "#fff" : INK, borderBottom: "3px solid " + INK }}>
                    <span className="flex items-center gap-1.5 text-xs font-extrabold tracking-widest uppercase">{p.i} {p.t}</span>
                    <span className="text-xs font-bold flex items-center gap-1"><MdCalendarToday /> {new Date(n.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>
                  </div>
                  <div className="p-5">
                    <h3 className="text-xl font-extrabold leading-tight" style={H}>{n.title}</h3>
                    <p className="text-sm text-[#0F1F1C]/75 mt-2 whitespace-pre-line">{n.message}</p>
                    <p className="text-xs font-bold text-[#0F1F1C]/50 mt-4 flex items-center gap-1"><MdPerson /> {(n.postedBy && n.postedBy.name) || n.posterName || "Former warden"}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Layout>
  );
}

export default NoticeBoardPage;
