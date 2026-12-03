import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { useApi } from "../../components/ui/Premium";
import { QueuePage } from "../../components/ui/Desk";
import { inr, fmtD, ago, Num } from "../../components/ui/Hz";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";
const RT = { single: "Single", double: "Double", triple: "Triple", four: "4 sharing" };
const nm = (s) => (s && s.name) || "Student";
const mk = (label, tone, ask, done, run) => ({ label, tone, ask, done, run });

/* ---------- Booking requests ---------- */
const ST_B = [["pending", "Waiting", "#F5B400"], ["approved", "Approved", "#1FCB8D"], ["rejected", "Declined", "#FF6B3D"]];
const viewId = async (x, { say }) => {
  try {
    const res = await fetch(API + "/api/room-requests/" + x._id + "/kyc-image", { headers: { Authorization: "Bearer " + localStorage.getItem("token") } });
    const ct = res.headers.get("content-type") || "";
    if (!res.ok || ct.indexOf("json") >= 0) return say("No ID proof was uploaded");
    window.open(URL.createObjectURL(await res.blob()), "_blank");
  } catch (e) { say("Could not open the ID proof"); }
};
const mapB = (x) => {
  const s = x.student || {}, r = x.room || {};
  return {
    id: x._id, status: x.status, title: nm(s), em: "\u{1F393}",
    sub: r.roomNumber ? "Room " + r.roomNumber + " | " + (RT[r.type] || r.type) + " | " + inr(r.rent) : "Room removed",
    body: x.reason, lines: [[s.college, s.course].filter(Boolean).join(" | "), s.phone && "Phone " + s.phone, s.parentPhone && "Parent " + s.parentPhone],
    note: x.wardenNote, noteLabel: "Your note", when: ago(x.createdAt),
  };
};
const actB = (x) => {
  const id = { label: "View ID", tone: "", onClick: viewId };
  if (x.status !== "pending") return [id];
  return [id,
    mk("Approve", "ok", true, "Request approved", (api, n, r) => api("/api/room-requests/" + r._id, "PUT", { status: "approved", wardenNote: n })),
    mk("Decline", "no", true, "Request declined", (api, n, r) => api("/api/room-requests/" + r._id, "PUT", { status: "rejected", wardenNote: n })),
  ];
};
export function WardenBookings() {
  return <QueuePage kicker="Warden" em={"\u{1F4E5}"} title="Booking requests" sub="Check the student, look at the ID proof, then approve or decline." path="/api/room-requests" statuses={ST_B} classic="/warden/booking-requests-classic" map={mapB} actions={actB} emptyEm={"\u{1F389}"} emptyText="No requests here" />;
}

/* ---------- Visitors ---------- */
const ST_V = [["pending", "Waiting", "#F5B400"], ["approved", "Approved", "#1FCB8D"], ["rejected", "Declined", "#FF6B3D"]];
const mapV = (x) => {
  const s = x.student || {};
  return {
    id: x._id, status: x.status, title: x.visitorName, em: "\u{1F6AA}", sub: (x.relation || "Visitor") + " of " + nm(s),
    lines: [fmtD(x.visitDate) + (x.visitTime ? " at " + x.visitTime : ""), "Room " + (x.roomNumber || s.roomNumber || "-"), x.visitorPhone && "Phone " + x.visitorPhone],
    body: x.purpose, note: x.wardenNote, noteLabel: "Your note", when: ago(x.createdAt),
  };
};
const actV = (x) => x.status !== "pending" ? [] : [
  mk("Approve", "ok", true, "Visit approved", (api, n, r) => api("/api/visitors/" + r._id, "PUT", { status: "approved", wardenNote: n })),
  mk("Decline", "no", true, "Visit declined", (api, n, r) => api("/api/visitors/" + r._id, "PUT", { status: "rejected", wardenNote: n })),
];
export function WardenVisitors() {
  return <QueuePage kicker="Warden" em={"\u{1F6AA}"} title="Visitors" sub="Who is coming to meet your students and when." path="/api/visitors" statuses={ST_V} classic="/warden/visitors-classic" map={mapV} actions={actV} emptyText="No visitor requests" />;
}

