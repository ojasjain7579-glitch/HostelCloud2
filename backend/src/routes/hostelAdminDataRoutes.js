const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/authMiddleware");
const Hostel = require("../models/Hostel");
const Payment = require("../models/Payment");
const Room = require("../models/Room");
const User = require("../models/User");
const Complaint = require("../models/Complaint");

router.use(protect, authorize("hosteladmin"));

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const esc = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const isDone = (k) => /resolv|closed|done|complete/i.test(String(k));
const monthsBack = () => { const s = new Date(); s.setDate(1); s.setHours(0, 0, 0, 0); s.setMonth(s.getMonth() - 5); return s; };
const series = (since, rows) => {
  const mm = {};
  rows.forEach((m) => { mm[m._id.y + "-" + m._id.m] = m.total; });
  const out = [];
  const d = new Date(since);
  for (let i = 0; i < 6; i++) {
    out.push({ label: MONTHS[d.getMonth()] + " " + String(d.getFullYear()).slice(2), total: mm[d.getFullYear() + "-" + (d.getMonth() + 1)] || 0 });
    d.setMonth(d.getMonth() + 1);
  }
  return out;
};
const pageArgs = (req) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 15));
  return { page, limit, skip: (page - 1) * limit };
};
const own = async (req, res) => {
  const h = req.user.hostel ? await Hostel.findOne({ _id: req.user.hostel, owner: req.user._id }) : null;
  if (!h) { res.status(403).json({ message: "No hostel is linked to your account yet" }); return null; }
  return h;
};

const paySummary = async (hid) => {
  const [st, paid] = await Promise.all([
    Payment.aggregate([{ $match: { hostel: hid } }, { $group: { _id: "$status", total: { $sum: "$amount" }, n: { $sum: 1 } } }]),
    Payment.aggregate([{ $match: { hostel: hid, status: "paid" } }, { $group: { _id: null, mess: { $sum: "$messFee" }, late: { $sum: "$lateFee" } } }]),
  ]);
  const g = (k) => st.find((x) => x._id === k) || { total: 0, n: 0 };
  const collected = g("paid").total, pending = g("pending").total, overdue = g("overdue").total;
  const mess = (paid[0] && paid[0].mess) || 0, late = (paid[0] && paid[0].late) || 0;
  const due = collected + pending + overdue;
  return { collected, pending, overdue, mess, late, room: Math.max(0, collected - mess - late), rate: due ? Math.round((collected * 100) / due) : 0, paidBills: g("paid").n, pendingBills: g("pending").n, overdueBills: g("overdue").n };
};
const paidMonthly = async (hid, since) => series(since, await Payment.aggregate([
  { $match: { hostel: hid, status: "paid", paidDate: { $gte: since } } },
  { $group: { _id: { y: { $year: "$paidDate" }, m: { $month: "$paidDate" } }, total: { $sum: "$amount" } } },
]));
const complaintStats = async (hid, since) => {
  const [st, monthly] = await Promise.all([
    Complaint.aggregate([{ $match: { hostel: hid } }, { $group: { _id: { $ifNull: ["$status", "unknown"] }, n: { $sum: 1 } } }]),
    Complaint.aggregate([{ $match: { hostel: hid, createdAt: { $gte: since } } }, { $group: { _id: { y: { $year: "$createdAt" }, m: { $month: "$createdAt" } }, total: { $sum: 1 } } }]),
  ]);
  const total = st.reduce((a, s) => a + s.n, 0);
  const resolved = st.filter((s) => isDone(s._id)).reduce((a, s) => a + s.n, 0);
  return { total, resolved, open: total - resolved, rate: total ? Math.round((resolved * 100) / total) : 0, statuses: st.map((s) => ({ status: String(s._id), n: s.n })), monthly: series(since, monthly) };
};

