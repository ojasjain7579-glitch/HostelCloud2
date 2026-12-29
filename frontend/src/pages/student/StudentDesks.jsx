import { QueuePage } from "../../components/ui/Desk";
import { inr, fmtD, ago } from "../../components/ui/Hz";

const RT = { single: "Single", double: "Double", triple: "Triple", four: "4 sharing" };
const roomSub = (r) => (r && r.roomNumber ? (RT[r.type] || r.type) + " | floor " + r.floor + " | " + inr(r.rent) : "Room removed");

/* ---------- My bookings ---------- */
const ST_B = [["pending", "Waiting", "#F5B400"], ["approved", "Approved", "#1FCB8D"], ["rejected", "Declined", "#FF6B3D"]];
const mapB = (x) => ({
  id: x._id, status: x.status, title: "Room " + ((x.room && x.room.roomNumber) || "-"), em: "\u{1F6CF}\uFE0F", sub: roomSub(x.room),
  body: x.reason, note: x.wardenNote, noteLabel: "Warden", when: "Requested " + ago(x.createdAt),
});
export function StudentBookings() {
  return <QueuePage kicker="Student" em={"\u{1F4D1}"} title="My bookings" sub="Every room you asked for and what the warden said." path="/api/room-requests/my" statuses={ST_B} defaultStatus="all" map={mapB} emptyText="You have not requested a room yet" />;
}

/* ---------- Room offers ---------- */
const ST_O = [["pending", "Waiting for you", "#F5B400"], ["accepted", "Accepted", "#1FCB8D"], ["declined", "Declined", "#FF6B3D"]];
const mapO = (x) => ({
  id: x._id, status: x.status, title: "Room " + ((x.room && x.room.roomNumber) || "-") + " is yours to take", em: "\u{1F48C}", sub: roomSub(x.room),
  lines: [(x.room && x.room.facilities && x.room.facilities.length) ? x.room.facilities.slice(0, 5).join(", ") : ""], note: x.wardenNote, noteLabel: "Warden", when: ago(x.createdAt),
});
const actO = (x) => x.status !== "pending" ? [] : [
  { label: "Accept", tone: "ok", confirm: "Accept this room? It will be allotted to you.", done: "Room accepted", run: (api, n, r) => api("/api/room-invites/" + r._id, "PUT", { status: "accepted" }) },
  { label: "Decline", tone: "no", confirm: "Decline this offer?", done: "Offer declined", run: (api, n, r) => api("/api/room-invites/" + r._id, "PUT", { status: "declined" }) },
];
export function StudentOffers() {
  return <QueuePage kicker="Student" em={"\u{1F48C}"} title="Room offers" sub="Your warden picked these rooms for you." path="/api/room-invites/my" statuses={ST_O} defaultStatus="pending" map={mapO} actions={actO} emptyEm={"\u{1F4ED}"} emptyText="No offers right now" />;
}

/* ---------- Complaints ---------- */
const ST_C = [["pending", "Raised", "#F5B400"], ["in-progress", "In progress", "#3B9BFF"], ["resolved", "Solved", "#1FCB8D"]];
const CATS = ["Electrical", "Plumbing", "Cleaning", "Furniture", "WiFi", "Room", "Mess", "Maintenance", "Other"];
const mapC = (x) => ({ id: x._id, status: x.status, title: x.title, em: "\u{1F4EE}", sub: x.category + (x.roomNumber ? " | Room " + x.roomNumber : ""), body: x.description, note: x.wardenNote, noteLabel: "Warden", when: ago(x.createdAt) });
const createC = {
  label: "Raise a complaint", title: "New complaint", done: "Complaint raised",
  fields: [
    { key: "category", label: "Category", type: "select", options: CATS.map((c) => [c, c]), def: "Maintenance" },
    { key: "title", label: "What is wrong?", type: "text", required: true, placeholder: "e.g. Fan not working" },
    { key: "description", label: "Details", type: "textarea", required: true, placeholder: "Tell us what happened" },
  ],
  submit: (api, v) => api("/api/complaints", "POST", v),
};
export function StudentComplaints() {
  return <QueuePage kicker="Student" em={"\u{1F4EE}"} title="Complaints" sub="Raise it here and follow it until it is solved." path="/api/complaints/my" statuses={ST_C} defaultStatus="all" map={mapC} create={createC} emptyEm={"\u{1F389}"} emptyText="No complaints. All good." />;
}

/* ---------- Visitors ---------- */
const ST_V = [["pending", "Waiting", "#F5B400"], ["approved", "Approved", "#1FCB8D"], ["rejected", "Declined", "#FF6B3D"]];
const REL = ["Parent", "Sibling", "Relative", "Friend", "Guardian", "Other"];
const mapV = (x) => ({
  id: x._id, status: x.status, title: x.visitorName, em: "\u{1F44B}", sub: x.relation, body: x.purpose,
  lines: [fmtD(x.visitDate) + (x.visitTime ? " at " + x.visitTime : ""), x.visitorPhone && "Phone " + x.visitorPhone], note: x.wardenNote, noteLabel: "Warden", when: ago(x.createdAt),
});
const createV = {
  label: "Add a visitor", title: "Who is visiting?", done: "Visit request sent",
  fields: [
    { key: "visitorName", label: "Visitor name", type: "text", required: true },
    { key: "visitorPhone", label: "Visitor phone", type: "tel" },
    { key: "relation", label: "Relation", type: "select", options: REL.map((r) => [r, r]), def: "Parent" },
    { key: "visitDate", label: "Date", type: "date", required: true },
    { key: "visitTime", label: "Time", type: "time" },
    { key: "purpose", label: "Purpose", type: "textarea" },
  ],
  submit: (api, v) => api("/api/visitors", "POST", v),
};
export function StudentVisitors() {
  return <QueuePage kicker="Student" em={"\u{1F44B}"} title="My visitors" sub="Tell the warden before someone comes to meet you." path="/api/visitors/my" statuses={ST_V} defaultStatus="all" map={mapV} create={createV} emptyText="No visitors yet" />;
}

