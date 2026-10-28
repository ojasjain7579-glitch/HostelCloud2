const Payment = require("../models/Payment");
const Room = require("../models/Room");
const User = require("../models/User");
const RoomRequest = require("../models/RoomRequest");
const MessSub = require("../models/MessSubscription");
const { createNotification } = require("../controllers/notificationController");

const IST = 330 * 60 * 1000;
const DAY = 86400000;
const LATE_FEE_PER_DAY = 100;
const BILL_ADVANCE_DAYS = 0; // 0 = bill appears on the due date (month complete). 3 = bill appears 3 days before.
const MAX_CATCHUP = 24;

const istParts = (d) => { const t = new Date(new Date(d).getTime() + IST); return { y: t.getUTCFullYear(), m: t.getUTCMonth(), d: t.getUTCDate() }; };
const daysIn = (y, m) => new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
const addMonthsParts = (p, n) => {
  const idx = p.y * 12 + p.m + n;
  const y = Math.floor(idx / 12);
  const m = ((idx % 12) + 12) % 12;
  return { y, m, d: Math.min(p.d, daysIn(y, m)) };
};
const startOfDay = (q) => new Date(Date.UTC(q.y, q.m, q.d) - IST);
const endOfDay = (q) => new Date(Date.UTC(q.y, q.m, q.d, 23, 59, 59, 999) - IST);
const fmtDate = (d) => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });

const cycleInfo = (allot, n) => {
  const a = istParts(allot);
  const ps = addMonthsParts(a, n - 1);
  const due = addMonthsParts(a, n);
  const periodStart = startOfDay(ps);
  const periodEnd = new Date(startOfDay(due).getTime() - 1);
  return {
    cycleNo: n,
    periodStart,
    periodEnd,
    dueDate: endOfDay(due),
    showFrom: new Date(startOfDay(due).getTime() - BILL_ADVANCE_DAYS * DAY),
    label: fmtDate(periodStart) + " - " + fmtDate(periodEnd),
  };
};

const cyclesDue = (allot, now) => {
  const t = (now || new Date()).getTime();
  const out = [];
  for (let n = 1; n <= MAX_CATCHUP; n++) {
    const c = cycleInfo(allot, n);
    if (c.showFrom.getTime() > t) break;
    out.push(c);
  }
  return out;
};

const lateInfo = (dueDate, now) => {
  const t = (now || new Date()).getTime();
  const due = new Date(dueDate).getTime();
  if (t <= due) return { lateDays: 0, lateFee: 0 };
  const days = Math.ceil((t - due) / DAY);
  return { lateDays: days, lateFee: days * LATE_FEE_PER_DAY };
};

// Allotment date = when the warden approved the room request (saved once on the user)
const allotDateFor = async (s, persist) => {
  if (s.allottedAt) return new Date(s.allottedAt);
  let d = null;
  try {
    const rr = await RoomRequest.findOne({ student: s._id, status: "approved" }).sort({ updatedAt: -1 }).lean();
    if (rr) d = rr.updatedAt || rr.createdAt || null;
  } catch (e) {}
  if (!d) {
    try {
      const RoomInvite = require("../models/RoomInvite");
      const ri = await RoomInvite.findOne({ student: s._id, status: "accepted" }).sort({ updatedAt: -1 }).lean();
      if (ri) d = ri.updatedAt || ri.createdAt || null;
    } catch (e) {}
  }
  if (!d) d = new Date();
  if (persist) await User.collection.updateOne({ _id: s._id }, { $set: { allottedAt: d } });
  return new Date(d);
};

// HC-MESS: mess fee is prorated by the days the student was in the mess during the billing period
const messFor = (subs, c) => {
  const pStart = new Date(c.periodStart).getTime(), pEnd = new Date(c.periodEnd).getTime() + 1, span = pEnd - pStart;
  let fee = 0, days = 0;
  for (const sb of subs || []) {
    const a = Math.max(pStart, new Date(sb.startDate).getTime());
    const b = Math.min(pEnd, sb.endDate ? new Date(sb.endDate).getTime() : pEnd);
    if (b > a && span > 0) { fee += (Number(sb.fee) || 0) * ((b - a) / span); days += Math.ceil((b - a) / DAY); }
  }
  return fee > 0 ? { messFee: Math.round(fee), messDays: Math.min(days, 31) } : { messFee: 0, messDays: 0 };
};

const ensureBillsFor = async (students) => {
  const now = new Date();
  let created = 0;
  for (const s of students) {
    try {
      if (!s.roomNumber) continue;
      const room = await Room.findOne({ roomNumber: String(s.roomNumber), hostel: s.hostel }).select("rent").lean();
      if (!room || !room.rent) continue;
      const allot = await allotDateFor(s, true);
      const subs = await MessSub.find({ student: s._id, startDate: { $ne: null }, status: { $in: ["active", "leave_pending", "left"] } }).lean();
      const have = new Set((await Payment.find({ student: s._id, cycleNo: { $type: "number" } }).select("cycleNo").lean()).map((x) => x.cycleNo));
      for (const c of cyclesDue(allot, now)) {
        if (have.has(c.cycleNo)) continue;
        try {
          await Payment.create({
            hostel: s.hostel,
            student: s._id,
            studentInfo: { name: s.name || "", email: s.email || "", phone: s.phone || "", roomNumber: String(s.roomNumber) },
            month: c.label,
            amount: room.rent,
            ...messFor(subs, c),
            dueDate: c.dueDate,
            status: "pending",
            cycleNo: c.cycleNo,
            periodStart: c.periodStart,
            periodEnd: c.periodEnd,
          });
        } catch (e) {
          if (e && e.code === 11000) continue;
          throw e;
        }
        await createNotification({
          userId: s._id,
          title: "Rent due",
          message: "Rent of Rs. " + room.rent + " for " + c.label + " is due on " + fmtDate(c.dueDate) + ". Late fee is Rs. " + LATE_FEE_PER_DAY + " per day after the due date.",
          type: "payment",
          link: "/student/rent-payment",
        });
        created++;
      }
    } catch (e) {
      console.error("ensureBills failed for", String(s._id), e.message);
    }
  }
  return created;
};

module.exports = { messFor, LATE_FEE_PER_DAY, BILL_ADVANCE_DAYS, istParts, addMonthsParts, cycleInfo, cyclesDue, lateInfo, allotDateFor, ensureBillsFor, fmtDate };