router.get("/dashboard", async (req, res) => {
  try {
    const h = await own(req, res);
    if (!h) return;
    const hid = h._id;
    const since = monthsBack();
    const month1 = new Date(); month1.setDate(1); month1.setHours(0, 0, 0, 0);
    const [rent, monthly, types, floors, states, students, wardens, fresh, comp, recentPaid, recentStudents, recentComplaints] = await Promise.all([
      paySummary(hid),
      paidMonthly(hid, since),
      Room.aggregate([{ $match: { hostel: hid } }, { $group: { _id: "$type", rooms: { $sum: 1 }, beds: { $sum: "$capacity" }, occupied: { $sum: "$occupied" }, rent: { $avg: "$rent" } } }]),
      Room.aggregate([{ $match: { hostel: hid } }, { $group: { _id: "$floor", beds: { $sum: "$capacity" }, occupied: { $sum: "$occupied" } } }, { $sort: { _id: 1 } }]),
      Room.aggregate([{ $match: { hostel: hid } }, { $group: { _id: { $cond: [{ $eq: ["$occupied", 0] }, "empty", { $cond: [{ $gte: ["$occupied", "$capacity"] }, "full", "partial"] }] }, n: { $sum: 1 } } }]),
      User.countDocuments({ role: "student", hostel: hid }),
      User.countDocuments({ role: "warden", hostel: hid }),
      User.countDocuments({ role: "student", hostel: hid, createdAt: { $gte: month1 } }),
      complaintStats(hid, since),
      Payment.find({ hostel: hid, status: "paid" }).sort({ paidDate: -1 }).limit(8).select("studentInfo amount paidDate month paymentMethod").lean(),
      User.find({ role: "student", hostel: hid }).sort({ createdAt: -1 }).limit(6).select("name roomNumber college createdAt").lean(),
      Complaint.find({ hostel: hid }).sort({ createdAt: -1 }).limit(5).select("title subject category type status createdAt").lean(),
    ]);
    const beds = types.reduce((a, t) => a + t.beds, 0);
    const occupied = types.reduce((a, t) => a + t.occupied, 0);
    const st = { empty: 0, partial: 0, full: 0 };
    states.forEach((s) => { st[s._id] = s.n; });
    res.json({
      hostel: { name: h.name, city: h.city, locality: h.locality, type: h.type, images: h.images || [], status: h.verificationStatus, features: h.features || [], contactPhone: h.contactPhone },
      counts: { students, wardens, newStudents: fresh },
      rent: { ...rent, monthly },
      rooms: { total: types.reduce((a, t) => a + t.rooms, 0), beds, occupied, free: Math.max(0, beds - occupied), occupancy: beds ? Math.round((occupied * 100) / beds) : 0, types: types.map((t) => ({ type: t._id, rooms: t.rooms, beds: t.beds, occupied: t.occupied, rent: Math.round(t.rent || 0) })), floors: floors.map((f) => ({ floor: f._id, beds: f.beds, occupied: f.occupied })), status: st },
      complaints: comp,
      recent: { payments: recentPaid, students: recentStudents, complaints: recentComplaints },
    });
  } catch (e) {
    console.error("hostel admin dashboard failed:", e.message);
    res.status(500).json({ message: "Could not load your dashboard" });
  }
});

router.get("/rent", async (req, res) => {
  try {
    const h = await own(req, res);
    if (!h) return;
    const hid = h._id;
    const { page, limit, skip } = pageArgs(req);
    const filter = { hostel: hid };
    if (["paid", "pending", "overdue"].includes(req.query.status)) filter.status = req.query.status;
    const q = String(req.query.q || "").trim();
    if (q) { const rx = new RegExp(esc(q), "i"); filter.$or = [{ "studentInfo.name": rx }, { "studentInfo.roomNumber": rx }, { "studentInfo.email": rx }]; }
    const [items, total, summary, monthly, methods] = await Promise.all([
      Payment.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).select("studentInfo month amount messFee lateFee status dueDate paidDate paymentMethod receiptNo").lean(),
      Payment.countDocuments(filter),
      paySummary(hid),
      paidMonthly(hid, monthsBack()),
      Payment.aggregate([{ $match: { hostel: hid, status: "paid" } }, { $group: { _id: { $ifNull: ["$paymentMethod", "other"] }, total: { $sum: "$amount" }, n: { $sum: 1 } } }]),
    ]);
    res.json({ items, total, page, limit, summary, monthly, methods: methods.map((m) => ({ method: m._id, total: m.total, n: m.n })) });
  } catch (e) {
    console.error("hostel admin rent failed:", e.message);
    res.status(500).json({ message: "Could not load rent" });
  }
});