/* ---------- Complaints (board) ---------- */
const ST_C = [["pending", "New", "#F5B400"], ["in-progress", "In progress", "#3B9BFF"], ["resolved", "Solved", "#1FCB8D"]];
const setC = (label, tone, status, done) => mk(label, tone, true, done, (api, n, r) => api("/api/complaints/" + r._id, "PUT", { status, wardenNote: n }));
const mapC = (x) => {
  const s = x.student || {};
  return {
    id: x._id, status: x.status, title: x.title, em: "\u{1F4EE}", sub: (x.category || "Complaint") + " | Room " + (x.roomNumber || s.roomNumber || "-"),
    body: x.description, lines: [nm(s)], note: x.wardenNote, noteLabel: "Your note", when: ago(x.createdAt),
  };
};
const actC = (x) => x.status === "pending" ? [setC("Start work", "", "in-progress", "Marked in progress"), setC("Solve", "ok", "resolved", "Marked as solved")]
  : x.status === "in-progress" ? [setC("Solve", "ok", "resolved", "Marked as solved")] : [setC("Reopen", "", "pending", "Reopened")];
export function WardenComplaints() {
  return <QueuePage kicker="Warden" em={"\u{1F4EE}"} title="Complaints" sub="Move each complaint from new to solved." path="/api/complaints" board statuses={ST_C} classic="/warden/complaints-classic" map={mapC} actions={actC} emptyEm={"\u{1F389}"} />;
}

/* ---------- Leave and gate ---------- */
const ST_L = [["pending", "Waiting", "#F5B400"], ["approved", "Approved", "#1FCB8D"], ["out", "Out now", "#3B9BFF"], ["completed", "Returned", "#8A9A92"], ["rejected", "Declined", "#FF6B3D"]];
const pathL = (st) => "/api/leave?status=" + (st || "pending") + "&page=1&limit=40";
const mapL = (x) => {
  const s = x.student || {};
  return {
    id: x._id, status: x.status, title: s.name || x.studentName || "Student", em: "\u{1F558}", sub: "Room " + (x.roomNumber || s.roomNumber || "-"),
    lines: [fmtD(x.fromDate) + " to " + fmtD(x.toDate), x.destination && "Going to " + x.destination, x.contactPhone && "Phone " + x.contactPhone, x.passCode && "Gate pass " + x.passCode],
    body: x.reason, note: x.wardenNote, noteLabel: "Your note", when: ago(x.createdAt),
  };
};
const actL = (x) => x.status === "pending" ? [
  mk("Approve", "ok", true, "Approved, gate pass created", (api, n, r) => api("/api/leave/" + r._id + "/decide", "PUT", { action: "approve", wardenNote: n })),
  mk("Decline", "no", true, "Declined", (api, n, r) => api("/api/leave/" + r._id + "/decide", "PUT", { action: "reject", wardenNote: n })),
] : x.status === "approved" ? [{ label: "Mark exit", tone: "ok", confirm: "Mark this student as gone out?", done: "Marked out", run: (api, n, r) => api("/api/leave/" + r._id + "/exit", "POST") }]
  : x.status === "out" ? [{ label: "Mark return", tone: "ok", confirm: "Mark this student as back?", done: "Marked returned", run: (api, n, r) => api("/api/leave/" + r._id + "/return", "POST") }] : [];
export function WardenLeave() {
  return <QueuePage kicker="Warden" em={"\u{1F558}"} title="Leave and gate" sub="Approve leave, then mark who went out and who came back. Rules and fines are in the classic view." path={pathL} serverStatus statuses={ST_L} classic="/warden/leave-classic" map={mapL} actions={actL} emptyText="No leave requests here" />;
}

