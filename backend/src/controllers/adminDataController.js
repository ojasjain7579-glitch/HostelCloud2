const User = require("../models/User");
const Room = require("../models/Room");
const Payment = require("../models/Payment");
const Complaint = require("../models/Complaint");
const Notice = require("../models/Notice");
const Hostel = require("../models/Hostel");
const { createNotification } = require("./notificationController");

const has = (Model, p) => !!Model.schema.path(p);
const withHostel = (q, Model) => (has(Model, "hostel") ? q.populate("hostel", "name city") : q);
const hostelFilter = (Model, req) => (req.query.hostel && has(Model, "hostel") ? { hostel: req.query.hostel } : {});
const idOf = (h) => (h && h._id ? String(h._id) : h ? String(h) : "");

const lateFeeFor = (p) => {
  if (p.status === "paid") return p.lateFee || 0;
  const due = new Date(p.dueDate);
  const now = new Date();
  if (now <= due) return 0;
  return Math.floor((now - due) / 86400000) * 100;
};

const getStudents = async (req, res) => {
  try {
    const q = User.find({ role: "student", ...hostelFilter(User, req) }).select("-password").sort({ createdAt: -1 });
    res.status(200).json(await withHostel(q, User));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getRooms = async (req, res) => {
  try {
    const q = Room.find(hostelFilter(Room, req)).sort({ roomNumber: 1 });
    res.status(200).json(await withHostel(q, Room));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getPayments = async (req, res) => {
  try {
    const q = Payment.find(hostelFilter(Payment, req)).populate("student", "name email roomNumber").sort({ dueDate: -1 });
    const list = await withHostel(q, Payment);
    const now = new Date();
    const payments = list.map((p) => {
      const o = p.toObject();
      const lateFee = lateFeeFor(o);
      const overdue = o.status !== "paid" && new Date(o.dueDate) < now;
      return { ...o, lateFee, effectiveStatus: o.status === "paid" ? "paid" : overdue ? "overdue" : "pending" };
    });
    const totals = { collected: 0, pending: 0, overdue: 0, count: payments.length };
    payments.forEach((p) => {
      if (p.effectiveStatus === "paid") totals.collected += (p.amount || 0) + (p.lateFee || 0);
      else if (p.effectiveStatus === "overdue") totals.overdue += (p.amount || 0) + (p.lateFee || 0);
      else totals.pending += p.amount || 0;
    });
    res.status(200).json({ payments, totals });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getComplaints = async (req, res) => {
  try {
    const q = Complaint.find(hostelFilter(Complaint, req)).populate("student", "name email roomNumber").sort({ createdAt: -1 });
    res.status(200).json(await withHostel(q, Complaint));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getReports = async (req, res) => {
  try {
    const [hostels, rooms, students, payments, complaints] = await Promise.all([
      Hostel.find().select("name city").lean(),
      Room.find().select("hostel capacity occupied").lean(),
      User.find({ role: "student" }).select("hostel").lean(),
      Payment.find().lean(),
      Complaint.find().select("hostel status").lean(),
    ]);
    const rows = new Map();
    const row = (key, name, city) => {
      if (!rows.has(key)) {
        rows.set(key, { id: key, name, city, rooms: 0, beds: 0, occupied: 0, students: 0, collected: 0, pending: 0, complaints: 0, resolved: 0 });
      }
      return rows.get(key);
    };
    hostels.forEach((h) => row(String(h._id), h.name, h.city || ""));
    const get = (doc) => {
      const k = idOf(doc.hostel) || "none";
      return row(k, k === "none" ? "Unassigned" : "Removed hostel", "");
    };
    rooms.forEach((r) => { const o = get(r); o.rooms += 1; o.beds += r.capacity || 0; o.occupied += r.occupied || 0; });
    students.forEach((s) => { get(s).students += 1; });
    payments.forEach((p) => {
      const o = get(p);
      if (p.status === "paid") o.collected += (p.amount || 0) + (p.lateFee || 0);
      else o.pending += (p.amount || 0) + lateFeeFor(p);
    });
    complaints.forEach((c) => { const o = get(c); o.complaints += 1; if (c.status === "resolved") o.resolved += 1; });
    const list = Array.from(rows.values());
    const totals = list.reduce(
      (a, o) => ({
        rooms: a.rooms + o.rooms, beds: a.beds + o.beds, occupied: a.occupied + o.occupied,
        students: a.students + o.students, collected: a.collected + o.collected, pending: a.pending + o.pending,
        complaints: a.complaints + o.complaints, resolved: a.resolved + o.resolved,
      }),
      { rooms: 0, beds: 0, occupied: 0, students: 0, collected: 0, pending: 0, complaints: 0, resolved: 0 }
    );
    res.status(200).json({ totals, hostels: list });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getAnnouncements = async (req, res) => {
  try {
    const q = Notice.find().populate("postedBy", "name").sort({ createdAt: -1 }).limit(100);
    res.status(200).json(await withHostel(q, Notice));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createAnnouncement = async (req, res) => {
  try {
    const { title, message, priority, hostel } = req.body;
    if (!title || !title.trim() || !message || !message.trim()) {
      return res.status(400).json({ message: "Title and message are required" });
    }
    const prio = ["info", "important", "urgent"].includes(priority) ? priority : "info";
    const scoped = has(Notice, "hostel");
    let targets = [null];
    if (scoped) {
      if (hostel) targets = [hostel];
      else {
        const all = await Hostel.find().select("_id");
        targets = all.length ? all.map((h) => h._id) : [null];
      }
    }
    let notified = 0;
    for (const hid of targets) {
      const doc = { title: title.trim(), message: message.trim(), priority: prio, postedBy: req.user._id };
      if (scoped && hid) doc.hostel = hid;
      await Notice.create(doc);
      const sFilter = { role: "student" };
      if (has(User, "hostel") && hid) sFilter.hostel = hid;
      const students = await User.find(sFilter).select("_id");
      await Promise.all(
        students.map((s) =>
          createNotification({ userId: s._id, title: "New Notice", message: title.trim(), type: "notice", link: "/student/notice-board" })
        )
      );
      notified += students.length;
    }
    res.status(201).json({ message: `Posted to ${targets.length} hostel(s), ${notified} student(s) notified`, notified });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteAnnouncement = async (req, res) => {
  try {
    const n = await Notice.findByIdAndDelete(req.params.id);
    if (!n) return res.status(404).json({ message: "Notice not found" });
    res.status(200).json({ message: "Notice deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getStudents, getRooms, getPayments, getComplaints, getReports,
  getAnnouncements, createAnnouncement, deleteAnnouncement,
};
