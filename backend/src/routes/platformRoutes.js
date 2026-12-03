const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/authMiddleware");
const Hostel = require("../models/Hostel");
const Payment = require("../models/Payment");
const Room = require("../models/Room");
const User = require("../models/User");
const HostelRequest = require("../models/HostelRequest");

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// SUPER ADMIN: one overview of every hostel (rent, dues, occupancy, people) + last 6 months of collection
router.get("/overview", protect, authorize("admin"), async (req, res) => {
  try {
    const since = new Date();
    since.setDate(1);
    since.setHours(0, 0, 0, 0);
    since.setMonth(since.getMonth() - 5);

    const [hostels, pay, rooms, people, monthly, pendingApps] = await Promise.all([
      Hostel.find().select("name city type verificationStatus isActive createdAt").sort({ createdAt: 1 }).lean(),
      Payment.aggregate([{ $group: { _id: { hostel: "$hostel", status: "$status" }, total: { $sum: "$amount" } } }]),
      Room.aggregate([{ $group: { _id: "$hostel", rooms: { $sum: 1 }, beds: { $sum: "$capacity" }, occupied: { $sum: "$occupied" } } }]),
      User.aggregate([{ $match: { role: { $in: ["student", "warden"] } } }, { $group: { _id: { hostel: "$hostel", role: "$role" }, n: { $sum: 1 } } }]),
      Payment.aggregate([
        { $match: { status: "paid", paidDate: { $gte: since } } },
        { $group: { _id: { y: { $year: "$paidDate" }, m: { $month: "$paidDate" } }, total: { $sum: "$amount" } } },
      ]),
      HostelRequest.countDocuments({ status: "pending" }),
    ]);

    const by = {};
    const get = (id) => (by[String(id)] = by[String(id)] || { collected: 0, pending: 0, overdue: 0, rooms: 0, beds: 0, occupied: 0, students: 0, wardens: 0 });
    pay.forEach((p) => {
      const o = get(p._id.hostel);
      if (p._id.status === "paid") o.collected += p.total;
      else if (p._id.status === "overdue") o.overdue += p.total;
      else o.pending += p.total;
    });
    rooms.forEach((r) => { const o = get(r._id); o.rooms = r.rooms; o.beds = r.beds; o.occupied = r.occupied; });
    people.forEach((p) => { const o = get(p._id.hostel); if (p._id.role === "student") o.students = p.n; else o.wardens = p.n; });

    const list = hostels.map((h) => {
      const o = get(h._id);
      return { _id: h._id, name: h.name, city: h.city, type: h.type, status: h.verificationStatus, isActive: h.isActive, ...o, occupancy: o.beds ? Math.round((o.occupied * 100) / o.beds) : 0 };
    });

    const totals = list.reduce((t, h) => ({
      collected: t.collected + h.collected, pending: t.pending + h.pending, overdue: t.overdue + h.overdue,
      students: t.students + h.students, wardens: t.wardens + h.wardens, beds: t.beds + h.beds, occupied: t.occupied + h.occupied,
    }), { collected: 0, pending: 0, overdue: 0, students: 0, wardens: 0, beds: 0, occupied: 0 });
    totals.hostels = list.length;
    totals.live = list.filter((h) => h.status === "approved" && h.isActive).length;
    totals.suspended = list.filter((h) => h.status === "suspended" || !h.isActive).length;
    totals.pendingApplications = pendingApps;
    totals.occupancy = totals.beds ? Math.round((totals.occupied * 100) / totals.beds) : 0;

    const mm = {};
    monthly.forEach((m) => { mm[m._id.y + "-" + m._id.m] = m.total; });
    const series = [];
    const d = new Date(since);
    for (let i = 0; i < 6; i++) {
      series.push({ label: MONTHS[d.getMonth()] + " " + String(d.getFullYear()).slice(2), total: mm[d.getFullYear() + "-" + (d.getMonth() + 1)] || 0 });
      d.setMonth(d.getMonth() + 1);
    }

    res.json({ totals, hostels: list, monthly: series });
  } catch (e) {
    console.error("platform overview failed:", e.message);
    res.status(500).json({ message: "Could not load the overview" });
  }
});

