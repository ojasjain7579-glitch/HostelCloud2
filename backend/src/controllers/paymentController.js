const Payment = require("../models/Payment");
const User = require("../models/User");
const Room = require("../models/Room");
const Hostel = require("../models/Hostel");
const { createNotification } = require("./notificationController");
const B = require("../services/billing");

const inr = (n) => Number(n || 0).toLocaleString("en-IN");
const sameId = (a, b) => !!a && !!b && String(a._id || a) === String(b._id || b);

const hostelFilter = (req) => {
  if (req.user.role === "admin") return req.query.hostel ? { hostel: req.query.hostel } : {};
  return { hostel: req.user.hostel };
};

const noHostel = (req, res) => {
  if (req.user.role !== "admin" && !req.user.hostel) {
    res.status(403).json({ message: "Your account is not linked to a hostel. Please contact the admin." });
    return true;
  }
  return false;
};

const FALLBACK = { name: "HostelCloud", address: "", city: "", contactPhone: "" };
const hostelInfoOf = async (hostelId) => {
  if (!hostelId) return FALLBACK;
  const h = await Hostel.findById(hostelId).select("name address city contactPhone").lean();
  return h ? { name: h.name, address: h.address || "", city: h.city || "", contactPhone: h.contactPhone || "" } : FALLBACK;
};

const decorate = (p, info) => {
  const o = p.toObject ? p.toObject() : p;
  const late = o.status === "paid" ? { lateFee: o.lateFee || 0, lateDays: o.lateDays || 0 } : B.lateInfo(o.dueDate);
  let status = o.status;
  if (status !== "paid") status = late.lateFee > 0 ? "overdue" : "pending";
  return { ...o, ...late, status, messFee: o.messFee || 0, totalPayable: o.amount + (o.messFee || 0) + late.lateFee, hostelName: info.name, hostelInfo: info, lateRate: B.LATE_FEE_PER_DAY };
};

const loadPayments = async (req) => {
  const sf = { role: "student", roomNumber: { $nin: [null, ""] }, ...hostelFilter(req) };
  const students = await User.find(sf).select("-password").lean();
  await B.ensureBillsFor(students);
  const payments = await Payment.find(hostelFilter(req)).populate("student", "name email phone roomNumber").sort({ dueDate: -1 });
  const cache = {};
  const out = [];
  for (const p of payments) {
    const key = String(p.hostel || "");
    if (!(key in cache)) cache[key] = await hostelInfoOf(p.hostel);
    out.push(decorate(p, cache[key]));
  }
  return out;
};

