import { useState, useEffect } from "react";
import Layout from "../../components/common/Layout";
import PageBanner from "../../components/common/PageBanner";
import { useAuth } from "../../context/AuthContext";
import {
  MdReport, MdClose, MdCheckCircle, MdPending, MdBuild,
  MdCalendarToday, MdBolt, MdWater, MdCleaningServices,
  MdChair, MdWifi, MdMeetingRoom, MdRestaurant, MdHandyman, MdHelp,
  MdEmail, MdInfo,
} from "react-icons/md";

const categoryIcons = {
  Electrical: <MdBolt />,
  Plumbing: <MdWater />,
  Cleaning: <MdCleaningServices />,
  Furniture: <MdChair />,
  WiFi: <MdWifi />,
  Room: <MdMeetingRoom />,
  Mess: <MdRestaurant />,
  Maintenance: <MdHandyman />,
  Other: <MdHelp />,
};

const ComplaintManagement = () => {
  const { token } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");

  const [actionModal, setActionModal] = useState(null);
  const [newStatus, setNewStatus] = useState("");
  const [wardenNote, setWardenNote] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchComplaints();
  }, []);

  const fetchComplaints = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/complaints`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      const data = await res.json();
      setComplaints(data);
    } catch (err) {
      setError("Could not load complaints.");
    } finally {
      setLoading(false);
    }
  };

  const statusConfig = {
    pending: { color: "bg-[#FFC93C]/20 text-[#8a6400]", icon: <MdPending />, label: "Pending" },
    "in-progress": { color: "bg-[#7DF9C1]/30 text-[#0F5C3F]", icon: <MdBuild />, label: "In Progress" },
    resolved: { color: "bg-[#7DF9C1]/40 text-[#0F5C3F]", icon: <MdCheckCircle />, label: "Resolved" },
  };

  const filteredComplaints =
    filterStatus === "all" ? complaints : complaints.filter((c) => c.status === filterStatus);

  const openAction = (complaint) => {
    setActionModal(complaint);
    setNewStatus(complaint.status);
    setWardenNote(complaint.wardenNote || "");
  };

  const handleUpdate = async () => {
    setActionLoading(true);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/complaints/${actionModal._id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus, wardenNote }),
      });
      if (res.ok) {
        setActionModal(null);
        fetchComplaints();
      }
    } catch (err) {
      // silent fail, could add error UI
    } finally {
      setActionLoading(false);
    }
  };

  const counts = {
    pending: complaints.filter((c) => c.status === "pending").length,
    "in-progress": complaints.filter((c) => c.status === "in-progress").length,
    resolved: complaints.filter((c) => c.status === "resolved").length,
  };

  return (
    <Layout title="Complaint Management">
      <div className="space-y-6">
        <PageBanner kind="complaints" />

        <div className="grid sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex items-center gap-4">
            <div className="bg-[#FFC93C]/10 text-yellow-600 w-11 h-11 rounded-xl flex items-center justify-center text-xl">
              <MdPending />
            </div>
            <div>
              <p className="text-gray-400 text-xs">Pending</p>
              <p className="text-xl font-bold text-[#0F1F1C]">{counts.pending}</p>
            </div>
          </div>
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex items-center gap-4">
            <div className="bg-[#7DF9C1]/15 text-[#0E9F6E] w-11 h-11 rounded-xl flex items-center justify-center text-xl">
              <MdBuild />
            </div>
            <div>
              <p className="text-gray-400 text-xs">In Progress</p>
              <p className="text-xl font-bold text-[#0F1F1C]">{counts["in-progress"]}</p>
            </div>
          </div>
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex items-center gap-4">
            <div className="bg-[#7DF9C1]/15 text-green-600 w-11 h-11 rounded-xl flex items-center justify-center text-xl">
              <MdCheckCircle />
            </div>
            <div>
              <p className="text-gray-400 text-xs">Resolved</p>
              <p className="text-xl font-bold text-[#0F1F1C]">{counts.resolved}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 flex items-center gap-3">
          {["all", "pending", "in-progress", "resolved"].map((s) => (
            <button
              key={s}
              onClick={() => setFilterStatus(s)}
              className={`px-4 py-1.5 rounded-full text-sm font-semibold capitalize transition-all ${
                filterStatus === s ? "bg-[#0F1F1C] text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {s.replace("-", " ")}
            </button>
          ))}
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl px-4 py-3">{error}</div>
        )}

        {loading ? (
          <div className="text-center py-20 text-gray-400">
            <div className="w-10 h-10 border-4 border-[#7DF9C1]/50 border-t-[#0F1F1C] rounded-full animate-spin mx-auto mb-4" />
            Loading complaints...
          </div>
        ) : filteredComplaints.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 text-center py-20 text-gray-400">
            <MdReport className="text-5xl mx-auto mb-3 opacity-30" />
            No {filterStatus !== "all" ? filterStatus.replace("-", " ") : ""} complaints found.
          </div>
        ) : (
          <div className="space-y-4">
            {filteredComplaints.map((c) => {
              const cfg = statusConfig[c.status];
              return (
                <div key={c._id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 bg-[#7DF9C1]/15 text-[#0E9F6E] rounded-xl flex items-center justify-center text-xl">
                        {categoryIcons[c.category] || <MdHelp />}
                      </div>
                      <div>
                        <p className="font-semibold text-[#0F1F1C]">{c.title}</p>
                        <p className="text-xs text-gray-400 flex items-center gap-2 mt-0.5">
                          <span className="font-medium">{c.category}</span>
                          <span>&middot;</span>
                          <span className="flex items-center gap-1"><MdEmail className="text-xs" /> {c.student?.name}</span>
                          {c.roomNumber && <span>&middot; Room {c.roomNumber}</span>}
                        </p>
                      </div>
                    </div>
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-full flex items-center gap-1 ${cfg.color}`}>
                      {cfg.icon} {cfg.label}
                    </span>
                  </div>

                  <p className="text-sm text-gray-600 mb-3">{c.description}</p>

                  <div className="flex items-center justify-between">
                    <p className="text-xs text-gray-400 flex items-center gap-1">
                      <MdCalendarToday className="text-xs" />
                      {new Date(c.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                    </p>
                    <button
                      onClick={() => openAction(c)}
                      className="text-sm font-semibold text-[#0E9F6E] hover:text-[#0F5C3F]"
                    >
                      Update Status
                    </button>
                  </div>

                  {c.wardenNote && (
                    <div className="bg-[#7DF9C1]/15 border border-[#7DF9C1]/40 rounded-lg px-3 py-2 flex items-start gap-2 mt-3">
                      <MdInfo className="text-[#0E9F6E] mt-0.5 flex-shrink-0 text-sm" />
                      <span className="text-xs text-[#0F5C3F]"><span className="font-semibold">Your Note:</span> {c.wardenNote}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {actionModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h2 className="font-bold text-[#0F1F1C]">Update Complaint</h2>
              <button onClick={() => setActionModal(null)} className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg">
                <MdClose className="text-xl" />
              </button>
            </div>

            <div className="p-6">
              <p className="text-sm font-semibold text-[#0F1F1C] mb-1">{actionModal.title}</p>
              <p className="text-xs text-gray-400 mb-4">{actionModal.category} &middot; {actionModal.student?.name}</p>

              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Status</label>
              <select
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value)}
                className="input-field text-sm mb-4"
              >
                <option value="pending">Pending</option>
                <option value="in-progress">In Progress</option>
                <option value="resolved">Resolved</option>
              </select>

              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Note (optional)</label>
              <textarea
                value={wardenNote}
                onChange={(e) => setWardenNote(e.target.value)}
                rows={3}
                placeholder="Add a note for the student..."
                className="input-field text-sm resize-none mb-5"
              />

              <button
                onClick={handleUpdate}
                disabled={actionLoading}
                className="w-full bg-[#0F1F1C] hover:bg-[#16302B] text-white font-semibold py-2.5 rounded-xl transition-colors text-sm flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {actionLoading ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  "Save Update"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default ComplaintManagement;


