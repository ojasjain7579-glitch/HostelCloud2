const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/authMiddleware");
const { uploadRoomImages } = require("../middleware/uploadRoom");
const {
  getRooms,
  getRoomById,
  createRoom,
  updateRoom,
  deleteRoom,
  getAllottedStudents,
  removeStudentFromRoom,
  updateStudentDetails,
  getStudentAadhar,
  addRoomImages,
  removeRoomImage,
} = require("../controllers/roomController");

router.get("/", getRooms);
﻿// HC-KYC: student KYC + guardian details, warden view/upload
const _mu = require("multer");
const _fs = require("fs");
const _path = require("path");
const _User = require("../models/User");
const _RR = require("../models/RoomRequest");
const _Room = require("../models/Room");
const _KYC = _path.resolve(__dirname, "../../uploads/kyc");
try { _fs.mkdirSync(_KYC, { recursive: true }); } catch (e) {}
const _up = _mu({
  storage: _mu.diskStorage({
    destination: (q, f, cb) => cb(null, _KYC),
    filename: (q, f, cb) => cb(null, Date.now() + "-" + Math.random().toString(16).slice(2, 10) + (f.mimetype === "image/png" ? ".png" : f.mimetype === "image/webp" ? ".webp" : ".jpg")),
  }),
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (q, f, cb) => cb(null, ["image/jpeg", "image/png", "image/webp"].includes(f.mimetype)),
}).single("aadharImage");
const _upload = (req, res, next) => _up(req, res, (err) => {
  if (err) return res.status(400).json({ message: err.code === "LIMIT_FILE_SIZE" ? "Image must be 2 MB or smaller" : err.message });
  next();
});
const _drop = (f) => { if (f && f.path) _fs.unlink(f.path, () => {}); };
const _same = (a, b) => !!a && !!b && String(a._id || a) === String(b._id || b);

const _findAadhar = async (uid) => {
  const u = await _User.collection.findOne({ _id: uid }, { projection: { aadharImage: 1 } });
  const names = [];
  if (u && u.aadharImage) names.push(u.aadharImage);
  const rqs = await _RR.find({ student: uid, aadharImage: { $exists: true, $nin: ["", null] } }).sort({ createdAt: -1 }).select("aadharImage").lean();
  rqs.forEach((r) => names.push(r.aadharImage));
  for (const n of names) {
    const p = _path.join(_KYC, _path.basename(n));
    if (_fs.existsSync(p)) return p;
  }
  return null;
};

const _saveKyc = async (uid, body, file) => {
  const set = {};
  if (body.aadharNumber !== undefined) {
    const a = String(body.aadharNumber).replace(/\s+/g, "");
    if (a && !/^\d{12}$/.test(a)) return { code: 400, message: "Aadhar number must be exactly 12 digits" };
    if (a) set.aadharNumber = a;
  }
  if (body.parentPhone !== undefined) {
    const p = String(body.parentPhone).replace(/\D/g, "");
    if (p && !/^\d{10}$/.test(p)) return { code: 400, message: "Parents mobile number must be exactly 10 digits" };
    set.parentPhone = p;
  }
  if (body.college !== undefined) set.college = String(body.college).trim();
  if (body.course !== undefined) set.course = String(body.course).trim();
  if (file) set.aadharImage = file.filename;
  if (!Object.keys(set).length) return { code: 400, message: "Nothing to save" };
  await _User.collection.updateOne({ _id: uid }, { $set: set });
  return { code: 200, message: "Saved" };
};

