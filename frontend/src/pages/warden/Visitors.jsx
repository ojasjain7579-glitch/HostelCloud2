import { useState, useEffect } from "react";
import Layout from "../../components/common/Layout";
import PageBanner from "../../components/common/PageBanner";
import { useAuth } from "../../context/AuthContext";
import { MdCheckCircle, MdCancel, MdPending, MdPhone, MdMeetingRoom } from "react-icons/md";

const badge = (status) => {
  if (status === "approved")
    return <span className="flex items-center gap-1 text-xs font-semibold bg-[#7DF9C1]/40 text-[#0F5C3F] px-3 py-1 rounded-full"><MdCheckCircle /> Approved</span>;
  if (status === "rejected")
    return <span className="flex items-center gap-1 text-xs font-semibold bg-[#FF6A3D]/15 text-red-600 px-3 py-1 rounded-full"><MdCancel /> Rejected</span>;
  return <span className="flex items-center gap-1 text-xs font-semibold bg-[#FFC93C]/20 text-[#8a6400] px-3 py-1 rounded-full"><MdPending /> Pending</span>;
};

const Visitors = () => {
  const { token } = useAuth();
  const [visitors, setVisitors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("pending");
  const [modal, setModal] = useState(null);
  const [actionType, setActionType] = useState("");
  const [note, setNote] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState("");

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/visitors`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed");
      setVisitors(data);
    } catch (err) {
      setError("Could not load visitors.");
    }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const openAction = (v, type) => {
    setModal(v);
    setActionType(type);
    setNote("");
    setActionError("");
  };

  const confirmAction = async () => {
    setActionLoading(true);
    setActionError("");
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/visitors/${modal._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status: actionType, wardenNote: note }),
      });
      const data = await res.json();
      if (!res.ok) {
        setActionError(data.message || "Action failed");
        setActionLoading(false);
        return;
      }
      setModal(null);
      await load();
    } catch (err) {
      setActionError("Server error. Please try again.");
    }
    setActionLoading(false);
  };

  const shown = filter === "all" ? visitors : visitors.filter((v) => v.status === filter);

  return (
    <Layout title="Visitor Requests">
      <div className="space-y-5">
        <PageBanner kind="visitors" />
        <div className="flex gap-2">
          {["pending", "approved", "rejected", "all"].map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold capitalize ${
                filter === s ? "bg-[#0F1F1C] text-white" : "bg-white border border-gray-200 text-gray-600"
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        {error && <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl px-4 py-3">{error}</div>}

        {loading ? (
          <p className="text-center py-16 text-gray-400">Loading...</p>
        ) : shown.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 text-center py-16 text-gray-400">No visitor requests here.</div>
        ) : (
          <div className="space-y-4">
            {shown.map((v) => (
              <div key={v._id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="font-semibold text-[#0F1F1C]">{v.visitorName} <span className="text-xs font-normal text-gray-400">({v.relation})</span></p>
                    <p className="text-xs text-gray-400 mt-0.5 flex items-center gap-3">
                      {v.visitorPhone && <span className="flex items-center gap-1"><MdPhone /> {v.visitorPhone}</span>}
                    </p>
                  </div>
                  {badge(v.status)}
                </div>
                <div className="grid grid-cols-3 gap-3 bg-gray-50 rounded-xl p-3 text-sm mb-3">
                  <div>
                    <p className="text-gray-400 text-xs">Student</p>
                    <p className="font-semibold text-gray-700">{v.student?.name}</p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-xs flex items-center gap-1"><MdMeetingRoom /> Room</p>
                    <p className="font-semibold text-gray-700">{v.roomNumber || v.student?.roomNumber || "-"}</p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-xs">Visit</p>
                    <p className="font-semibold text-gray-700">
                      {new Date(v.visitDate).toLocaleDateString("en-IN")} {v.visitTime}
                    </p>
                  </div>
                </div>
                {v.purpose && <p className="text-sm text-gray-500 mb-3"><span className="font-medium text-gray-700">Purpose:</span> {v.purpose}</p>}
                {v.wardenNote && <p className="text-xs text-gray-500 mb-3"><span className="font-semibold">Your note:</span> {v.wardenNote}</p>}
                {v.status === "pending" && (
                  <div className="flex gap-3">
                    <button onClick={() => openAction(v, "rejected")} className="flex-1 py-2 border border-red-300 text-red-600 font-semibold rounded-xl text-sm hover:bg-red-50">Reject</button>
                    <button onClick={() => openAction(v, "approved")} className="flex-1 py-2 bg-[#0F1F1C] hover:bg-[#16302B] text-white font-semibold rounded-xl text-sm">Approve</button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {modal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-5">
            <h3 className="font-bold text-[#0F1F1C] mb-3 capitalize">{actionType === "approved" ? "Approve" : "Reject"} visitor: {modal.visitorName}</h3>
            {actionError && <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl px-4 py-3 mb-3">{actionError}</div>}
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={3}
              placeholder="Add a note for the student (optional)..."
              className="input-field text-sm resize-none mb-4"
            />
            <div className="flex gap-3">
              <button onClick={() => setModal(null)} className="flex-1 py-2.5 border border-gray-300 text-gray-700 font-semibold rounded-xl text-sm">Cancel</button>
              <button
                onClick={confirmAction}
                disabled={actionLoading}
                className={`flex-1 py-2.5 text-white font-semibold rounded-xl text-sm disabled:opacity-60 ${actionType === "approved" ? "bg-[#0F1F1C] hover:bg-[#16302B]" : "bg-red-600 hover:bg-red-700"}`}
              >
                {actionLoading ? "Please wait..." : "Confirm"}
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default Visitors;