const monthsBack = () => { const s = new Date(); s.setDate(1); s.setHours(0, 0, 0, 0); s.setMonth(s.getMonth() - 5); return s; };
const monthSeries = (since, rows) => {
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

// SUPER ADMIN: payments per hostel (money only, no student names)
router.get("/payments", protect, authorize("admin"), async (req, res) => {
  try {
    const since = monthsBack();
    const [hostels, status, paid, monthly, methods] = await Promise.all([
      Hostel.find().select("name city").sort({ createdAt: 1 }).lean(),
      Payment.aggregate([{ $group: { _id: { hostel: "$hostel", status: "$status" }, total: { $sum: "$amount" }, n: { $sum: 1 } } }]),
      Payment.aggregate([{ $match: { status: "paid" } }, { $group: { _id: "$hostel", total: { $sum: "$amount" }, mess: { $sum: "$messFee" }, late: { $sum: "$lateFee" } } }]),
      Payment.aggregate([{ $match: { status: "paid", paidDate: { $gte: since } } }, { $group: { _id: { y: { $year: "$paidDate" }, m: { $month: "$paidDate" } }, total: { $sum: "$amount" } } }]),
      Payment.aggregate([{ $match: { status: "paid" } }, { $group: { _id: { $ifNull: ["$paymentMethod", "other"] }, total: { $sum: "$amount" }, n: { $sum: 1 } } }]),
    ]);
    const by = {};
    const get = (id) => (by[String(id)] = by[String(id)] || { collected: 0, room: 0, mess: 0, late: 0, pending: 0, overdue: 0, bills: 0, paidBills: 0 });
    status.forEach((s) => {
      const o = get(s._id.hostel);
      o.bills += s.n;
      if (s._id.status === "paid") o.paidBills = s.n;
      else if (s._id.status === "overdue") o.overdue = s.total;
      else o.pending = s.total;
    });
    paid.forEach((p) => { const o = get(p._id); o.collected = p.total; o.mess = p.mess; o.late = p.late; o.room = Math.max(0, p.total - p.mess - p.late); });
    const list = hostels.map((h) => {
      const o = get(h._id);
      const due = o.collected + o.pending + o.overdue;
      return { _id: h._id, name: h.name, city: h.city, ...o, rate: due ? Math.round((o.collected * 100) / due) : 0 };
    });
    const totals = list.reduce((t, h) => ({ collected: t.collected + h.collected, room: t.room + h.room, mess: t.mess + h.mess, late: t.late + h.late, pending: t.pending + h.pending, overdue: t.overdue + h.overdue }), { collected: 0, room: 0, mess: 0, late: 0, pending: 0, overdue: 0 });
    const due = totals.collected + totals.pending + totals.overdue;
    totals.rate = due ? Math.round((totals.collected * 100) / due) : 0;
    res.json({ totals, hostels: list, monthly: monthSeries(since, monthly), methods: methods.map((m) => ({ method: m._id, total: m.total, n: m.n })) });
  } catch (e) {
    console.error("platform payments failed:", e.message);
    res.status(500).json({ message: "Could not load payments" });
  }
});

// SUPER ADMIN: rooms per hostel (types, status, floors)
router.get("/rooms", protect, authorize("admin"), async (req, res) => {
  try {
    const [hostels, types, states, floors] = await Promise.all([
      Hostel.find().select("name city").sort({ createdAt: 1 }).lean(),
      Room.aggregate([{ $group: { _id: { hostel: "$hostel", type: "$type" }, rooms: { $sum: 1 }, beds: { $sum: "$capacity" }, occupied: { $sum: "$occupied" }, rent: { $avg: "$rent" } } }]),
      Room.aggregate([{ $group: { _id: { hostel: "$hostel", s: { $cond: [{ $eq: ["$occupied", 0] }, "empty", { $cond: [{ $gte: ["$occupied", "$capacity"] }, "full", "partial"] }] } }, n: { $sum: 1 } } }]),
      Room.aggregate([{ $group: { _id: { hostel: "$hostel", floor: "$floor" }, beds: { $sum: "$capacity" }, occupied: { $sum: "$occupied" } } }]),
    ]);
    const by = {};
    const get = (id) => (by[String(id)] = by[String(id)] || { types: {}, status: { empty: 0, partial: 0, full: 0 }, floors: [], rooms: 0, beds: 0, occupied: 0 });
    types.forEach((t) => { const o = get(t._id.hostel); o.types[t._id.type] = { rooms: t.rooms, beds: t.beds, occupied: t.occupied, rent: Math.round(t.rent || 0) }; o.rooms += t.rooms; o.beds += t.beds; o.occupied += t.occupied; });
    states.forEach((s) => { get(s._id.hostel).status[s._id.s] = s.n; });
    floors.forEach((f) => { get(f._id.hostel).floors.push({ floor: f._id.floor, beds: f.beds, occupied: f.occupied }); });
    const list = hostels.map((h) => { const o = get(h._id); o.floors.sort((a, b) => a.floor - b.floor); return { _id: h._id, name: h.name, city: h.city, ...o, occupancy: o.beds ? Math.round((o.occupied * 100) / o.beds) : 0 }; });
    res.json({ hostels: list });
  } catch (e) {
    console.error("platform rooms failed:", e.message);
    res.status(500).json({ message: "Could not load rooms" });
  }
});

// SUPER ADMIN: complaints per hostel (counts only, no student details)
router.get("/complaints", protect, authorize("admin"), async (req, res) => {
  try {
    const Complaint = require("../models/Complaint");
    const since = monthsBack();
    const [hostels, status, cat, monthly] = await Promise.all([
      Hostel.find().select("name city").sort({ createdAt: 1 }).lean(),
      Complaint.aggregate([{ $group: { _id: { hostel: "$hostel", status: { $ifNull: ["$status", "unknown"] } }, n: { $sum: 1 } } }]),
      Complaint.aggregate([{ $group: { _id: { $ifNull: ["$category", { $ifNull: ["$type", "other"] }] }, n: { $sum: 1 } } }]),
      Complaint.aggregate([{ $match: { createdAt: { $gte: since } } }, { $group: { _id: { y: { $year: "$createdAt" }, m: { $month: "$createdAt" } }, total: { $sum: 1 } } }]),
    ]);
    const isDone = (k) => /resolv|closed|done|complete/i.test(k);
    const all = {};
    const by = {};
    status.forEach((s) => {
      const k = String(s._id.status || "unknown");
      all[k] = (all[k] || 0) + s.n;
      const o = (by[String(s._id.hostel)] = by[String(s._id.hostel)] || { total: 0, byStatus: {} });
      o.total += s.n;
      o.byStatus[k] = (o.byStatus[k] || 0) + s.n;
    });
    const list = hostels.map((h) => {
      const o = by[String(h._id)] || { total: 0, byStatus: {} };
      const resolved = Object.entries(o.byStatus).filter((e) => isDone(e[0])).reduce((a, e) => a + e[1], 0);
      return { _id: h._id, name: h.name, city: h.city, total: o.total, byStatus: o.byStatus, resolved, rate: o.total ? Math.round((resolved * 100) / o.total) : 0 };
    });
    const total = list.reduce((a, h) => a + h.total, 0);
    const resolved = list.reduce((a, h) => a + h.resolved, 0);
    res.json({
      totals: { total, resolved, open: total - resolved, rate: total ? Math.round((resolved * 100) / total) : 0 },
      statuses: Object.keys(all).map((k) => ({ status: k, n: all[k] })),
      hostels: list,
      categories: cat.map((c) => ({ label: String(c._id), n: c.n })),
      monthly: monthSeries(since, monthly),
    });
  } catch (e) {
    console.error("platform complaints failed:", e.message);
    res.status(500).json({ message: "Could not load complaints" });
  }
});

module.exports = router;