router.get("/my-kyc", protect, authorize("student"), async (req, res) => {
  try {
    const u = await _User.collection.findOne({ _id: req.user._id }, { projection: { aadharNumber: 1, parentPhone: 1, college: 1, course: 1 } });
    const rq = await _RR.findOne({ student: req.user._id, aadharNumber: { $nin: ["", null] } }).sort({ createdAt: -1 }).select("aadharNumber").lean();
    const file = await _findAadhar(req.user._id);
    res.json({ aadharNumber: (u && u.aadharNumber) || (rq && rq.aadharNumber) || "", parentPhone: (u && u.parentPhone) || "", college: (u && u.college) || "", course: (u && u.course) || "", hasImage: !!file });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.get("/my-kyc/image", protect, authorize("student"), async (req, res) => {
  try {
    const p = await _findAadhar(req.user._id);
    if (!p) return res.status(404).json({ message: "You have not uploaded an Aadhar image yet" });
    res.sendFile(p);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.post("/my-kyc", protect, authorize("student"), _upload, async (req, res) => {
  try {
    const r = await _saveKyc(req.user._id, req.body || {}, req.file);
    if (r.code !== 200) _drop(req.file);
    res.status(r.code).json({ message: r.message });
  } catch (e) { _drop(req.file); res.status(500).json({ message: e.message }); }
});

router.post("/kyc-update/:studentId", protect, authorize("warden", "admin"), _upload, async (req, res) => {
  try {
    const s = await _User.findById(req.params.studentId).select("role hostel");
    if (!s || s.role !== "student") { _drop(req.file); return res.status(404).json({ message: "Student not found" }); }
    if (req.user.role !== "admin" && !_same(s.hostel, req.user.hostel)) { _drop(req.file); return res.status(403).json({ message: "This student belongs to a different hostel" }); }
    const r = await _saveKyc(s._id, req.body || {}, req.file);
    if (r.code !== 200) _drop(req.file);
    res.status(r.code).json({ message: r.message });
  } catch (e) { _drop(req.file); res.status(500).json({ message: e.message }); }
});

router.get("/aadhar-file/:studentId", protect, authorize("warden", "admin"), async (req, res) => {
  try {
    const s = await _User.findById(req.params.studentId).select("role hostel");
    if (!s || s.role !== "student") return res.status(404).json({ message: "Student not found" });
    if (req.user.role !== "admin" && !_same(s.hostel, req.user.hostel)) return res.status(403).json({ message: "This student belongs to a different hostel" });
    const p = await _findAadhar(s._id);
    if (!p) return res.status(404).json({ message: "No Aadhar image uploaded yet. Ask the student to upload it from their profile, or upload it here." });
    res.sendFile(p);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.get("/students-full", protect, authorize("warden", "admin"), async (req, res) => {
  try {
    const f = req.user.role === "admin" ? (req.query.hostel ? { hostel: req.query.hostel } : {}) : { hostel: req.user.hostel };
    const rooms = await _Room.find({ ...f, occupied: { $gt: 0 } }).sort({ roomNumber: 1 }).lean();
    const ids = [];
    rooms.forEach((r) => (r.students || []).forEach((i) => ids.push(i)));
    const users = await _User.collection.find({ _id: { $in: ids } }, { projection: { password: 0 } }).toArray();
    const rqs = await _RR.find({ student: { $in: ids } }).sort({ createdAt: -1 }).select("student aadharNumber aadharImage").lean();
    const byU = {}; users.forEach((u) => { byU[String(u._id)] = u; });
    const byR = {};
    rqs.forEach((q) => {
      const m = byR[String(q.student)] || (byR[String(q.student)] = { aadharNumber: "", files: [] });
      if (!m.aadharNumber && q.aadharNumber) m.aadharNumber = q.aadharNumber;
      if (q.aadharImage) m.files.push(q.aadharImage);
    });
    const out = rooms.map((r) => ({
      _id: r._id, roomNumber: r.roomNumber, type: r.type, capacity: r.capacity, occupied: r.occupied,
      students: (r.students || []).map((id) => {
        const u = byU[String(id)]; if (!u) return null;
        const m = byR[String(id)] || { aadharNumber: "", files: [] };
        const names = (u.aadharImage ? [u.aadharImage] : []).concat(m.files);
        const hasAadhar = names.some((n) => _fs.existsSync(_path.join(_KYC, _path.basename(n))));
        return { _id: u._id, name: u.name, email: u.email, phone: u.phone || "", parentPhone: u.parentPhone || "", college: u.college || "", course: u.course || "", aadharNumber: u.aadharNumber || m.aadharNumber || "", hasAadhar };
      }).filter(Boolean),
    }));
    res.json(out);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.get("/allotted-students", protect, authorize("warden", "admin"), getAllottedStudents);
router.get("/student-aadhar/:studentId", protect, authorize("warden", "admin"), getStudentAadhar);
router.put("/student-details/:studentId", protect, authorize("warden", "admin"), updateStudentDetails);
router.delete("/remove-student/:studentId", protect, authorize("warden", "admin"), removeStudentFromRoom);
router.post("/:id/images", protect, authorize("warden", "admin"), uploadRoomImages, addRoomImages);
router.delete("/:id/images/:filename", protect, authorize("warden", "admin"), removeRoomImage);
router.get(
  "/:id",
  protect,
  async (req, res, next) => {
    try {
      const r = await require("../models/Room").findById(req.params.id).select("hostel");
      if (!r) return res.status(404).json({ message: "Room not found" });
      if (req.user.role !== "admin" && String(r.hostel) !== String(req.user.hostel)) {
        return res.status(403).json({ message: "This room belongs to a different hostel" });
      }
      next();
    } catch (e) {
      res.status(404).json({ message: "Room not found" });
    }
  },
  getRoomById
);
router.post("/", protect, authorize("warden", "admin"), createRoom);
router.put("/:id", protect, authorize("warden", "admin"), updateRoom);
router.delete("/:id", protect, authorize("warden", "admin"), deleteRoom);

module.exports = router;



