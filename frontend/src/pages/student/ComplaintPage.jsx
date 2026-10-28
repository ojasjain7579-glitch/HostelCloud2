import { useState, useEffect } from "react";
import Layout from "../../components/common/Layout";
import { useAuth } from "../../context/AuthContext";
import {
  MdReport, MdAdd, MdClose, MdCheckCircle, MdPending, MdBuild, MdInfo, MdCalendarToday,
  MdBolt, MdWater, MdCleaningServices, MdChair, MdWifi, MdMeetingRoom, MdRestaurant, MdHandyman, MdHelp,
} from "react-icons/md";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";
const INK = "#0F1F1C";
const H = { fontFamily: "'Bricolage Grotesque', sans-serif" };
const HAND = { fontFamily: "'Caveat', cursive" };
const card = { border: "3px solid " + INK, boxShadow: "4px 4px 0 " + INK };

const categoryIcons = {
  Electrical: <MdBolt />, Plumbing: <MdWater />, Cleaning: <MdCleaningServices />, Furniture: <MdChair />,
  WiFi: <MdWifi />, Room: <MdMeetingRoom />, Mess: <MdRestaurant />, Maintenance: <MdHandyman />, Other: <MdHelp />,
};

const statusConfig = {
  pending: { bg: "#FFC93C", icon: <MdPending />, label: "Pending" },
  "in-progress": { bg: "#FFB59E", icon: <MdBuild />, label: "In Progress" },
  resolved: { bg: "#7DF9C1", icon: <MdCheckCircle />, label: "Resolved" },
};

