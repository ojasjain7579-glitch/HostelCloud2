const crypto = require("crypto");
const Hostel = require("../models/Hostel");
const User = require("../models/User");
const Leave = require("../models/Leave");
const Fine = require("../models/Fine");
const U = require("../services/hcUtil");

const DAY = 86400000;
const RULES = { unauthorizedFine: 500, lateReturnFinePerDay: 200, maxDays: 30 };
const rulesOf = async (hostelId) => { const h = await Hostel.findById(hostelId).select("leaveRules").lean(); return { ...RULES, ...((h && h.leaveRules) || {}) }; };
const clean = (v, n) => String(v == null ? "" : v).trim().slice(0, n);
const fmt = (d) => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });
const own = (req, doc) => req.user.role === "admin" || U.sameId(doc.hostel, req.user.hostel);

const createLeave = async (req, res) => {
  try {
    const { fromDate, toDate } = req.body || {};
    const reason = clean(req.body.reason, 300), destination = clean(req.body.destination, 120), contactPhone = String(req.body.contactPhone || "").replace(/\D/g, "").slice(0, 10);
    if (!req.user.roomNumber) return res.status(400).json({ message: "Leave can be requested only after a room is allotted" });
    if (!U.validDay(fromDate) || !U.validDay(toDate)) return res.status(400).json({ message: "Please choose valid from and to dates" });
    if (fromDate < U.istToday()) return res.status(400).json({ message: "Leave cannot start in the past" });
    if (toDate < fromDate) return res.status(400).json({ message: "To date cannot be before from date" });
    if (reason.length < 5) return res.status(400).json({ message: "Please give a reason (at least 5 characters)" });
    const rules = await rulesOf(req.user.hostel);
    const days = Math.round((new Date(toDate) - new Date(fromDate)) / DAY) + 1;
    if (days > rules.maxDays) return res.status(400).json({ message: "Leave can be at most " + rules.maxDays + " days at a time" });
    const from = U.istStart(fromDate), to = U.istEnd(toDate);
    const clash = await Leave.findOne({ student: req.user._id, status: { $in: ["pending", "approved", "out"] }, fromDate: { $lte: to }, toDate: { $gte: from } });
    if (clash) return res.status(400).json({ message: "You already have a leave request for these dates" });
    const lv = await Leave.create({ student: req.user._id, hostel: req.user.hostel, roomNumber: String(req.user.roomNumber), fromDate: from, toDate: to, reason, destination, contactPhone });
    await U.notifyWardens(req.user.hostel, "New leave request", (req.user.name || "A student") + " (Room " + req.user.roomNumber + ") asked for leave " + fmt(from) + " to " + fmt(to) + ".", "/warden/leave");
    res.status(201).json(lv);
  } catch (e) { res.status(500).json({ message: e.message }); }
};

const myLeaves = async (req, res) => {
  try {
    const [leaves, fines, rules] = await Promise.all([
      Leave.find({ student: req.user._id }).sort({ createdAt: -1 }).limit(50).lean(),
      Fine.find({ student: req.user._id }).sort({ createdAt: -1 }).limit(30).lean(),
      rulesOf(req.user.hostel),
    ]);
    res.json({ leaves, fines, rules, unpaid: fines.filter((x) => x.status === "unpaid").reduce((s, x) => s + x.amount, 0) });
  } catch (e) { res.status(500).json({ message: e.message }); }
};

const cancelLeave = async (req, res) => {
  try {
    const lv = await Leave.findById(req.params.id);
    if (!lv || String(lv.student) !== String(req.user._id)) return res.status(404).json({ message: "Leave not found" });
    if (!["pending", "approved"].includes(lv.status)) return res.status(400).json({ message: "This leave can no longer be cancelled" });
    lv.status = "cancelled"; lv.passCode = undefined; await lv.save();
    res.json(lv);
  } catch (e) { res.status(500).json({ message: e.message }); }
};