/* ---------- Mess ---------- */
const ST_M = [["open", "Needs action", "#F5B400"], ["active", "Active", "#1FCB8D"], ["all", "All", "#8A9A92"]];
const COL_M = { pending: "#F5B400", leave_pending: "#FF6B3D", active: "#1FCB8D", left: "#8A9A92", rejected: "#FF6B3D" };
const LAB_M = { pending: "Wants to join", leave_pending: "Wants to leave", active: "Active", left: "Left", rejected: "Declined" };
const pathM = (st) => "/api/mess/requests?status=" + (st || "open") + "&page=1&limit=40";
const mapM = (x) => {
  const s = x.student || {};
  return {
    id: x._id, status: x.status, title: nm(s), em: "\u{1F37D}\uFE0F", sub: "Room " + (s.roomNumber || "-"),
    lines: [(x.meals || []).length ? (x.meals || []).join(", ") : "", x.fee ? inr(x.fee) + " per month" : "", x.startDate && "Since " + fmtD(x.startDate)],
    body: x.note, note: x.wardenNote, noteLabel: "Your note", when: ago(x.createdAt),
  };
};
const actM = (x) => x.status === "pending" ? [
  mk("Approve", "ok", true, "Done", (api, n, r) => api("/api/mess/requests/" + r._id, "PUT", { action: "approve", wardenNote: n })),
  mk("Decline", "no", true, "Done", (api, n, r) => api("/api/mess/requests/" + r._id, "PUT", { action: "reject", wardenNote: n })),
] : x.status === "leave_pending" ? [
  mk("Allow leaving", "ok", true, "Done", (api, n, r) => api("/api/mess/requests/" + r._id, "PUT", { action: "approve", wardenNote: n })),
  mk("Keep in mess", "", true, "Done", (api, n, r) => api("/api/mess/requests/" + r._id, "PUT", { action: "reject", wardenNote: n })),
] : [];
function MessSummary() {
  const { token } = useAuth();
  const api = useApi(token);
  const [s, setS] = useState(null);
  useEffect(() => { api("/api/mess/report").then((r) => r.ok && r.data && setS(r.data.summary)); }, [api]);
  if (!s) return null;
  const tiles = [["Active members", s.active, "#1FCB8D"], ["Waiting", s.pending, "#F5B400"], ["Leaving", s.leaving, "#FF6B3D"], ["Coverage", s.coverage, "#3B9BFF", (v) => Math.round(v) + "%"], ["Mess collected", s.collected, "#8B6CFF", (v) => inr(Math.round(v))]];
  return (
    <div className="hz-kpis hz-k5">
      {tiles.map((t, i) => (
        <div className="hz-card hz-kpi" key={t[0]} style={{ "--i": i, borderTop: "3px solid " + t[2] }}>
          <div className="hz-kl">{t[0]}</div>
          <div className="hz-kv"><Num v={t[1]} f={t[3]} /></div>
        </div>
      ))}
    </div>
  );
}
export function WardenMess() {
  return <QueuePage kicker="Warden" em={"\u{1F37D}\uFE0F"} title="Mess" sub="Join and leave requests, and who eats with you. The menu editor is in the classic view." path={pathM} serverStatus statuses={ST_M} colors={COL_M} labels={LAB_M} classic="/warden/mess-classic" map={mapM} actions={actM} headerExtra={<MessSummary />} emptyText="No mess requests" />;
}

/* ---------- Notice board ---------- */
const ST_N = [["info", "Info", "#3B9BFF"], ["important", "Important", "#F5B400"], ["urgent", "Urgent", "#FF6B3D"]];
const mapN = (x) => ({
  id: x._id, status: x.priority || "info", title: x.title, em: x.priority === "urgent" ? "\u{1F6A8}" : x.priority === "important" ? "\u2757" : "\u{1F4CC}",
  sub: "Posted by " + ((x.postedBy && x.postedBy.name) || x.posterName || "Warden"), body: x.message, when: ago(x.createdAt),
});
const actN = () => [{ label: "Delete", tone: "no", confirm: "Delete this notice for everyone?", done: "Notice deleted", run: (api, n, r) => api("/api/notices/" + r._id, "DELETE") }];
const createN = {
  label: "Post notice", title: "New notice", done: "Notice posted",
  fields: [
    { key: "title", label: "Title", type: "text", required: true },
    { key: "message", label: "Message", type: "textarea", required: true },
    { key: "priority", label: "Priority", type: "select", options: [["info", "Info"], ["important", "Important"], ["urgent", "Urgent"]], def: "info" },
  ],
  submit: (api, v) => api("/api/notices", "POST", v),
};
export function WardenNotices() {
  return <QueuePage kicker="Warden" em={"\u{1F4CC}"} title="Notice board" sub="Post a notice and every student sees it." path="/api/notices" statuses={ST_N} defaultStatus="all" classic="/warden/notice-board-classic" map={mapN} actions={actN} create={createN} emptyText="No notices yet" />;
}
