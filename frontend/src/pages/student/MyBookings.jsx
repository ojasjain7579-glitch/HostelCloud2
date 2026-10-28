import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Layout from "../../components/common/Layout";
import { useAuth } from "../../context/AuthContext";
import { KitCSS, PageHead, Empty, Loading, ErrorBox, INK, H, stk, API } from "../../components/student/StudentKit";
import { MdCheckCircle, MdCancel, MdPending, MdMeetingRoom, MdCurrencyRupee, MdInfo, MdArrowForward, MdSend, MdVisibility } from "react-icons/md";

const STATUS = {
  pending: { label: "Pending", icon: <MdPending />, bg: "#FFC93C" },
  approved: { label: "Approved", icon: <MdCheckCircle />, bg: "#7DF9C1" },
  rejected: { label: "Rejected", icon: <MdCancel />, bg: "#FF9A7A" },
};

function Timeline({ status }) {
  const reviewed = status !== "pending";
  const endLabel = status === "rejected" ? "Rejected" : "Approved";
  const endColor = status === "rejected" ? "#FF6A3D" : "#7DF9C1";
  const steps = [
    { t: "Sent", done: true, c: "#7DF9C1", i: <MdSend /> },
    { t: "Reviewed", done: reviewed, c: "#FFC93C", i: <MdVisibility /> },
    { t: reviewed ? endLabel : "Decision", done: reviewed, c: endColor, i: status === "rejected" ? <MdCancel /> : <MdCheckCircle /> },
  ];
  return (
    <div className="flex items-center mt-1 mb-4">
      {steps.map((s, i) => (
        <div key={s.t} className="flex items-center flex-1 last:flex-none">
          <div className="flex flex-col items-center">
            <span className="w-9 h-9 rounded-full flex items-center justify-center text-lg" style={{ background: s.done ? s.c : "#fff", border: "2px solid " + INK, opacity: s.done ? 1 : 0.5 }}>{s.i}</span>
            <span className="text-[10px] font-extrabold mt-1" style={{ opacity: s.done ? 1 : 0.5 }}>{s.t}</span>
          </div>
          {i < steps.length - 1 && <span className="flex-1 h-1 mx-1 mb-4 rounded-full" style={{ background: steps[i + 1].done ? INK : "#d4d9d2" }} />}
        </div>
      ))}
    </div>
  );
}

const MyBookings = () => {
  const { token } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch(`${API}/api/room-requests/my`, { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Failed");
        setRequests(Array.isArray(data) ? data : []);
      } catch (err) {
        setError("Could not load your bookings.");
      }
      setLoading(false);
    };
    load();
  }, []);

  const count = (s) => requests.filter((r) => r.status === s).length;
  const shown = filter === "all" ? requests : requests.filter((r) => r.status === filter);
  const stats = [
    { key: "all", label: "Total", value: requests.length, bg: "#ffffff" },
    { key: "pending", label: "Pending", value: count("pending"), bg: "#FFC93C" },
    { key: "approved", label: "Approved", value: count("approved"), bg: "#7DF9C1" },
    { key: "rejected", label: "Rejected", value: count("rejected"), bg: "#FF9A7A" },
  ];

  return (
    <Layout title="My Bookings">
      <KitCSS />
      <div className="space-y-6">
        <PageHead hand="track every request" title="My bookings" sub="Every room request you have sent to the warden." />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {stats.map((s, i) => (
            <button key={s.key} onClick={() => setFilter(s.key)} style={{ ...stk(filter === s.key ? 2 : 4), background: s.bg, animationDelay: i * 60 + "ms", transform: filter === s.key ? "translate(2px,2px)" : "none" }} className="sk-in sk-lift text-left rounded-2xl p-4">
              <p className="text-xs font-bold opacity-60">{s.label}</p>
              <p className="text-4xl font-extrabold" style={H}>{s.value}</p>
            </button>
          ))}
        </div>

        {error && <ErrorBox>{error}</ErrorBox>}
        {loading ? <Loading text="Loading bookings..." /> : shown.length === 0 ? (
          <Empty icon={<MdMeetingRoom />} title={requests.length === 0 ? "No requests yet" : "Nothing in this filter"} text={requests.length === 0 ? "Pick a room and send your first request." : "Try another filter above."}>
            {requests.length === 0 && <Link to="/student/rooms" className="inline-flex items-center gap-2 bg-[#FFC93C] font-extrabold px-6 py-3 rounded-full" style={stk(3)}>Browse rooms <MdArrowForward /></Link>}
          </Empty>
        ) : (
          <div className="grid lg:grid-cols-2 gap-5">
            {shown.map((r, i) => {
              const cfg = STATUS[r.status] || STATUS.pending;
              return (
                <div key={r._id} style={{ ...stk(5), animationDelay: i * 70 + "ms" }} className="sk-in sk-lift bg-white rounded-3xl overflow-hidden">
                  <div className="p-4 flex items-center justify-between gap-3" style={{ background: cfg.bg, borderBottom: "3px solid " + INK }}>
                    <div className="flex items-center gap-3">
                      <span className="w-11 h-11 rounded-2xl bg-[#0F1F1C] text-[#7DF9C1] flex items-center justify-center text-xl"><MdMeetingRoom /></span>
                      <div>
                        <p className="text-2xl font-extrabold leading-none" style={H}>Room {(r.room && r.room.roomNumber) || "-"}</p>
                        <p className="text-xs font-bold opacity-70 mt-1">Sent {new Date(r.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</p>
                      </div>
                    </div>
                    <span className="flex items-center gap-1 text-xs font-extrabold px-3 py-1.5 rounded-full bg-white" style={{ border: "2px solid " + INK }}>{cfg.icon} {cfg.label}</span>
                  </div>
                  <div className="p-5">
                    <Timeline status={r.status} />
                    <div className="grid grid-cols-3 gap-3 bg-[#F5F7F2] rounded-2xl p-3 text-sm mb-3" style={{ border: "2px solid " + INK }}>
                      <div><p className="text-xs font-bold text-[#0F1F1C]/50">Floor</p><p className="font-extrabold">{r.room && r.room.floor != null ? r.room.floor : "-"}</p></div>
                      <div><p className="text-xs font-bold text-[#0F1F1C]/50">Type</p><p className="font-extrabold capitalize">{(r.room && r.room.type) || "-"}</p></div>
                      <div><p className="text-xs font-bold text-[#0F1F1C]/50">Rent</p><p className="font-extrabold flex items-center"><MdCurrencyRupee className="text-xs" />{Number((r.room && r.room.rent) || 0).toLocaleString("en-IN")}</p></div>
                    </div>
                    {r.reason && <p className="text-sm text-[#0F1F1C]/70 mb-1"><b className="text-[#0F1F1C]">Reason:</b> {r.reason}</p>}
                    {r.message && <p className="text-sm text-[#0F1F1C]/70 mb-1"><b className="text-[#0F1F1C]">Your message:</b> {r.message}</p>}
                    {r.wardenNote && (
                      <div className="text-xs px-3 py-2 rounded-xl flex items-start gap-2 mt-2" style={{ border: "2px dashed " + INK, background: r.status === "approved" ? "#E2FCF0" : "#FFE9E0" }}>
                        <MdInfo className="mt-0.5 flex-shrink-0" /><span><b>Warden note:</b> {r.wardenNote}</span>
                      </div>
                    )}
                    {r.status === "approved" && <Link to="/student/my-room" className="inline-flex items-center gap-1 text-sm font-extrabold mt-3 underline">View my room <MdArrowForward /></Link>}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default MyBookings;