/* ---------- Notices ---------- */
const ST_N = [["info", "Info", "#3B9BFF"], ["important", "Important", "#F5B400"], ["urgent", "Urgent", "#FF6B3D"]];
const mapN = (x) => ({
  id: x._id, status: x.priority || "info", title: x.title, em: x.priority === "urgent" ? "\u{1F6A8}" : x.priority === "important" ? "\u2757" : "\u{1F4CC}",
  sub: "From " + ((x.postedBy && x.postedBy.name) || x.posterName || "your hostel"), body: x.message, when: ago(x.createdAt),
});
export function StudentNotices() {
  return <QueuePage kicker="Student" em={"\u{1F4CC}"} title="Notice board" sub="Everything your hostel wants you to know." path="/api/notices" statuses={ST_N} defaultStatus="all" map={mapN} emptyText="No notices right now" />;
}

/* ---------- Leave ---------- */
const ST_L = [["pending", "Waiting", "#F5B400"], ["approved", "Approved", "#1FCB8D"], ["out", "Out now", "#3B9BFF"], ["completed", "Returned", "#8A9A92"], ["rejected", "Declined", "#FF6B3D"], ["cancelled", "Cancelled", "#8A9A92"]];
const normL = (s) => {
  const t = String(s || "pending").toLowerCase();
  return /approv/.test(t) ? "approved" : /reject|declin/.test(t) ? "rejected" : /cancel/.test(t) ? "cancelled" : /^out|exit/.test(t) ? "out" : /complet|return/.test(t) ? "completed" : "pending";
};
const isLeave = (o) => o && typeof o === "object" && !Array.isArray(o) && (o.fromDate || o.toDate) && (o._id || o.id);
// The server may send a list, {items}, {leaves}, or leaves grouped by status. This finds every leave in any of them.
const collectLeaves = (d) => {
  const seen = {};
  const out = [];
  const walk = (v, depth) => {
    if (!v || depth > 4) return;
    if (Array.isArray(v)) { v.forEach((x) => walk(x, depth + 1)); return; }
    if (typeof v !== "object") return;
    if (isLeave(v)) { const k = String(v._id || v.id); if (!seen[k]) { seen[k] = 1; out.push(v); } return; }
    Object.keys(v).forEach((k) => walk(v[k], depth + 1));
  };
  walk(d, 0);
  if (!out.length && d && typeof d === "object" && Object.keys(d).length) console.warn("Leave response had no leave items. Keys:", Object.keys(d));
  return out.sort((a, b) => new Date(b.createdAt || b.fromDate) - new Date(a.createdAt || a.fromDate));
};
const mapL = (x) => {
  const st = normL(x.status);
  const pass = x.passCode || x.gatePass || "";
  const live = st === "approved" || st === "out";
  return {
    id: x._id || x.id, status: st, title: fmtD(x.fromDate) + " to " + fmtD(x.toDate), em: "\u{1F558}",
    sub: x.destination ? "Going to " + x.destination : "Leave request", body: x.reason,
    lines: [
      st === "approved" && x.approvedAt ? "Approved on " + fmtD(x.approvedAt) : "",
      st === "out" && x.exitAt ? "Left on " + fmtD(x.exitAt) : "",
      st === "completed" && x.returnAt ? "Returned on " + fmtD(x.returnAt) : "",
      x.lateDays ? "Late by " + x.lateDays + " day(s)" : "",
    ],
    tags: live && pass ? ["GATE PASS " + pass, "Show this code at the gate"] : [],
    note: x.wardenNote, noteLabel: "Warden", when: ago(x.createdAt || x.fromDate),
  };
};
const actL = (x) => (normL(x.status) === "pending" ? [{ label: "Cancel request", tone: "no", confirm: "Cancel this leave request?", done: "Request cancelled", run: (api, n, r) => api("/api/leave/" + r._id + "/cancel", "PUT") }] : []);
const createL = {
  label: "Ask for leave", title: "New leave request", done: "Leave request sent",
  fields: [
    { key: "fromDate", label: "From", type: "date", required: true },
    { key: "toDate", label: "Back on", type: "date", required: true },
    { key: "destination", label: "Going to", type: "text" },
    { key: "contactPhone", label: "Phone while away", type: "tel" },
    { key: "reason", label: "Reason", type: "textarea", required: true },
  ],
  submit: (api, v) => api("/api/leave", "POST", v),
};
export function StudentLeave() {
  return <QueuePage kicker="Student" em={"\u{1F558}"} title="Leave" sub="Ask for leave. When your warden approves it, your gate pass shows up here." path="/api/leave/my" unwrap={collectLeaves} refreshMs={15000} statuses={ST_L} defaultStatus="all" classic="/student/leave-classic" map={mapL} actions={actL} create={createL} emptyText="No leave requests yet" />;
}