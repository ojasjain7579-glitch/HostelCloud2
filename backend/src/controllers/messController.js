const Hostel = require("../models/Hostel");
const User = require("../models/User");
const Payment = require("../models/Payment");
const MessSubscription = require("../models/MessSubscription");
const U = require("../services/hcUtil");

const MEALS = ["Breakfast", "Lunch", "Snacks", "Dinner"];
const DEF = { enabled: false, name: "", monthlyFee: 0, meals: ["Breakfast", "Lunch", "Dinner"], menu: "", weekendSpecial: "", festivalSpecial: "", description: "", weeklyMenu: {} };
const clean = (v, n) => String(v == null ? "" : v).trim().slice(0, n);

const DAYK = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const cleanMenu = (w) => {
  const out = {};
  if (!w || typeof w !== "object") return out;
  DAYK.forEach((d) => {
    const day = w[d];
    if (!day || typeof day !== "object") return;
    out[d] = {};
    MEALS.forEach((ml) => {
      const x = day[ml];
      if (!x || typeof x !== "object") return;
      const items = (Array.isArray(x.items) ? x.items : []).map((i) => clean(i, 60)).filter(Boolean).slice(0, 15);
      out[d][ml] = { items, start: TIME.test(x.start) ? x.start : "", end: TIME.test(x.end) ? x.end : "" };
    });
  });
  return out;
};
const messOf = async (hostelId) => {
  const h = await Hostel.findById(hostelId).select("name mess").lean();
  return h ? { hostelName: h.name, mess: { ...DEF, ...(h.mess || {}) } } : null;
};
const OPEN = ["pending", "active", "leave_pending"];

const getSettings = async (req, res) => {
  try {
    if (U.noHostel(req, res)) return;
    const hid = U.hostelOf(req);
    if (!hid) return res.status(400).json({ message: "Hostel is required" });
    const m = await messOf(hid);
    if (!m) return res.status(404).json({ message: "Hostel not found" });
    res.json({ hostel: hid, ...m });
  } catch (e) { res.status(500).json({ message: e.message }); }
};

const putSettings = async (req, res) => {
  try {
    if (U.noHostel(req, res)) return;
    const hid = U.hostelOf(req);
    if (!hid) return res.status(400).json({ message: "Hostel is required" });
    const cur = await messOf(hid);
    if (!cur) return res.status(404).json({ message: "Hostel not found" });
    const b = req.body || {};
    const m = { ...cur.mess };
    if (b.monthlyFee !== undefined) {
      const fee = Number(b.monthlyFee);
      if (!Number.isFinite(fee) || fee < 0 || fee > 50000) return res.status(400).json({ message: "Monthly fee must be between 0 and 50,000" });
      m.monthlyFee = Math.round(fee);
    }
    if (b.enabled !== undefined) m.enabled = b.enabled === true || b.enabled === "true";
    if (b.name !== undefined) m.name = clean(b.name, 60);
    if (Array.isArray(b.meals)) m.meals = b.meals.filter((x) => MEALS.includes(x));
    ["menu", "weekendSpecial", "festivalSpecial", "description"].forEach((k) => { if (b[k] !== undefined) m[k] = clean(b[k], 600); });
    if (b.weeklyMenu !== undefined) m.weeklyMenu = cleanMenu(b.weeklyMenu);
    if (m.enabled && !(m.monthlyFee > 0)) return res.status(400).json({ message: "Set a monthly fee before turning the mess on" });
    await Hostel.updateOne({ _id: hid }, { $set: { mess: m } });
    res.json({ message: "Mess settings saved", mess: m });
  } catch (e) { res.status(500).json({ message: e.message }); }
};

const getMy = async (req, res) => {
  try {
    const m = await messOf(req.user.hostel);
    const sub = await MessSubscription.findOne({ student: req.user._id }).sort({ createdAt: -1 }).lean();
    const history = await MessSubscription.find({ student: req.user._id }).sort({ createdAt: -1 }).limit(10).lean();
    res.json({ mess: m ? m.mess : DEF, hostelName: m ? m.hostelName : "", current: sub, history, hasRoom: !!req.user.roomNumber });
  } catch (e) { res.status(500).json({ message: e.message }); }
};