router.get("/complaints", async (req, res) => {
  try {
    const h = await own(req, res);
    if (!h) return;
    const hid = h._id;
    const { page, limit, skip } = pageArgs(req);
    const filter = { hostel: hid };
    const stat = String(req.query.status || "");
    if (stat) filter.status = stat;
    const q = String(req.query.q || "").trim();
    if (q) { const rx = new RegExp(esc(q), "i"); filter.$or = [{ title: rx }, { subject: rx }, { description: rx }, { category: rx }]; }
    const [items, total, stats, cats] = await Promise.all([
      Complaint.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).select("title subject description category type status priority createdAt student user raisedBy").lean(),
      Complaint.countDocuments(filter),
      complaintStats(hid, monthsBack()),
      Complaint.aggregate([{ $match: { hostel: hid } }, { $group: { _id: { $ifNull: ["$category", { $ifNull: ["$type", "other"] }] }, n: { $sum: 1 } } }]),
    ]);
    const sid = (c) => c.student || c.user || c.raisedBy;
    const ids = items.map(sid).filter(Boolean);
    const people = ids.length ? await User.find({ _id: { $in: ids } }).select("name roomNumber").lean() : [];
    const by = {};
    people.forEach((u) => { by[String(u._id)] = u; });
    items.forEach((c) => { const u = by[String(sid(c))]; c.studentName = u ? u.name : ""; c.studentRoom = u ? u.roomNumber : ""; delete c.student; delete c.user; delete c.raisedBy; });
    res.json({ items, total, page, limit, summary: { total: stats.total, resolved: stats.resolved, open: stats.open, rate: stats.rate }, statuses: stats.statuses, monthly: stats.monthly, categories: cats.map((c) => ({ label: String(c._id), n: c.n })) });
  } catch (e) {
    console.error("hostel admin complaints failed:", e.message);
    res.status(500).json({ message: "Could not load complaints" });
  }
});

router.get("/students", async (req, res) => {
  try {
    const h = await own(req, res);
    if (!h) return;
    const hid = h._id;
    const { page, limit, skip } = pageArgs(req);
    const filter = { role: "student", hostel: hid };
    const q = String(req.query.q || "").trim();
    if (q) { const rx = new RegExp(esc(q), "i"); filter.$or = [{ name: rx }, { email: rx }, { roomNumber: rx }, { college: rx }, { phone: rx }]; }
    const since = monthsBack();
    const month1 = new Date(); month1.setDate(1); month1.setHours(0, 0, 0, 0);
    const [items, total, all, allotted, fresh, colleges, joined] = await Promise.all([
      User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).select("name email phone roomNumber college course createdAt isVerified").lean(),
      User.countDocuments(filter),
      User.countDocuments({ role: "student", hostel: hid }),
      User.countDocuments({ role: "student", hostel: hid, roomNumber: { $nin: [null, ""] } }),
      User.countDocuments({ role: "student", hostel: hid, createdAt: { $gte: month1 } }),
      User.aggregate([{ $match: { role: "student", hostel: hid, college: { $nin: [null, ""] } } }, { $group: { _id: "$college", n: { $sum: 1 } } }, { $sort: { n: -1 } }, { $limit: 6 }]),
      User.aggregate([{ $match: { role: "student", hostel: hid, createdAt: { $gte: since } } }, { $group: { _id: { y: { $year: "$createdAt" }, m: { $month: "$createdAt" } }, total: { $sum: 1 } } }]),
    ]);
    const ids = items.map((i) => i._id);
    const dues = ids.length ? await Payment.aggregate([{ $match: { hostel: hid, student: { $in: ids }, status: { $in: ["pending", "overdue"] } } }, { $group: { _id: "$student", amount: { $sum: "$amount" }, n: { $sum: 1 } } }]) : [];
    const dm = {};
    dues.forEach((d) => { dm[String(d._id)] = d; });
    items.forEach((s) => { const d = dm[String(s._id)]; s.dueAmount = d ? d.amount : 0; s.dueBills = d ? d.n : 0; });
    res.json({ items, total, page, limit, summary: { total: all, allotted, unallotted: Math.max(0, all - allotted), newThisMonth: fresh }, colleges: colleges.map((c) => ({ label: c._id, n: c.n })), monthly: series(since, joined) });
  } catch (e) {
    console.error("hostel admin students failed:", e.message);
    res.status(500).json({ message: "Could not load students" });
  }
});

module.exports = router;
