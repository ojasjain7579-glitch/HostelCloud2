import { useState, useEffect } from "react";
import Layout from "../../components/common/Layout";
import PageBanner from "../../components/common/PageBanner";
import { useAuth } from "../../context/AuthContext";
import { MdCampaign, MdAdd, MdDelete, MdClose, MdPerson, MdCalendarToday } from "react-icons/md";

const priorityColor = {
  info: "bg-[#7DF9C1]/30 text-[#0F5C3F]",
  important: "bg-[#FFC93C]/20 text-[#8a6400]",
  urgent: "bg-[#FF6A3D]/15 text-[#C2410C]",
};

function NoticeBoardWarden() {
  const { token } = useAuth();
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ title: "", message: "", priority: "info" });
  const [posting, setPosting] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    fetchNotices();
  }, []);

  const fetchNotices = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/notices`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setNotices(data);
    } catch (err) {
      setError("Could not load notices.");
    } finally {
      setLoading(false);
    }
  };

  const handlePost = async (e) => {
    e.preventDefault();
    setPosting(true);
    setError("");
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/notices`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Could not post notice");
      setModalOpen(false);
      setForm({ title: "", message: "", priority: "info" });
      fetchNotices();
    } catch (err) {
      setError(err.message || "Could not post notice.");
    } finally {
      setPosting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/notices/${deleteTarget._id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      setDeleteTarget(null);
      fetchNotices();
    } catch (err) {
      setError("Could not delete notice.");
      setDeleteTarget(null);
    }
  };

  return (
    <Layout title="Notice Board">
      <div className="space-y-6">
        <PageBanner kind="notices" />
        <div className="flex items-center justify-between">
          <p className="text-gray-500 text-sm">Post announcements visible to every student.</p>
          <button
            onClick={() => setModalOpen(true)}
            className="flex items-center gap-2 bg-[#0F1F1C] hover:bg-[#16302B] text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors"
          >
            <MdAdd /> New Notice
          </button>
        </div>

        {error && <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl px-4 py-3">{error}</div>}

        {loading ? (
          <div className="text-center py-20 text-gray-400">
            <div className="w-10 h-10 border-4 border-[#7DF9C1]/50 border-t-[#0F1F1C] rounded-full animate-spin mx-auto mb-4" />
            Loading notices...
          </div>
        ) : notices.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 text-center py-20">
            <MdCampaign className="text-6xl text-gray-200 mx-auto mb-4" />
            <p className="font-bold text-gray-700 text-lg mb-1">No Notices Yet</p>
            <p className="text-gray-400 text-sm">Click "New Notice" to post the first announcement.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {notices.map((n) => (
              <div key={n._id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-[#0F1F1C]">{n.title}</h3>
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-full capitalize ${priorityColor[n.priority]}`}>
                      {n.priority}
                    </span>
                  </div>
                  <button
                    onClick={() => setDeleteTarget(n)}
                    className="text-gray-300 hover:text-red-500 p-1.5 rounded-lg hover:bg-red-50"
                  >
                    <MdDelete />
                  </button>
                </div>
                <p className="text-sm text-gray-600 mb-3">{n.message}</p>
                <p className="text-xs text-gray-400 flex items-center gap-3">
                  <span className="flex items-center gap-1"><MdPerson /> {n.postedBy?.name}</span>
                  <span className="flex items-center gap-1">
                    <MdCalendarToday /> {new Date(n.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                  </span>
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h2 className="font-bold text-[#0F1F1C]">New Notice</h2>
              <button onClick={() => setModalOpen(false)} className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg">
                <MdClose className="text-xl" />
              </button>
            </div>
            <form onSubmit={handlePost} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Title</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="input-field text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Message</label>
                <textarea
                  required
                  rows={4}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="input-field text-sm resize-none"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Priority</label>
                <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })} className="input-field text-sm">
                  <option value="info">Info</option>
                  <option value="important">Important</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>
              <button type="submit" disabled={posting} className="btn-primary text-sm w-full disabled:opacity-60">
                {posting ? "Posting..." : "Post Notice"}
              </button>
            </form>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h2 className="font-bold text-[#0F1F1C]">Delete Notice</h2>
              <button onClick={() => setDeleteTarget(null)} className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg">
                <MdClose className="text-xl" />
              </button>
            </div>
            <div className="p-6">
              <p className="text-sm text-gray-600">
                Delete notice <span className="font-semibold text-[#0F1F1C]">{deleteTarget.title}</span>?
              </p>
              <div className="flex gap-3 pt-5">
                <button onClick={() => setDeleteTarget(null)} className="flex-1 py-2.5 border border-gray-300 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 text-sm">
                  Cancel
                </button>
                <button onClick={handleDelete} className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-xl text-sm">
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}

export default NoticeBoardWarden;