const getMyPayments = async (req, res) => {
  try {
    const me = await User.findById(req.user._id).select("-password").lean();
    if (me && me.role === "student") await B.ensureBillsFor([me]);
    const payments = await Payment.find({ student: req.user._id }).sort({ dueDate: -1 });
    const info = await hostelInfoOf(req.user.hostel);
    res.status(200).json(payments.map((p) => decorate(p, info)));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getMyUpcoming = async (req, res) => {
  try {
    const me = await User.findById(req.user._id).select("-password").lean();
    if (!me || !me.roomNumber) return res.json({ allotted: false });
    const room = await Room.findOne({ roomNumber: String(me.roomNumber), hostel: me.hostel }).select("rent").lean();
    const allot = await B.allotDateFor(me, true);
    const now = new Date();
    let n = 1;
    while (n < 60 && B.cycleInfo(allot, n).showFrom <= now) n++;
    const c = B.cycleInfo(allot, n);
    res.json({
      allotted: true,
      allottedAt: allot,
      billDay: B.istParts(allot).d,
      nextCycle: n,
      nextDueDate: c.dueDate,
      periodStart: c.periodStart,
      periodEnd: c.periodEnd,
      periodLabel: c.label,
      rent: room ? room.rent : 0,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const payFee = async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.id);
    if (!payment) return res.status(404).json({ message: "Payment record not found" });
    if (String(payment.student) !== String(req.user._id)) {
      return res.status(403).json({ message: "This payment does not belong to you" });
    }
    if (payment.status === "paid") return res.status(400).json({ message: "Already paid" });

    const late = B.lateInfo(payment.dueDate);
    const now = new Date();
    const transactionId = "TXN" + Date.now() + Math.floor(Math.random() * 1000);
    const ymd = now.toISOString().slice(0, 10).replace(/-/g, "");

    payment.status = "paid";
    payment.lateFee = late.lateFee;
    payment.lateDays = late.lateDays;
    payment.paidDate = now;
    payment.transactionId = transactionId;
    payment.paymentMethod = req.body.method || "UPI";
    payment.receiptNo = "HC-" + ymd + "-" + String(payment._id).slice(-5).toUpperCase();
    payment.studentInfo = {
      name: req.user.name || "",
      email: req.user.email || "",
      phone: req.user.phone || "",
      roomNumber: String(req.user.roomNumber || (payment.studentInfo && payment.studentInfo.roomNumber) || ""),
    };
    await payment.save();

    const total = payment.amount + (payment.messFee || 0) + late.lateFee;
    await createNotification({
      userId: payment.student,
      title: "Payment Successful",
      message: "Your rent payment of Rs. " + inr(total) + " for " + payment.month + " was successful. Receipt " + payment.receiptNo + ".",
      type: "payment",
      link: "/student/rent-payment",
    });

    const hostelId = payment.hostel || req.user.hostel;
    try {
      const wardens = await User.find({ role: "warden", hostel: hostelId }).select("_id");
      for (const w of wardens) {
        await createNotification({
          userId: w._id,
          title: "Rent Received",
          message: (req.user.name || "A student") + " (Room " + (req.user.roomNumber || "-") + ") paid Rs. " + inr(total) + (late.lateFee ? " incl. late fee Rs. " + inr(late.lateFee) : "") + ". Txn: " + transactionId,
          type: "payment",
          link: "/warden/rent-tracker",
        });
      }
    } catch (e) {
      console.error("Warden notification failed:", e.message);
    }

    const info = await hostelInfoOf(hostelId);
    res.status(200).json(decorate(payment, info));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getAllPayments = async (req, res) => {
  try {
    if (noHostel(req, res)) return;
    res.status(200).json(await loadPayments(req));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getAnalytics = async (req, res) => {
  try {
    if (noHostel(req, res)) return;
    const list = await loadPayments(req);
    const paid = list.filter((p) => p.status === "paid");
    const unpaid = list.filter((p) => p.status !== "paid");
    const collected = paid.reduce((s, p) => s + p.amount + (p.messFee || 0) + p.lateFee, 0);
    const pending = unpaid.reduce((s, p) => s + p.amount + (p.messFee || 0) + p.lateFee, 0);
    const lateCollected = paid.reduce((s, p) => s + p.lateFee, 0);
    const latePending = unpaid.reduce((s, p) => s + p.lateFee, 0);

    const cur = B.istParts(new Date());
    const buckets = [];
    for (let i = 5; i >= 0; i--) {
      const q = B.addMonthsParts({ y: cur.y, m: cur.m, d: 1 }, -i);
      buckets.push({
        key: q.y + "-" + q.m,
        label: new Date(Date.UTC(q.y, q.m, 15)).toLocaleDateString("en-IN", { month: "short", year: "2-digit", timeZone: "UTC" }),
        collected: 0,
        pending: 0,
      });
    }
    const byKey = {};
    buckets.forEach((b) => (byKey[b.key] = b));
    for (const p of list) {
      const q = B.istParts(p.dueDate);
      const b = byKey[q.y + "-" + q.m];
      if (!b) continue;
      if (p.status === "paid") b.collected += p.amount + (p.messFee || 0) + p.lateFee;
      else b.pending += p.amount + (p.messFee || 0) + p.lateFee;
    }

    const groups = {};
    for (const p of unpaid) {
      const id = String((p.student && p.student._id) || p.student);
      const g = groups[id] || (groups[id] = { name: (p.student && p.student.name) || (p.studentInfo && p.studentInfo.name) || "Student", room: (p.student && p.student.roomNumber) || "-", due: 0, bills: 0, maxLateDays: 0 });
      g.due += p.amount + (p.messFee || 0) + p.lateFee;
      g.bills += 1;
      g.maxLateDays = Math.max(g.maxLateDays, p.lateDays);
    }
    const topDefaulters = Object.values(groups).sort((a, b) => b.due - a.due).slice(0, 5);

    res.json({
      summary: {
        collected,
        pending,
        lateCollected,
        latePending,
        paidCount: paid.length,
        pendingCount: unpaid.filter((p) => p.status === "pending").length,
        overdueCount: unpaid.filter((p) => p.status === "overdue").length,
        studentsBilled: new Set(list.map((p) => String((p.student && p.student._id) || p.student))).size,
        collectionRate: collected + pending > 0 ? Math.round((collected / (collected + pending)) * 100) : 0,
        lateRate: B.LATE_FEE_PER_DAY,
      },
      monthly: buckets,
      topDefaulters,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const recentlyReminded = (p) => p.lastReminderAt && Date.now() - new Date(p.lastReminderAt).getTime() < 3600000;

const remindText = (list) => {
  const lines = list.map((p) => {
    const late = B.lateInfo(p.dueDate);
    return p.month + ": Rs. " + inr(p.amount + (p.messFee || 0) + late.lateFee) + (late.lateFee ? " (incl. late fee Rs. " + inr(late.lateFee) + ")" : "");
  });
  return "Rent reminder from your warden. Unpaid: " + lines.join("; ") + ". Late fee is Rs. " + B.LATE_FEE_PER_DAY + " per day after the due date.";
};

const sendReminder = async (req, res) => {
  try {
    const p = await Payment.findById(req.params.id);
    if (!p) return res.status(404).json({ message: "Bill not found" });
    if (req.user.role !== "admin" && !sameId(p.hostel, req.user.hostel)) return res.status(403).json({ message: "This bill belongs to a different hostel" });
    if (p.status === "paid") return res.status(400).json({ message: "This bill is already paid" });
    if (recentlyReminded(p)) return res.status(429).json({ message: "A reminder was already sent in the last hour" });
    await createNotification({ userId: p.student, title: "Rent reminder", message: remindText([p]), type: "payment", link: "/student/rent-payment" });
    p.lastReminderAt = new Date();
    await p.save();
    res.json({ message: "Reminder sent" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const remindAll = async (req, res) => {
  try {
    if (noHostel(req, res)) return;
    const list = await Payment.find({ ...hostelFilter(req), status: { $ne: "paid" } });
    const groups = {};
    list.forEach((p) => { (groups[String(p.student)] = groups[String(p.student)] || []).push(p); });
    let sent = 0, skipped = 0;
    for (const sid of Object.keys(groups)) {
      const bills = groups[sid];
      if (bills.every(recentlyReminded)) { skipped++; continue; }
      await createNotification({ userId: sid, title: "Rent reminder", message: remindText(bills), type: "payment", link: "/student/rent-payment" });
      await Payment.updateMany({ _id: { $in: bills.map((b) => b._id) } }, { $set: { lastReminderAt: new Date() } });
      sent++;
    }
    res.json({ message: sent + " student(s) reminded" + (skipped ? ", " + skipped + " skipped (reminded within the last hour)" : ""), sent, skipped });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Kept for manual one-off bills
const createPayment = async (req, res) => {
  try {
    if (noHostel(req, res)) return;
    const { studentId, month, amount, dueDate } = req.body;
    const student = await User.findById(studentId).select("role hostel");
    if (!student || student.role !== "student") return res.status(404).json({ message: "Student not found" });
    if (req.user.role !== "admin" && !sameId(student.hostel, req.user.hostel)) return res.status(403).json({ message: "This student belongs to a different hostel" });
    const payment = await Payment.create({ student: studentId, month, amount, dueDate, hostel: student.hostel });
    res.status(201).json(payment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const generateMonthlyFee = async (req, res) => {
  try {
    if (noHostel(req, res)) return;
    const { month, dueDate } = req.body;
    if (!month || !dueDate) return res.status(400).json({ message: "Please provide month and dueDate" });
    const hostelId = req.user.role === "admin" ? req.body.hostel : req.user.hostel;
    if (!hostelId) return res.status(400).json({ message: "Hostel is required" });
    const students = await User.find({ role: "student", hostel: hostelId, roomNumber: { $ne: null } });
    let created = 0, skipped = 0, noRoom = 0;
    for (const student of students) {
      if (await Payment.findOne({ student: student._id, month })) { skipped++; continue; }
      const room = await Room.findOne({ roomNumber: student.roomNumber, hostel: hostelId });
      if (!room) { noRoom++; continue; }
      await Payment.create({ student: student._id, month, amount: room.rent, dueDate, hostel: hostelId });
      await createNotification({ userId: student._id, title: "New Rent Due", message: "Your rent of Rs. " + room.rent + " for " + month + " is due on " + new Date(dueDate).toLocaleDateString("en-IN") + ".", type: "payment", link: "/student/rent-payment" });
      created++;
    }
    res.status(201).json({ message: "Fee generated for " + created + " student(s). " + skipped + " already billed. " + noRoom + " had no matching room.", created, skipped, noRoom, totalStudents: students.length });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getMyPayments, getMyUpcoming, payFee, getAllPayments, getAnalytics, sendReminder, remindAll, createPayment, generateMonthlyFee };
