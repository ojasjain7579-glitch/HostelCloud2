const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/authMiddleware");
const Hostel = require("../models/Hostel");
const Room = require("../models/Room");
const User = require("../models/User");
const Payment = require("../models/Payment");
const Complaint = require("../models/Complaint");
const RoomRequest = require("../models/RoomRequest");

// Warden (and a Hostel Admin's read-only view). Always limited to the logged in user's hostel.
router.use(protect, authorize("warden"));

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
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
const hostelId = (req, res) => {
  if (!req.user.hostel) { res.status(403).json({ message: "Your account is not linked to a hostel. Please contact the admin." }); return null; }
  return req.user.hostel;
};

router.get("/bedmap", async (req, res) => {
  try {
    const hid = hostelId(req, res);
    if (!hid) return;
    const rooms = await Room.find({ hostel: hid }).select("roomNumber floor type capacity occupied rent").limit(800).lean();
    rooms.sort((a, b) => (a.floor - b.floor) || String(a.roomNumber).localeCompare(String(b.roomNumber), undefined, { numeric: true }));
    const map = {};
    rooms.forEach((r) => {
      (map[r.floor] = map[r.floor] || []).push({ _id: r._id, roomNumber: r.roomNumber, type: r.type, capacity: r.capacity || 0, occupied: Math.min(r.occupied || 0, r.capacity || 0), rent: r.rent });
    });
    const floors = Object.keys(map).map(Number).sort((a, b) => a - b).map((f) => ({ floor: f, rooms: map[f] }));
    const beds = rooms.reduce((a, r) => a + (r.capacity || 0), 0);
    const occupied = rooms.reduce((a, r) => a + Math.min(r.occupied || 0, r.capacity || 0), 0);
    res.json({ floors, totals: { rooms: rooms.length, beds, occupied, free: Math.max(0, beds - occupied), occupancy: beds ? Math.round((occupied * 100) / beds) : 0 } });
  } catch (e) {
    console.error("warden bedmap failed:", e.message);
    res.status(500).json({ message: "Could not load the bed map" });
  }
});

router.get("/dashboard", async (req, res) => {
  try {
    const hid = hostelId(req, res);
    if (!hid) return;
    const h = await Hostel.findById(hid).select("name city locality type images verificationStatus features").lean();
    if (!h) return res.status(404).json({ message: "Hostel not found" });
    const since = monthsBack();
    const month1 = new Date(); month1.setDate(1); month1.setHours(0, 0, 0, 0);

    const [types, students, fresh, payStatus, monthly, pendingReq, recentReq, compStat, compRecent, recentStudents] = await Promise.all([
      Room.aggregate([{ $match: { hostel: hid } }, { $group: { _id: "$type", rooms: { $sum: 1 }, beds: { $sum: "$capacity" }, occupied: { $sum: "$occupied" } } }]),
      User.countDocuments({ role: "student", hostel: hid }),
      User.countDocuments({ role: "student", hostel: hid, createdAt: { $gte: month1 } }),
      Payment.aggregate([{ $match: { hostel: hid } }, { $group: { _id: "$status", total: { $sum: "$amount" }, n: { $sum: 1 } } }]),
      Payment.aggregate([{ $match: { hostel: hid, status: "paid", paidDate: { $gte: since } } }, { $group: { _id: { y: { $year: "$paidDate" }, m: { $month: "$paidDate" } }, total: { $sum: "$amount" } } }]),
      RoomRequest.countDocuments({ hostel: hid, status: "pending" }),
      RoomRequest.find({ hostel: hid, status: "pending" }).sort({ createdAt: -1 }).limit(6).populate("student", "name phone").populate("room", "roomNumber type rent").select("student room createdAt reason").lean(),
      Complaint.aggregate([{ $match: { hostel: hid } }, { $group: { _id: { $ifNull: ["$status", "unknown"] }, n: { $sum: 1 } } }]),
      Complaint.find({ hostel: hid }).sort({ createdAt: -1 }).limit(5).select("title subject category type status priority createdAt student user raisedBy").lean(),
      User.find({ role: "student", hostel: hid }).sort({ createdAt: -1 }).limit(8).select("name roomNumber college createdAt").lean(),
    ]);

    const g = (k) => payStatus.find((x) => x._id === k) || { total: 0, n: 0 };
    const collected = g("paid").total, pending = g("pending").total, overdue = g("overdue").total;
    const due = collected + pending + overdue;

    const beds = types.reduce((a, t) => a + t.beds, 0);
    const occupied = types.reduce((a, t) => a + t.occupied, 0);
    const total = compStat.reduce((a, s) => a + s.n, 0);
    const resolved = compStat.filter((s) => isDone(s._id)).reduce((a, s) => a + s.n, 0);

    const sid = (c) => c.student || c.user || c.raisedBy;
    const ids = compRecent.map(sid).filter(Boolean);
    const people = ids.length ? await User.find({ _id: { $in: ids } }).select("name").lean() : [];
    const by = {};
    people.forEach((u) => { by[String(u._id)] = u.name; });
    compRecent.forEach((c) => { c.studentName = by[String(sid(c))] || ""; delete c.student; delete c.user; delete c.raisedBy; });

    res.json({
      hostel: h,
      counts: { students, newStudents: fresh },
      rooms: { total: types.reduce((a, t) => a + t.rooms, 0), beds, occupied, free: Math.max(0, beds - occupied), occupancy: beds ? Math.round((occupied * 100) / beds) : 0 },
      rent: { collected, pending, overdue, pendingBills: g("pending").n, overdueBills: g("overdue").n, rate: due ? Math.round((collected * 100) / due) : 0, monthly: series(since, monthly) },
      requests: { pending: pendingReq, recent: recentReq },
      complaints: { total, open: total - resolved, resolved, rate: total ? Math.round((resolved * 100) / total) : 0, recent: compRecent },
      recent: { students: recentStudents },
    });
  } catch (e) {
    console.error("warden dashboard failed:", e.message);
    res.status(500).json({ message: "Could not load your dashboard" });
  }
});

