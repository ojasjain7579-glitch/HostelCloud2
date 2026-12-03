const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();
const { protect, authorize } = require("../middleware/authMiddleware");
const Hostel = require("../models/Hostel");
const Payment = require("../models/Payment");
const Room = require("../models/Room");
const User = require("../models/User");
const Complaint = require("../models/Complaint");

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const monthsBack = () => { const s = new Date(); s.setDate(1); s.setHours(0, 0, 0, 0); s.setMonth(s.getMonth() - 5); return s; };
const only = [protect, authorize("admin")];

// Per hostel monthly rent and complaints for the last 6 months (line charts)
router.get("/trends", only, async (req, res) => {
  try {
    const since = monthsBack();
    const [hostels, pay, cmp] = await Promise.all([
      Hostel.find().select("name").sort({ createdAt: 1 }).lean(),
      Payment.aggregate([{ $match: { status: "paid", paidDate: { $gte: since } } }, { $group: { _id: { h: "$hostel", y: { $year: "$paidDate" }, m: { $month: "$paidDate" } }, total: { $sum: "$amount" } } }]),
      Complaint.aggregate([{ $match: { createdAt: { $gte: since } } }, { $group: { _id: { h: "$hostel", y: { $year: "$createdAt" }, m: { $month: "$createdAt" } }, total: { $sum: 1 } } }]),
    ]);
    const labels = [], keys = [];
    const d = new Date(since);
    for (let i = 0; i < 6; i++) { labels.push(MONTHS[d.getMonth()] + " " + String(d.getFullYear()).slice(2)); keys.push(d.getFullYear() + "-" + (d.getMonth() + 1)); d.setMonth(d.getMonth() + 1); }
    const build = (rows) => { const map = {}; rows.forEach((r) => { const k = String(r._id.h); (map[k] = map[k] || {})[r._id.y + "-" + r._id.m] = r.total; }); return map; };
    const pm = build(pay), cm = build(cmp);
    const series = hostels.map((h) => ({
      id: String(h._id), name: h.name,
      rent: keys.map((k) => (pm[String(h._id)] || {})[k] || 0),
      complaints: keys.map((k) => (cm[String(h._id)] || {})[k] || 0),
    }));
    res.json({ labels, series });
  } catch (e) {
    console.error("platform trends failed:", e.message);
    res.status(500).json({ message: "Could not load trends" });
  }
});

// Every hostel with owner, wardens, counts and money
router.get("/directory", only, async (req, res) => {
  try {
    const [hostels, rooms, people, pay, wardens] = await Promise.all([
      Hostel.find().populate("owner", "name email phone").select("name city locality type verificationStatus isActive images features createdAt owner").sort({ createdAt: 1 }).lean(),
      Room.aggregate([{ $group: { _id: "$hostel", rooms: { $sum: 1 }, beds: { $sum: "$capacity" }, occupied: { $sum: "$occupied" } } }]),
      User.aggregate([{ $match: { role: { $in: ["student", "warden"] } } }, { $group: { _id: { h: "$hostel", r: "$role" }, n: { $sum: 1 } } }]),
      Payment.aggregate([{ $group: { _id: { h: "$hostel", s: "$status" }, total: { $sum: "$amount" } } }]),
      User.find({ role: "warden" }).select("name email phone hostel").lean(),
    ]);
    const by = {};
    const get = (id) => (by[String(id)] = by[String(id)] || { rooms: 0, beds: 0, occupied: 0, students: 0, wardens: 0, collected: 0, dues: 0 });
    rooms.forEach((r) => { const o = get(r._id); o.rooms = r.rooms; o.beds = r.beds; o.occupied = r.occupied; });
    people.forEach((p) => { const o = get(p._id.h); if (p._id.r === "student") o.students = p.n; else o.wardens = p.n; });
    pay.forEach((p) => { const o = get(p._id.h); if (p._id.s === "paid") o.collected += p.total; else o.dues += p.total; });
    const wm = {};
    wardens.forEach((w) => { (wm[String(w.hostel)] = wm[String(w.hostel)] || []).push({ name: w.name, email: w.email, phone: w.phone }); });
    res.json({
      hostels: hostels.map((h) => {
        const o = get(h._id);
        return {
          _id: h._id, name: h.name, city: h.city, locality: h.locality, type: h.type, status: h.verificationStatus,
          isActive: h.isActive, images: h.images || [], features: h.features || [], createdAt: h.createdAt,
          owner: h.owner ? { name: h.owner.name, email: h.owner.email, phone: h.owner.phone } : null,
          wardenList: wm[String(h._id)] || [], ...o,
          occupancy: o.beds ? Math.round((o.occupied * 100) / o.beds) : 0,
        };
      }),
    });
  } catch (e) {
    console.error("platform directory failed:", e.message);
    res.status(500).json({ message: "Could not load hostels" });
  }
});

// Bed map of any hostel (same shape as /api/warden-data/bedmap)
router.get("/bedmap/:id", only, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) return res.status(404).json({ message: "Hostel not found" });
    const rooms = await Room.find({ hostel: req.params.id }).select("roomNumber floor type capacity occupied rent").limit(800).lean();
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
    console.error("platform bedmap failed:", e.message);
    res.status(500).json({ message: "Could not load the bed map" });
  }
});

module.exports = router;