const listLeaves = async (req, res) => {
  try {
    if (U.noHostel(req, res)) return;
    const f = U.scope(req), q = { ...f };
    const st = String(req.query.status || "all");
    if (st !== "all") q.status = st;
    const pg = U.paging(req);
    const [items, total, pending, out] = await Promise.all([
      Leave.find(q).populate("student", "name email phone parentPhone college").sort({ createdAt: -1 }).skip(pg.skip).limit(pg.limit).lean(),
      Leave.countDocuments(q), Leave.countDocuments({ ...f, status: "pending" }), Leave.countDocuments({ ...f, status: "out" }),
    ]);
    res.json({ items, total, page: pg.page, pages: Math.max(1, Math.ceil(total / pg.limit)), counts: { pending, out } });
  } catch (e) { res.status(500).json({ message: e.message }); }
};

const newCode = () => "GP" + crypto.randomBytes(4).toString("hex").toUpperCase();

const decideLeave = async (req, res) => {
  try {
    const lv = await Leave.findById(req.params.id);
    if (!lv) return res.status(404).json({ message: "Leave not found" });
    if (!own(req, lv)) return res.status(403).json({ message: "This leave belongs to a different hostel" });
    if (lv.status !== "pending") return res.status(400).json({ message: "This leave was already processed" });
    const a = req.body && req.body.action;
    lv.wardenNote = clean(req.body && req.body.wardenNote, 200);
    if (a === "approve") {
      lv.status = "approved"; lv.approvedAt = new Date();
      for (let i = 0; i < 6; i++) { lv.passCode = newCode(); try { await lv.save(); break; } catch (e) { if (!(e && e.code === 11000) || i === 5) throw e; } }
    } else if (a === "reject") { lv.status = "rejected"; await lv.save(); }
    else return res.status(400).json({ message: "Action must be approve or reject" });
    await U.createNotification({ userId: lv.student, title: a === "approve" ? "Leave approved" : "Leave declined", message: a === "approve" ? "Your gate pass " + lv.passCode + " is ready. Show it at the gate." : "Your leave request was declined." + (lv.wardenNote ? " Note: " + lv.wardenNote : ""), type: "general", link: "/student/leave" });
    res.json(lv);
  } catch (e) { res.status(500).json({ message: e.message }); }
};

const verifyPass = async (req, res) => {
  try {
    const code = String(req.params.code || "").trim().toUpperCase();
    const lv = await Leave.findOne({ passCode: code }).populate("student", "name email phone roomNumber photo").lean();
    if (!lv) return res.status(404).json({ message: "No gate pass found with this code" });
    if (!own(req, lv)) return res.status(403).json({ message: "This pass belongs to a different hostel" });
    const now = Date.now();
    let state = lv.status;
    if (lv.status === "approved") state = now > new Date(lv.toDate).getTime() ? "expired" : now < new Date(lv.fromDate).getTime() ? "not_started" : "valid";
    res.json({ ...lv, state });
  } catch (e) { res.status(500).json({ message: e.message }); }
};

const markExit = async (req, res) => {
  try {
    const lv = await Leave.findById(req.params.id);
    if (!lv) return res.status(404).json({ message: "Leave not found" });
    if (!own(req, lv)) return res.status(403).json({ message: "This pass belongs to a different hostel" });
    if (lv.status !== "approved") return res.status(400).json({ message: "Only an approved pass can be used to exit" });
    const now = Date.now();
    if (now < new Date(lv.fromDate).getTime()) return res.status(400).json({ message: "This pass is not valid yet. Leave starts on " + fmt(lv.fromDate) });
    if (now > new Date(lv.toDate).getTime()) return res.status(400).json({ message: "This pass has expired" });
    lv.status = "out"; lv.exitAt = new Date(); await lv.save();
    res.json(lv);
  } catch (e) { res.status(500).json({ message: e.message }); }
};