// Rent tracker list for the logged in warden's hostel (also open to the Hostel Admin as read only)
router.get("/rent", async (req, res) => {
  try {
    const hid = hostelId(req, res);
    if (!hid) return;
    const status = ["paid", "pending", "overdue"].includes(req.query.status) ? req.query.status : "";
    const month = String(req.query.month || "").trim();
    const q = String(req.query.q || "").trim().slice(0, 60);
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(5, parseInt(req.query.limit, 10) || 15));
    const where = { hostel: hid };
    if (status) where.status = status;
    if (month) where.month = month;
    if (q) {
      const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      const ids = await User.find({ role: "student", hostel: hid, $or: [{ name: rx }, { roomNumber: rx }] }).select("_id").limit(200).lean();
      where.$or = [{ student: { $in: ids.map((x) => x._id) } }, { "studentInfo.name": rx }, { "studentInfo.roomNumber": rx }];
    }
    const [items, total, sum, months] = await Promise.all([
      Payment.find(where).sort({ dueDate: -1, createdAt: -1 }).skip((page - 1) * limit).limit(limit).populate("student", "name roomNumber phone email").lean(),
      Payment.countDocuments(where),
      Payment.aggregate([{ $match: { hostel: hid } }, { $group: { _id: "$status", total: { $sum: "$amount" }, n: { $sum: 1 } } }]),
      Payment.aggregate([{ $match: { hostel: hid } }, { $group: { _id: "$month", d: { $max: "$dueDate" } } }, { $sort: { d: -1 } }]),
    ]);
    const rows = items.map((p) => {
      const s = p.student || {};
      const info = p.studentInfo || {};
      return Object.assign({}, p, {
        student: undefined,
        studentName: info.name || s.name || "Student",
        roomNumber: info.roomNumber || s.roomNumber || "",
        studentPhone: info.phone || s.phone || "",
        studentEmail: info.email || s.email || "",
      });
    });
    const g = (k) => sum.find((x) => x._id === k) || { total: 0, n: 0 };
    const collected = g("paid").total, pending = g("pending").total, overdue = g("overdue").total;
    const billed = collected + pending + overdue;
    res.json({
      items: rows, total, page, limit,
      summary: { collected, pending, overdue, paidBills: g("paid").n, pendingBills: g("pending").n, overdueBills: g("overdue").n, rate: billed ? Math.round((collected * 100) / billed) : 0 },
      months: months.map((m) => m._id).filter(Boolean),
    });
  } catch (e) {
    console.error("warden rent failed:", e.message);
    res.status(500).json({ message: "Could not load rent bills" });
  }
});

// Student directory of the logged in warden's hostel (also open to the Hostel Admin as read only)
router.get("/students", async (req, res) => {
  try {
    const hid = hostelId(req, res);
    if (!hid) return;
    const q = String(req.query.q || "").trim().slice(0, 60);
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(6, parseInt(req.query.limit, 10) || 12));
    const where = { role: "student", hostel: hid };
    if (q) {
      const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      where.$or = [{ name: rx }, { roomNumber: rx }, { college: rx }, { phone: rx }];
    }
    const month1 = new Date(); month1.setDate(1); month1.setHours(0, 0, 0, 0);
    const base = { role: "student", hostel: hid };
    const [items, total, all, allotted, fresh] = await Promise.all([
      User.find(where).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).select("name email phone roomNumber college course createdAt").lean(),
      User.countDocuments(where),
      User.countDocuments(base),
      User.countDocuments(Object.assign({}, base, { roomNumber: { $nin: [null, ""] } })),
      User.countDocuments(Object.assign({}, base, { createdAt: { $gte: month1 } })),
    ]);
    const ids = items.map((x) => x._id);
    const dues = ids.length ? await Payment.aggregate([{ $match: { student: { $in: ids }, status: { $in: ["pending", "overdue"] } } }, { $group: { _id: "$student", total: { $sum: "$amount" } } }]) : [];
    const dm = {};
    dues.forEach((d) => { dm[String(d._id)] = d.total; });
    items.forEach((x) => { x.dueAmount = dm[String(x._id)] || 0; });
    res.json({ items, total, page, limit, summary: { total: all, allotted, unallotted: Math.max(0, all - allotted), newThisMonth: fresh } });
  } catch (e) {
    console.error("warden students failed:", e.message);
    res.status(500).json({ message: "Could not load students" });
  }
});

module.exports = router;