const join = async (req, res) => {
  try {
    if (!req.user.roomNumber) return res.status(400).json({ message: "You can join the mess after a room is allotted to you" });
    const m = await messOf(req.user.hostel);
    if (!m || !m.mess.enabled) return res.status(400).json({ message: "Your hostel does not run a mess right now" });
    if (await MessSubscription.findOne({ student: req.user._id, status: { $in: OPEN } })) return res.status(400).json({ message: "You already have a mess request or an active mess plan" });
    const sub = await MessSubscription.create({ student: req.user._id, hostel: req.user.hostel, status: "pending", fee: m.mess.monthlyFee, meals: m.mess.meals, note: clean(req.body && req.body.note, 200) });
    await U.notifyWardens(req.user.hostel, "New mess request", (req.user.name || "A student") + " (Room " + req.user.roomNumber + ") wants to join the mess.", "/warden/mess");
    res.status(201).json(sub);
  } catch (e) { res.status(500).json({ message: e.message }); }
};

const cancelJoin = async (req, res) => {
  try {
    const r = await MessSubscription.deleteOne({ student: req.user._id, status: "pending" });
    if (!r.deletedCount) return res.status(400).json({ message: "No pending request to cancel" });
    res.json({ message: "Request cancelled" });
  } catch (e) { res.status(500).json({ message: e.message }); }
};

const leaveMess = async (req, res) => {
  try {
    const sub = await MessSubscription.findOne({ student: req.user._id, status: "active" });
    if (!sub) return res.status(400).json({ message: "You do not have an active mess plan" });
    sub.status = "leave_pending";
    sub.note = clean(req.body && req.body.note, 200);
    await sub.save();
    await U.notifyWardens(req.user.hostel, "Mess leave request", (req.user.name || "A student") + " wants to leave the mess.", "/warden/mess");
    res.json(sub);
  } catch (e) { res.status(500).json({ message: e.message }); }
};

const listRequests = async (req, res) => {
  try {
    if (U.noHostel(req, res)) return;
    const f = U.scope(req);
    const st = String(req.query.status || "open");
    const q = { ...f };
    if (st === "open") q.status = { $in: ["pending", "leave_pending"] };
    else if (st !== "all") q.status = st;
    const pg = U.paging(req);
    const [items, total, pending, leaving, active] = await Promise.all([
      MessSubscription.find(q).populate("student", "name email phone roomNumber").sort({ createdAt: -1 }).skip(pg.skip).limit(pg.limit).lean(),
      MessSubscription.countDocuments(q),
      MessSubscription.countDocuments({ ...f, status: "pending" }),
      MessSubscription.countDocuments({ ...f, status: "leave_pending" }),
      MessSubscription.countDocuments({ ...f, status: "active" }),
    ]);
    res.json({ items, total, page: pg.page, pages: Math.max(1, Math.ceil(total / pg.limit)), counts: { pending, leaving, active } });
  } catch (e) { res.status(500).json({ message: e.message }); }
};

