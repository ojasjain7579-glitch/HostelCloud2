const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/authMiddleware");
const MessMenu = require("../models/MessMenu");

const DAYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
const MEALS = ["breakfast", "lunch", "snacks", "dinner"];
const clip = (v, n) => String(v == null ? "" : v).replace(/[<>]/g, "").trim().slice(0, n);

// Only the warden of the hostel edits the menu. A Hostel Admin can read it.
const onlyWarden = (req, res, next) =>
  req.user.role === "warden" ? next() : res.status(403).json({ message: "Only the warden of this hostel can change the menu" });
const needHostel = (req, res, next) =>
  req.user.hostel ? next() : res.status(403).json({ message: "Your account is not linked to a hostel" });

// Students, wardens and the hostel admin read the menu of their own hostel
router.get("/", protect, authorize("student", "warden"), async (req, res) => {
  try {
    if (!req.user.hostel) return res.json({ weekly: {}, timings: {}, specials: [] });
    const doc = await MessMenu.findOne({ hostel: req.user.hostel }).lean();
    if (!doc) return res.json({ weekly: {}, timings: {}, specials: [] });
    const specials = (doc.specials || []).slice().sort((a, b) => new Date(a.date) - new Date(b.date));
    res.json({ weekly: doc.weekly || {}, timings: doc.timings || {}, specials, updatedAt: doc.updatedAt });
  } catch (e) {
    console.error("mess menu read failed:", e.message);
    res.status(500).json({ message: "Could not load the menu" });
  }
});

router.put("/weekly", protect, authorize("warden"), onlyWarden, needHostel, async (req, res) => {
  try {
    const src = (req.body && req.body.weekly) || {};
    const weekly = {};
    DAYS.forEach((d) => { weekly[d] = {}; MEALS.forEach((m) => { weekly[d][m] = clip((src[d] || {})[m], 300); }); });
    const tin = (req.body && req.body.timings) || {};
    const timings = {};
    MEALS.forEach((m) => { timings[m] = clip(tin[m], 40); });
    const doc = await MessMenu.findOneAndUpdate(
      { hostel: req.user.hostel },
      { $set: { weekly, timings, updatedBy: req.user._id } },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    ).lean();
    res.json({ message: "Weekly menu saved", weekly: doc.weekly, timings: doc.timings });
  } catch (e) {
    console.error("mess menu save failed:", e.message);
    res.status(500).json({ message: "Could not save the menu" });
  }
});

router.put("/specials", protect, authorize("warden"), onlyWarden, needHostel, async (req, res) => {
  try {
    const arr = Array.isArray(req.body && req.body.specials) ? req.body.specials.slice(0, 80) : [];
    const specials = [];
    for (const x of arr) {
      const ds = String((x && x.date) || "").slice(0, 10);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(ds)) continue;
      const date = new Date(ds + "T12:00:00.000Z");
      if (isNaN(date.getTime())) continue;
      const one = { date, title: clip(x.title, 80), note: clip(x.note, 200) };
      MEALS.forEach((m) => { one[m] = clip(x[m], 300); });
      specials.push(one);
    }
    const doc = await MessMenu.findOneAndUpdate(
      { hostel: req.user.hostel },
      { $set: { specials, updatedBy: req.user._id } },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    ).lean();
    res.json({ message: "Special days saved", specials: doc.specials });
  } catch (e) {
    console.error("mess specials save failed:", e.message);
    res.status(500).json({ message: "Could not save the special days" });
  }
});

module.exports = router;
