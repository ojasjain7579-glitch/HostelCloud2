const mongoose = require("mongoose");
const User = require("../models/User");
const { createNotification } = require("../controllers/notificationController");

const oid = (v) => (v && mongoose.Types.ObjectId.isValid(String(v)) ? new mongoose.Types.ObjectId(String(v)) : null);
const sameId = (a, b) => !!a && !!b && String(a._id || a) === String(b._id || b);
const scope = (req) => {
  if (req.user.role === "admin") { const h = oid(req.query.hostel); return h ? { hostel: h } : {}; }
  return { hostel: oid(req.user.hostel) };
};
const hostelOf = (req) => (req.user.role === "admin" ? oid(req.body.hostel || req.query.hostel) : oid(req.user.hostel));
const noHostel = (req, res) => {
  if (req.user.role !== "admin" && !req.user.hostel) { res.status(403).json({ message: "Your account is not linked to a hostel. Please contact the admin." }); return true; }
  return false;
};
const istToday = () => new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10);
const istStart = (d) => new Date(d + "T00:00:00+05:30");
const istEnd = (d) => new Date(d + "T23:59:59.999+05:30");
const validDay = (d) => /^\d{4}-\d{2}-\d{2}$/.test(String(d || "")) && !isNaN(istStart(d));
const months6 = () => {
  const n = new Date(Date.now() + 330 * 60000);
  const y = n.getUTCFullYear(), m = n.getUTCMonth(), out = [];
  for (let i = 5; i >= 0; i--) {
    let mm = m - i, yy = y;
    while (mm < 0) { mm += 12; yy--; }
    out.push({ key: yy + "-" + String(mm + 1).padStart(2, "0"), label: new Date(Date.UTC(yy, mm, 15)).toLocaleDateString("en-IN", { month: "short", year: "2-digit", timeZone: "UTC" }) });
  }
  return out;
};
const paging = (req) => {
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 20));
  const page = Math.max(1, parseInt(req.query.page) || 1);
  return { limit, page, skip: (page - 1) * limit };
};
const notifyWardens = async (hostelId, title, message, link) => {
  try {
    const ws = await User.find({ role: "warden", hostel: hostelId }).select("_id").lean();
    for (const w of ws) await createNotification({ userId: w._id, title, message, type: "general", link });
  } catch (e) {}
};
module.exports = { oid, sameId, scope, hostelOf, noHostel, istToday, istStart, istEnd, validDay, months6, paging, notifyWardens, createNotification };