const markReturn = async (req, res) => {
  try {
    const lv = await Leave.findById(req.params.id);
    if (!lv) return res.status(404).json({ message: "Leave not found" });
    if (!own(req, lv)) return res.status(403).json({ message: "This pass belongs to a different hostel" });
    if (lv.status !== "out") return res.status(400).json({ message: "This student is not marked as out" });
    const now = new Date();
    lv.status = "completed"; lv.returnAt = now;
    const late = now.getTime() > new Date(lv.toDate).getTime() ? Math.ceil((now.getTime() - new Date(lv.toDate).getTime()) / DAY) : 0;
    lv.lateDays = late;
    await lv.save();
    let fine = null;
    if (late > 0) {
      const rules = await rulesOf(lv.hostel);
      fine = await Fine.create({ student: lv.student, hostel: lv.hostel, type: "late_return", amount: rules.lateReturnFinePerDay * late, reason: "Returned " + late + " day(s) after leave end date (" + fmt(lv.toDate) + ")", roomNumber: lv.roomNumber, leave: lv._id });
      await U.createNotification({ userId: lv.student, title: "Late return fine", message: "You returned " + late + " day(s) late. Fine Rs. " + fine.amount + " has been added.", type: "general", link: "/student/leave" });
    }
    res.json({ leave: lv, fine });
  } catch (e) { res.status(500).json({ message: e.message }); }
};

const unauthorized = async (req, res) => {
  try {
    if (U.noHostel(req, res)) return;
    const st = await User.findById(req.body && req.body.studentId).select("role hostel roomNumber name");
    if (!st || st.role !== "student") return res.status(404).json({ message: "Student not found" });
    if (req.user.role !== "admin" && !U.sameId(st.hostel, req.user.hostel)) return res.status(403).json({ message: "This student belongs to a different hostel" });
    const rules = await rulesOf(st.hostel);
    const fine = await Fine.create({ student: st._id, hostel: st.hostel, type: "unauthorized_exit", amount: rules.unauthorizedFine, reason: clean(req.body.note, 200) || "Left the hostel without an approved leave pass", roomNumber: String(st.roomNumber || "") });
    await U.createNotification({ userId: st._id, title: "Fine: left without leave pass", message: "You left the hostel without an approved leave pass. Fine Rs. " + fine.amount + ".", type: "general", link: "/student/leave" });
    res.status(201).json(fine);
  } catch (e) { res.status(500).json({ message: e.message }); }
};

const listFines = async (req, res) => {
  try {
    if (U.noHostel(req, res)) return;
    const q = { ...U.scope(req) };
    if (req.query.status && req.query.status !== "all") q.status = req.query.status;
    const pg = U.paging(req);
    const [items, total] = await Promise.all([Fine.find(q).populate("student", "name email phone roomNumber").sort({ createdAt: -1 }).skip(pg.skip).limit(pg.limit).lean(), Fine.countDocuments(q)]);
    res.json({ items, total, page: pg.page, pages: Math.max(1, Math.ceil(total / pg.limit)) });
  } catch (e) { res.status(500).json({ message: e.message }); }
};

const waiveFine = async (req, res) => {
  try {
    const f = await Fine.findById(req.params.id);
    if (!f) return res.status(404).json({ message: "Fine not found" });
    if (!own(req, f)) return res.status(403).json({ message: "This fine belongs to a different hostel" });
    if (f.status !== "unpaid") return res.status(400).json({ message: "Only an unpaid fine can be waived" });
    f.status = "waived"; await f.save();
    await U.createNotification({ userId: f.student, title: "Fine waived", message: "Your fine of Rs. " + f.amount + " was waived by the warden.", type: "general", link: "/student/leave" });
    res.json(f);
  } catch (e) { res.status(500).json({ message: e.message }); }
};

