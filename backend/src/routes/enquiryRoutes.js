const express = require("express");
const mongoose = require("mongoose");
const { protect, authorize } = require("../middleware/authMiddleware");
const Hostel = require("../models/Hostel");
const Enquiry = require("../models/Enquiry");
const Notification = require("../models/Notification");

const router = express.Router();
const STATUSES = ["new", "contacted", "closed"];
const clean = (v, n) => String(v == null ? "" : v).trim().slice(0, n);

// 8 enquiries per hour per IP, so the public form cannot be used for spam
const hits = new Map();
const limited = (ip) => {
  const now = Date.now();
  const rec = hits.get(ip);
  if (!rec || rec.reset < now) { hits.set(ip, { n: 1, reset: now + 3600000 }); return false; }
  if (rec.n >= 8) return true;
  rec.n += 1;
  return false;
};

// PUBLIC: a visitor sends an enquiry or asks to visit a hostel (no login needed)
router.post("/", async (req, res) => {
  try {
    if (limited(req.ip || "x")) return res.status(429).json({ message: "Too many requests. Please try again in an hour." });
    const b = req.body || {};
    const hostelId = clean(b.hostelId, 40);
    if (!mongoose.Types.ObjectId.isValid(hostelId)) return res.status(400).json({ message: "Hostel not found" });

    const name = clean(b.name, 80);
    let phone = String(b.phone || "").replace(/\D/g, "");
    if (phone.length === 12 && phone.startsWith("91")) phone = phone.slice(2);
    const email = clean(b.email, 120).toLowerCase();
    const message = clean(b.message, 500);
    const kind = b.kind === "visit" ? "visit" : "enquiry";

    if (name.length < 2) return res.status(400).json({ message: "Please enter your name" });
    if (!/^[6-9]\d{9}$/.test(phone)) return res.status(400).json({ message: "Please enter a valid 10-digit mobile number" });
    if (email && !/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ message: "Please enter a valid email address" });

    let visitDate = null;
    if (kind === "visit") {
      visitDate = new Date(String(b.visitDate || "").slice(0, 10) + "T12:00:00");
      const today = new Date(); today.setHours(0, 0, 0, 0);
      const last = new Date(today.getTime() + 60 * 86400000);
      if (isNaN(visitDate.getTime()) || visitDate < today || visitDate > last) {
        return res.status(400).json({ message: "Please pick a visit date within the next 60 days" });
      }
    }

    const h = await Hostel.findOne({ _id: hostelId, isActive: { $ne: false }, verificationStatus: { $in: ["approved", null] } }).select("name owner").lean();
    if (!h) return res.status(404).json({ message: "Hostel not found" });

    await Enquiry.create({ hostel: h._id, kind, name, phone, email, message, visitDate });

    if (h.owner) {
      try {
        await Notification.create({
          user: h.owner,
          title: kind === "visit" ? "New visit request" : "New enquiry",
          message: name + " (" + phone + ") " + (kind === "visit" ? "wants to visit " : "has an enquiry about ") + h.name,
          type: "enquiry",
          link: "/hosteladmin/enquiries",
        });
      } catch (e) { /* notification is optional */ }
    }
    res.status(201).json({ message: kind === "visit" ? "Visit request sent. The hostel will contact you to confirm." : "Enquiry sent. The hostel will contact you soon." });
  } catch (e) {
    console.error("enquiry failed:", e.message);
    res.status(500).json({ message: "Could not send your enquiry. Please try again." });
  }
});

const ownHostel = async (req, res) => {
  const h = req.user.hostel ? await Hostel.findOne({ _id: req.user.hostel, owner: req.user._id }).select("_id name") : null;
  if (!h) { res.status(403).json({ message: "No hostel is linked to your account yet" }); return null; }
  return h;
};

// HOSTEL ADMIN: enquiries of my own hostel
router.get("/mine", protect, authorize("hosteladmin"), async (req, res) => {
  try {
    const h = await ownHostel(req, res);
    if (!h) return;
    const q = { hostel: h._id };
    if (STATUSES.includes(req.query.status)) q.status = req.query.status;
    const [items, agg] = await Promise.all([
      Enquiry.find(q).sort({ createdAt: -1 }).limit(100).lean(),
      Enquiry.aggregate([{ $match: { hostel: h._id } }, { $group: { _id: "$status", n: { $sum: 1 } } }]),
    ]);
    const counts = { new: 0, contacted: 0, closed: 0 };
    agg.forEach((a) => { counts[a._id] = a.n; });
    res.json({ hostel: h.name, counts, items });
  } catch (e) {
    res.status(500).json({ message: "Could not load enquiries" });
  }
});

// HOSTEL ADMIN: change status of one enquiry
router.put("/:id", protect, authorize("hosteladmin"), async (req, res) => {
  try {
    const h = await ownHostel(req, res);
    if (!h) return;
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) return res.status(404).json({ message: "Enquiry not found" });
    if (!STATUSES.includes(req.body && req.body.status)) return res.status(400).json({ message: "Invalid status" });
    const e = await Enquiry.findOneAndUpdate({ _id: req.params.id, hostel: h._id }, { status: req.body.status }, { new: true });
    if (!e) return res.status(404).json({ message: "Enquiry not found" });
    res.json(e);
  } catch (err) {
    res.status(500).json({ message: "Could not update enquiry" });
  }
});

module.exports = router;
