import { useState, useEffect } from "react";
import Layout from "../../components/common/Layout";
import { useAuth } from "../../context/AuthContext";
import { MdPeople, MdCalendarToday, MdAccessTime, MdSend } from "react-icons/md";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";
const INK = "#0F1F1C";
const H = { fontFamily: "'Bricolage Grotesque', sans-serif" };
const HAND = { fontFamily: "'Caveat', cursive" };
const card = { border: "3px solid " + INK, boxShadow: "4px 4px 0 " + INK };
const empty = { visitorName: "", visitorPhone: "", relation: "Parent", visitDate: "", visitTime: "", purpose: "" };
const colors = { pending: "#FFC93C", approved: "#7DF9C1", rejected: "#FFB59E" };

const MyVisitors = () => {
  const { token } = useAuth();
  const [visitors, setVisitors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(empty);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const load = async () => {
    try {
      const res = await fetch(API + "/api/visitors/my", { headers: { Authorization: "Bearer " + token }, cache: "no-store" });
      const data = await res.json();
      if (res.ok && Array.isArray(data)) setVisitors(data);
    } catch (err) {}
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async () => {
    setError(""); setSuccess("");
    if (!form.visitorName.trim() || !form.visitDate) { setError("Visitor name and visit date are required"); return; }
    setSubmitting(true);
    try {
      const res = await fetch(API + "/api/visitors", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) setError(data.message || "Could not send request");
      else { setSuccess("Visitor request sent to warden"); setForm(empty); load(); }
    } catch (err) {
      setError("Server error. Please try again.");
    }
    setSubmitting(false);
  };

  return (
    <Layout title="My Visitors">
      <div className="mb-6">
        <p className="text-3xl text-[#FF6A3D]" style={HAND}>someone coming over?</p>
        <h2 className="text-3xl font-extrabold text-[#0F1F1C]" style={H}>Visitors</h2>
      </div>
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-5" style={card}>
          <h3 className="font-extrabold text-[#0F1F1C] text-lg mb-4 flex items-center gap-2" style={H}><MdPeople /> Add a visitor</h3>
          {error && <div className="text-[#FF6A3D] font-bold text-sm rounded-xl px-4 py-3 mb-3" style={{ border: "2px solid #FF6A3D" }}>{error}</div>}
          {success && <div className="text-[#0F1F1C] font-bold text-sm rounded-xl px-4 py-3 mb-3 bg-[#7DF9C1]" style={{ border: "2px solid " + INK }}>{success}</div>}
          <div className="space-y-3">
            <input className="input-field text-sm" placeholder="Visitor name *" value={form.visitorName} onChange={set("visitorName")} />
            <input className="input-field text-sm" placeholder="Visitor phone" value={form.visitorPhone} onChange={set("visitorPhone")} />
            <select className="input-field text-sm" value={form.relation} onChange={set("relation")}>
              {["Parent", "Sibling", "Relative", "Friend", "Guardian", "Other"].map((r) => <option key={r}>{r}</option>)}
            </select>
            <div className="grid grid-cols-2 gap-3">
              <input type="date" className="input-field text-sm" value={form.visitDate} onChange={set("visitDate")} />
              <input type="time" className="input-field text-sm" value={form.visitTime} onChange={set("visitTime")} />
            </div>
            <textarea rows={2} className="input-field text-sm resize-none" placeholder="Purpose of visit" value={form.purpose} onChange={set("purpose")} />
            <button onClick={submit} disabled={submitting}
              className="w-full py-3 bg-[#FFC93C] text-[#0F1F1C] font-extrabold rounded-full text-sm flex items-center justify-center gap-2 disabled:opacity-60"
              style={{ border: "3px solid " + INK, boxShadow: "3px 3px 0 " + INK }}>
              <MdSend /> {submitting ? "Sending..." : "Send request"}
            </button>
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="font-extrabold text-[#0F1F1C] text-lg" style={H}>Your visitor requests</h3>
          {loading ? (
            <p className="text-[#0F1F1C]/50 text-sm">Loading...</p>
          ) : visitors.length === 0 ? (
            <div className="bg-white rounded-2xl text-center py-12 text-[#0F1F1C]/50 text-sm" style={card}>No visitor requests yet.</div>
          ) : (
            visitors.map((v) => (
              <div key={v._id} className="bg-white rounded-2xl p-4" style={card}>
                <div className="flex items-center justify-between gap-2">
                  <p className="font-extrabold text-[#0F1F1C]" style={H}>{v.visitorName} <span className="text-xs font-bold text-[#0F1F1C]/50">({v.relation})</span></p>
                  <span className="text-xs font-extrabold px-3 py-1 rounded-full capitalize text-[#0F1F1C]" style={{ background: colors[v.status] || "#eee", border: "2px solid " + INK }}>{v.status}</span>
                </div>
                <p className="text-xs text-[#0F1F1C]/60 mt-2 flex items-center gap-3">
                  <span className="flex items-center gap-1"><MdCalendarToday /> {new Date(v.visitDate).toLocaleDateString("en-IN")}</span>
                  {v.visitTime && <span className="flex items-center gap-1"><MdAccessTime /> {v.visitTime}</span>}
                </p>
                {v.wardenNote && <p className="text-xs text-[#0F1F1C] mt-2 bg-[#F5F7F2] rounded-lg px-3 py-2" style={{ border: "2px dashed " + INK }}><span className="font-extrabold">Warden note:</span> {v.wardenNote}</p>}
              </div>
            ))
          )}
        </div>
      </div>
    </Layout>
  );
};

export default MyVisitors;