const payFine = async (req, res) => {
  try {
    const f = await Fine.findById(req.params.id);
    if (!f || String(f.student) !== String(req.user._id)) return res.status(404).json({ message: "Fine not found" });
    if (f.status !== "unpaid") return res.status(400).json({ message: "This fine is already settled" });
    f.status = "paid"; f.paidDate = new Date(); f.transactionId = "FINE" + Date.now() + Math.floor(Math.random() * 1000); await f.save();
    await U.notifyWardens(f.hostel, "Fine paid", (req.user.name || "A student") + " paid a fine of Rs. " + f.amount + ". Txn " + f.transactionId, "/warden/leave");
    res.json(f);
  } catch (e) { res.status(500).json({ message: e.message }); }
};

const report = async (req, res) => {
  try {
    if (U.noHostel(req, res)) return;
    const f = U.scope(req);
    const [byStatus, byType, fineRows, rows] = await Promise.all([
      Leave.aggregate([{ $match: f }, { $group: { _id: "$status", n: { $sum: 1 } } }]),
      Fine.aggregate([{ $match: f }, { $group: { _id: "$type", n: { $sum: 1 }, amt: { $sum: "$amount" } } }]),
      Fine.aggregate([{ $match: f }, { $group: { _id: "$status", n: { $sum: 1 }, amt: { $sum: "$amount" } } }]),
      Leave.aggregate([{ $match: f }, { $group: { _id: { $dateToString: { format: "%Y-%m", date: "$createdAt", timezone: "Asia/Kolkata" } }, n: { $sum: 1 } } }]),
    ]);
    const g = (arr, k) => (arr.find((x) => x._id === k) || { n: 0, amt: 0 });
    const monthly = U.months6().map((b) => ({ ...b, leaves: (rows.find((r) => r._id === b.key) || { n: 0 }).n }));
    res.json({
      summary: { pending: g(byStatus, "pending").n, approved: g(byStatus, "approved").n, out: g(byStatus, "out").n, completed: g(byStatus, "completed").n, rejected: g(byStatus, "rejected").n, finesUnpaid: g(fineRows, "unpaid").amt, finesPaid: g(fineRows, "paid").amt, finesCount: fineRows.reduce((s, x) => s + x.n, 0) },
      byStatus: byStatus.map((x) => ({ status: x._id, n: x.n })),
      fineTypes: byType.map((x) => ({ type: x._id, n: x.n, amount: x.amt })),
      monthly,
    });
  } catch (e) { res.status(500).json({ message: e.message }); }
};

const getRules = async (req, res) => { try { if (U.noHostel(req, res)) return; res.json(await rulesOf(U.hostelOf(req))); } catch (e) { res.status(500).json({ message: e.message }); } };
const putRules = async (req, res) => {
  try {
    if (U.noHostel(req, res)) return;
    const hid = U.hostelOf(req), b = req.body || {}, cur = await rulesOf(hid);
    const num = (v, lo, hi, d) => { if (v === undefined) return d; const n = Number(v); return Number.isFinite(n) && n >= lo && n <= hi ? Math.round(n) : NaN; };
    const next = { unauthorizedFine: num(b.unauthorizedFine, 0, 100000, cur.unauthorizedFine), lateReturnFinePerDay: num(b.lateReturnFinePerDay, 0, 100000, cur.lateReturnFinePerDay), maxDays: num(b.maxDays, 1, 365, cur.maxDays) };
    if (Object.values(next).some((x) => Number.isNaN(x))) return res.status(400).json({ message: "Please enter valid numbers" });
    await Hostel.updateOne({ _id: hid }, { $set: { leaveRules: next } });
    res.json({ message: "Leave rules saved", rules: next });
  } catch (e) { res.status(500).json({ message: e.message }); }
};

module.exports = { createLeave, myLeaves, cancelLeave, listLeaves, decideLeave, verifyPass, markExit, markReturn, unauthorized, listFines, waiveFine, payFine, report, getRules, putRules };