const decide = async (req, res) => {
  try {
    const sub = await MessSubscription.findById(req.params.id);
    if (!sub) return res.status(404).json({ message: "Request not found" });
    if (req.user.role !== "admin" && !U.sameId(sub.hostel, req.user.hostel)) return res.status(403).json({ message: "This request belongs to a different hostel" });
    const a = req.body && req.body.action;
    const note = clean(req.body && req.body.wardenNote, 200);
    let title = "", msg = "";
    if (a === "approve" && sub.status === "pending") {
      const m = await messOf(sub.hostel);
      if (!m || !m.mess.enabled) return res.status(400).json({ message: "Turn the mess on in Mess settings first" });
      sub.status = "active"; sub.startDate = new Date(); sub.fee = m.mess.monthlyFee; sub.meals = m.mess.meals;
      title = "Mess request approved"; msg = "You are now in the mess. Fee Rs. " + sub.fee + " per month is added to your rent bill from today (prorated by days).";
    } else if (a === "reject" && sub.status === "pending") {
      sub.status = "rejected"; title = "Mess request declined"; msg = "Your mess request was declined." + (note ? " Note: " + note : "");
    } else if (a === "approve-leave" && sub.status === "leave_pending") {
      sub.status = "left"; sub.endDate = new Date(); title = "Mess plan ended"; msg = "Your mess plan has ended. Mess fee stops from today.";
    } else if (a === "reject-leave" && sub.status === "leave_pending") {
      sub.status = "active"; title = "Mess leave declined"; msg = "Your request to leave the mess was declined." + (note ? " Note: " + note : "");
    } else if (a === "end" && sub.status === "active") {
      sub.status = "left"; sub.endDate = new Date(); title = "Mess plan ended"; msg = "Your warden ended your mess plan." + (note ? " Note: " + note : "");
    } else return res.status(400).json({ message: "This action is not possible for the current status" });
    sub.wardenNote = note;
    await sub.save();
    await U.createNotification({ userId: sub.student, title, message: msg, type: "general", link: "/student/mess" });
    res.json(sub);
  } catch (e) { res.status(500).json({ message: e.message }); }
};

const report = async (req, res) => {
  try {
    if (U.noHostel(req, res)) return;
    const f = U.scope(req);
    const roomed = { role: "student", roomNumber: { $nin: [null, ""] }, ...f };
    const [active, pending, leaving, left, students] = await Promise.all([
      MessSubscription.countDocuments({ ...f, status: { $in: ["active", "leave_pending"] } }),
      MessSubscription.countDocuments({ ...f, status: "pending" }),
      MessSubscription.countDocuments({ ...f, status: "leave_pending" }),
      MessSubscription.countDocuments({ ...f, status: "left" }),
      User.countDocuments(roomed),
    ]);
    const rows = await Payment.aggregate([
      { $match: { ...f, messFee: { $gt: 0 } } },
      { $group: { _id: { m: { $dateToString: { format: "%Y-%m", date: "$dueDate", timezone: "Asia/Kolkata" } }, paid: { $eq: ["$status", "paid"] } }, total: { $sum: "$messFee" } } },
    ]);
    const monthly = U.months6().map((b) => {
      const c = rows.find((r) => r._id.m === b.key && r._id.paid), p = rows.find((r) => r._id.m === b.key && !r._id.paid);
      return { ...b, collected: c ? c.total : 0, pending: p ? p.total : 0 };
    });
    const joins = await MessSubscription.aggregate([
      { $match: { ...f, startDate: { $ne: null } } },
      { $group: { _id: { $dateToString: { format: "%Y-%m", date: "$startDate", timezone: "Asia/Kolkata" } }, n: { $sum: 1 } } },
    ]);
    const growth = U.months6().map((b) => ({ ...b, joined: (joins.find((j) => j._id === b.key) || { n: 0 }).n }));
    let byHostel = [];
    if (req.user.role === "admin" && !f.hostel) {
      const g = await MessSubscription.aggregate([{ $match: { status: { $in: ["active", "leave_pending"] } } }, { $group: { _id: "$hostel", n: { $sum: 1 } } }]);
      const hs = await Hostel.find({ _id: { $in: g.map((x) => x._id) } }).select("name").lean();
      byHostel = g.map((x) => ({ hostel: (hs.find((h) => String(h._id) === String(x._id)) || {}).name || "Hostel", active: x.n }));
    }
    const sumC = monthly.reduce((s, x) => s + x.collected, 0), sumP = monthly.reduce((s, x) => s + x.pending, 0);
    res.json({ summary: { active, pending, leaving, left, students, coverage: students ? Math.round((active / students) * 100) : 0, collected: sumC, pendingFee: sumP }, monthly, growth, byHostel });
  } catch (e) { res.status(500).json({ message: e.message }); }
};

module.exports = { getSettings, putSettings, getMy, join, cancelJoin, leaveMess, listRequests, decide, report };