const ComplaintPage = () => {
  const { token } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ category: "", title: "", description: "" });
  const [submitLoading, setSubmitLoading] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [submitSuccess, setSubmitSuccess] = useState(false);

  useEffect(() => { fetchComplaints(); }, []);

  const fetchComplaints = async () => {
    setLoading(true);
    try {
      const res = await fetch(API + "/api/complaints/my", { headers: { Authorization: "Bearer " + token }, cache: "no-store" });
      const data = await res.json();
      if (!res.ok) setError((data && data.message) || "Could not load complaints.");
      setComplaints(res.ok && Array.isArray(data) ? data : []);
    } catch (err) {
      setError("Could not load complaints.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    setSubmitLoading(true);
    setSubmitError("");
    try {
      const res = await fetch(API + "/api/complaints", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) { setSubmitError(data.message || "Could not submit complaint"); setSubmitLoading(false); return; }
      setSubmitSuccess(true);
      fetchComplaints();
      setTimeout(() => { setModalOpen(false); setSubmitSuccess(false); setForm({ category: "", title: "", description: "" }); }, 1500);
    } catch (err) {
      setSubmitError("Server error. Please try again.");
    } finally {
      setSubmitLoading(false);
    }
  };

  const open = complaints.filter((c) => c.status !== "resolved").length;

  return (
    <Layout title="Complaints">
      <div className="space-y-6">
        <div className="flex items-end justify-between flex-wrap gap-4">
          <div>
            <p className="text-3xl text-[#FF6A3D]" style={HAND}>something wrong?</p>
            <h2 className="text-3xl font-extrabold text-[#0F1F1C]" style={H}>Your complaints</h2>
            <p className="text-sm text-[#0F1F1C]/60 mt-1">{complaints.length} total {"\u00B7"} {open} still open</p>
          </div>
          <button onClick={() => setModalOpen(true)} className="flex items-center gap-2 bg-[#FFC93C] text-[#0F1F1C] font-extrabold px-5 py-3 rounded-full" style={{ border: "3px solid " + INK, boxShadow: "3px 3px 0 " + INK }}>
            <MdAdd /> New complaint
          </button>
        </div>

        {error && <div className="bg-white text-[#FF6A3D] font-bold text-sm rounded-2xl px-4 py-3" style={card}>{error}</div>}

        {loading ? (
          <div className="text-center py-20 text-[#0F1F1C]/50">
            <div className="w-10 h-10 border-4 border-[#7DF9C1] border-t-[#0F1F1C] rounded-full animate-spin mx-auto mb-4" />
            Loading complaints...
          </div>
        ) : complaints.length === 0 ? (
          <div className="bg-white rounded-2xl text-center py-16" style={card}>
            <MdReport className="text-6xl text-[#0F1F1C]/20 mx-auto mb-3" />
            <p className="font-extrabold text-[#0F1F1C] text-lg" style={H}>All quiet here</p>
            <p className="text-[#0F1F1C]/60 text-sm mt-1">Tap "New complaint" to report an issue.</p>
          </div>
        ) : (
          <div className="grid lg:grid-cols-2 gap-5">
            {complaints.map((c) => {
              const cfg = statusConfig[c.status] || statusConfig.pending;
              return (
                <div key={c._id} className="bg-white rounded-2xl p-5" style={card}>
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-12 h-12 bg-[#7DF9C1] rounded-xl flex items-center justify-center text-2xl flex-shrink-0" style={{ border: "2px solid " + INK }}>
                        {categoryIcons[c.category] || <MdHelp />}
                      </div>
                      <div className="min-w-0">
                        <p className="font-extrabold text-[#0F1F1C] truncate" style={H}>{c.title}</p>
                        <p className="text-xs text-[#0F1F1C]/60 flex items-center gap-1 mt-0.5">
                          <span className="font-bold">{c.category}</span><span>{"\u00B7"}</span>
                          <MdCalendarToday />
                          {new Date(c.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-extrabold px-3 py-1 rounded-full flex items-center gap-1 flex-shrink-0 text-[#0F1F1C]" style={{ background: cfg.bg, border: "2px solid " + INK }}>
                      {cfg.icon} {cfg.label}
                    </span>
                  </div>
                  <p className="text-sm text-[#0F1F1C]/75 mb-3">{c.description}</p>
                  {c.wardenNote && (
                    <div className="bg-[#F5F7F2] rounded-xl px-3 py-2 flex items-start gap-2" style={{ border: "2px dashed " + INK }}>
                      <MdInfo className="mt-0.5 flex-shrink-0 text-[#FF6A3D]" />
                      <span className="text-xs text-[#0F1F1C]"><span className="font-extrabold">Warden note:</span> {c.wardenNote}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-lg max-h-[90vh] overflow-y-auto" style={{ border: "3px solid " + INK, boxShadow: "6px 6px 0 " + INK }}>
            <div className="flex items-center justify-between px-6 py-4 border-b-[3px] border-[#0F1F1C]">
              <h2 className="font-extrabold text-xl text-[#0F1F1C]" style={H}>File a complaint</h2>
              <button onClick={() => setModalOpen(false)} className="p-1.5 text-[#0F1F1C] hover:bg-[#F5F7F2] rounded-lg"><MdClose className="text-xl" /></button>
            </div>
            <div className="p-6">
              {submitSuccess ? (
                <div className="text-center py-6">
                  <MdCheckCircle className="text-6xl text-[#0F1F1C] bg-[#7DF9C1] rounded-full mx-auto mb-3" />
                  <p className="font-extrabold text-[#0F1F1C] text-lg" style={H}>Complaint submitted!</p>
                  <p className="text-sm text-[#0F1F1C]/60 mt-1">Your warden will review it soon.</p>
                </div>
              ) : (
                <>
                  {submitError && <div className="text-[#FF6A3D] font-bold text-sm rounded-xl px-4 py-3 mb-4" style={{ border: "2px solid #FF6A3D" }}>{submitError}</div>}
                  <label className="block text-sm font-extrabold text-[#0F1F1C] mb-2">Category</label>
                  <div className="grid grid-cols-3 gap-2 mb-4">
                    {Object.keys(categoryIcons).map((cat) => (
                      <button key={cat} type="button" onClick={() => setForm({ ...form, category: cat })}
                        className={"flex flex-col items-center gap-1 py-2 rounded-xl text-xs font-extrabold " + (form.category === cat ? "bg-[#0F1F1C] text-[#7DF9C1]" : "bg-white text-[#0F1F1C]")}
                        style={{ border: "2px solid " + INK }}>
                        <span className="text-xl">{categoryIcons[cat]}</span>{cat}
                      </button>
                    ))}
                  </div>
                  <label className="block text-sm font-extrabold text-[#0F1F1C] mb-1.5">Title</label>
                  <input type="text" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Brief summary of the issue" className="input-field text-sm mb-4" />
                  <label className="block text-sm font-extrabold text-[#0F1F1C] mb-1.5">Description</label>
                  <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={4} placeholder="Describe the issue in detail..." className="input-field text-sm resize-none mb-5" />
                  <button onClick={handleSubmit} disabled={submitLoading || !form.category || !form.title || !form.description}
                    className="w-full bg-[#FFC93C] text-[#0F1F1C] font-extrabold py-3 rounded-full text-sm flex items-center justify-center gap-2 disabled:opacity-50"
                    style={{ border: "3px solid " + INK, boxShadow: "3px 3px 0 " + INK }}>
                    {submitLoading ? <div className="w-4 h-4 border-2 border-[#0F1F1C] border-t-transparent rounded-full animate-spin" /> : "Submit complaint"}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default ComplaintPage;
