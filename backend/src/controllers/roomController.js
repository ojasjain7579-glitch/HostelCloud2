const fs = require("fs");
const path = require("path");
const Room = require("../models/Room");
const RoomRequest = require("../models/RoomRequest");
const User = require("../models/User");
const { createNotification } = require("./notificationController");
const { KYC_DIR } = require("../middleware/upload");

const removeUploadedFile = (file) => {
  if (file && file.path) fs.unlink(file.path, () => {});
};

const jwt = require("jsonwebtoken");

const sameId = (a, b) => !!a && !!b && String(a._id || a) === String(b._id || b);

// Hostel filter for the logged-in user: admin sees all (or ?hostel=), others only their own hostel
const hostelFilter = (req) => {
  if (req.user.role === "admin") return req.query.hostel ? { hostel: req.query.hostel } : {};
  return { hostel: req.user.hostel };
};

// Admin can manage anything; warden only records of their own hostel
const canManage = (req, doc) => req.user.role === "admin" || sameId(doc.hostel, req.user.hostel);

const noHostel = (req, res) => {
  if (req.user.role !== "admin" && !req.user.hostel) {
    res.status(403).json({ message: "Your account is not linked to a hostel. Please contact the admin." });
    return true;
  }
  return false;
};
const getRooms = async (req, res) => {
  try {
        let filter = null;
    const auth = req.headers.authorization;
    if (auth && auth.startsWith("Bearer")) {
      try {
        const u = await User.findById(jwt.verify(auth.split(" ")[1], process.env.JWT_SECRET).id).select("role hostel");
        if (u) {
          if (u.role === "admin") filter = req.query.hostel ? { hostel: req.query.hostel } : {};
          else filter = { hostel: u.hostel || null };
        }
      } catch (e) {}
    }
    if (!filter && req.query.hostel) filter = { hostel: req.query.hostel };
    if (!filter) return res.status(400).json({ message: "Hostel is required" });
    const rooms = await Room.find(filter).sort({ roomNumber: 1 });
    res.status(200).json(rooms);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getRoomById = async (req, res) => {
  try {
    const room = await Room.findById(req.params.id).populate("students", "name email");
    if (!room) return res.status(404).json({ message: "Room not found" });
    res.status(200).json(room);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const BASIC_FAC = ["WiFi", "Study Table", "Study Chair", "Bed with Mattress", "Cupboard", "Attached Bathroom", "Ceiling Fan", "LED Lights", "24x7 Water", "RO Drinking Water", "Geyser (Hot Water)", "Power Backup", "Laundry Access", "CCTV Corridor"];
const PREMIUM_RENT = 7000;

const createRoom = async (req, res) => {
  try {
    const { roomNumber, floor, type, capacity, rent, facilities } = req.body;
        if (noHostel(req, res)) return;
    const hostelId = req.user.role === "admin" ? req.body.hostel : req.user.hostel;
    if (!hostelId) return res.status(400).json({ message: "Hostel is required" });
    const exists = await Room.findOne({ roomNumber, hostel: hostelId });
    if (exists) return res.status(400).json({ message: "Room number already exists" });
    let facs = Array.isArray(facilities) ? facilities.filter(Boolean) : [];
    if (facs.length === 0) { facs = BASIC_FAC.slice(); if (Number(rent) >= PREMIUM_RENT) facs.push("AC", "Balcony"); }
    const room = await Room.create({ hostel: hostelId, roomNumber, floor, type, capacity, rent, facilities: facs });
    res.status(201).json(room);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createRoomRequest = async (req, res) => {
  try {
    const { roomId, message, reason } = req.body;
    const aadharNumber = String(req.body.aadharNumber || "").replace(/\s+/g, "");
    const studentId = req.user._id;

    if (!req.user.isVerified) {
      removeUploadedFile(req.file);
      return res.status(403).json({ message: "Please verify your email and mobile number before requesting a room" });
    }

    if (!reason || !reason.trim()) {
      removeUploadedFile(req.file);
      return res.status(400).json({ message: "Please give a reason for your request" });
    }
    if (!/^\d{12}$/.test(aadharNumber)) {
      removeUploadedFile(req.file);
      return res.status(400).json({ message: "Aadhar number must be exactly 12 digits" });
    }
    if (!req.file) {
      return res.status(400).json({ message: "Please upload an image of your Aadhar card" });
    }

    // HC-PARENT
    const parentPhone = String(req.body.parentPhone || "").replace(/\D/g, "");
    const college = String(req.body.college || "").trim();
    const course = String(req.body.course || "").trim();
    if (!/^\d{10}$/.test(parentPhone)) { removeUploadedFile(req.file); return res.status(400).json({ message: "Parents mobile number must be exactly 10 digits" }); }
    if (!college) { removeUploadedFile(req.file); return res.status(400).json({ message: "Please enter your college or coaching name" }); }
    const room = await Room.findById(roomId);
    if (!room) {
      removeUploadedFile(req.file);
      return res.status(404).json({ message: "Room not found" });
    }
    if (room.occupied >= room.capacity) {
      removeUploadedFile(req.file);
      return res.status(400).json({ message: "Room is already full" });
    }

        if (!sameId(room.hostel, req.user.hostel)) {
      removeUploadedFile(req.file);
      return res.status(403).json({ message: "This room belongs to a different hostel" });
    }
    const existingRequest = await RoomRequest.findOne({ student: studentId, status: "pending" });
    if (existingRequest) {
      removeUploadedFile(req.file);
      return res.status(400).json({ message: "You already have a pending request" });
    }

    const request = await RoomRequest.create({
      student: studentId,
      room: roomId,
      message: message || "",
      reason: reason.trim(),
      aadharNumber,
      aadharImage: req.file.filename,
      parentPhone,
      college,
      course,
      hostel: room.hostel,
    });
    await User.findByIdAndUpdate(req.user._id, { parentPhone, college, course });
    const populated = await request.populate("room student", "roomNumber type rent name email");
    res.status(201).json(populated);
  } catch (error) {
    removeUploadedFile(req.file);
    res.status(500).json({ message: error.message });
  }
};

const getRoomRequests = async (req, res) => {
  try {
    const requests = await RoomRequest.find(hostelFilter(req))
      .populate("student", "name email phone parentPhone college course")
      .populate("room", "roomNumber type rent floor")
      .sort({ createdAt: -1 });
    res.status(200).json(requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getMyRoomRequests = async (req, res) => {
  try {
    const requests = await RoomRequest.find({ student: req.user._id })
      .populate("room", "roomNumber type rent floor")
      .sort({ createdAt: -1 });
    res.status(200).json(requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Warden/admin only (enforced in the route): sends the Aadhar image file
const getKycImage = async (req, res) => {
  try {
    const request = await RoomRequest.findById(req.params.id);
        if (request && !canManage(req, request)) {
      return res.status(403).json({ message: "This request belongs to a different hostel" });
    }
    if (!request || !request.aadharImage) {
      return res.status(404).json({ message: "No Aadhar image found for this request" });
    }
    const filePath = path.join(KYC_DIR, path.basename(request.aadharImage));
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ message: "Image file is missing on the server" });
    }
    res.sendFile(filePath);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateRoomRequest = async (req, res) => {
  try {
    const { status, wardenNote } = req.body;
    const request = await RoomRequest.findById(req.params.id).populate("room");

    if (!request) return res.status(404).json({ message: "Request not found" });
    if (!canManage(req, request)) return res.status(403).json({ message: "This request belongs to a different hostel" });
    if (request.status !== "pending") {
      return res.status(400).json({ message: "Request already processed" });
    }

    if (status === "approved") {
      const room = await Room.findById(request.room._id);
      if (room.occupied >= room.capacity) {
        return res.status(400).json({ message: "Room is already full" });
      }
      room.occupied += 1;
      room.students.push(request.student);
      await room.save();
      await User.findByIdAndUpdate(request.student, { roomNumber: room.roomNumber });
      // HC-MOVE: leave any other room first, so the student is never in two rooms
      const olds = await Room.find({ students: request.student, _id: { $ne: room._id } });
      for (const o of olds) { o.students = o.students.filter((id) => String(id) !== String(request.student)); o.occupied = o.students.length; await o.save(); }
    }

    request.status = status;
    request.wardenNote = wardenNote || "";
    await request.save();

    await createNotification({
      userId: request.student,
      title: status === "approved" ? "Room Request Approved!" : "Room Request Rejected",
      message: status === "approved"
        ? `Your request for Room ${request.room.roomNumber} has been approved.`
        : `Your request for Room ${request.room.roomNumber} was rejected.${wardenNote ? " Note: " + wardenNote : ""}`,
      type: "room",
      link: status === "approved" ? "/student/my-room" : "/student/rooms",
    });

    const populated = await request.populate("student", "name email phone");
    res.status(200).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getAllottedStudents = async (req, res) => {
  try {
    const rooms = await Room.find({ ...hostelFilter(req), occupied: { $gt: 0 } })
      .populate("students", "name email phone roomNumber parentPhone college course")
      .sort({ roomNumber: 1 })
      .lean();
    const ids = [];
    rooms.forEach((r) => (r.students || []).forEach((s) => { if (s) ids.push(s._id); }));
    const reqs = await RoomRequest.find({ student: { $in: ids } }).sort({ createdAt: -1 }).select("student aadharNumber parentPhone college course").lean();
    const map = {};
    reqs.forEach((q) => {
      const k = String(q.student);
      const m = map[k] || (map[k] = { aadharNumber: "", parentPhone: "", college: "", course: "" });
      ["aadharNumber", "parentPhone", "college", "course"].forEach((f) => { if (!m[f] && q[f]) m[f] = q[f]; });
    });
    rooms.forEach((r) => {
      r.students = (r.students || []).filter(Boolean).map((s) => {
        const m = map[String(s._id)] || {};
        return { ...s, parentPhone: s.parentPhone || m.parentPhone || "", college: s.college || m.college || "", course: s.course || m.course || "", aadharNumber: m.aadharNumber || "" };
      });
    });
    res.status(200).json(rooms);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Warden/admin only: sends the student's uploaded Aadhar image
const getStudentAadhar = async (req, res) => {
  try {
    const student = await User.findById(req.params.studentId);
    if (!student || student.role !== "student") return res.status(404).json({ message: "Student not found" });
    if (!canManage(req, student)) return res.status(403).json({ message: "This student belongs to a different hostel" });
    const rqs = await RoomRequest.find({ student: student._id, aadharImage: { $exists: true, $nin: ["", null] } }).sort({ createdAt: -1 });
    if (!rqs.length) return res.status(404).json({ message: "This student has no Aadhar upload on record. They were allotted without a room request." });
    for (const rq of rqs) {
      const fp = path.join(KYC_DIR, path.basename(rq.aadharImage));
      if (fs.existsSync(fp)) return res.sendFile(fp);
    }
    return res.status(404).json({ message: "Aadhar is on record but the image file is missing on the server." });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateStudentDetails = async (req, res) => {
  try {
    const student = await User.findById(req.params.studentId);
    if (!student || student.role !== "student") return res.status(404).json({ message: "Student not found" });
    if (!canManage(req, student)) return res.status(403).json({ message: "This student belongs to a different hostel" });
    const parentPhone = String(req.body.parentPhone || "").replace(/\D/g, "");
    if (parentPhone && !/^\d{10}$/.test(parentPhone)) return res.status(400).json({ message: "Parents mobile number must be exactly 10 digits" });
    student.parentPhone = parentPhone;
    student.college = String(req.body.college || "").trim();
    student.course = String(req.body.course || "").trim();
    await student.save();
    res.status(200).json({ message: "Details saved", parentPhone: student.parentPhone, college: student.college, course: student.course });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const removeStudentFromRoom = async (req, res) => {
  try {
    const student = await User.findById(req.params.studentId);
    if (!student) return res.status(404).json({ message: "Student not found" });
    if (student.role && student.role !== "student") {
      return res.status(400).json({ message: "Only student accounts can be removed here" });
    }
    if (!canManage(req, student)) return res.status(403).json({ message: "This student belongs to a different hostel" });

    const Payment = require("../models/Payment");
    const PendingSignup = require("../models/PendingSignup");
    const sid = student._id;
    const name = student.name;
    const oldRoomNumber = student.roomNumber || "";

    // 1. Room(s) se nikalo aur occupied sahi karo
    const or = [{ students: sid }];
    if (student.roomNumber) or.push({ roomNumber: student.roomNumber, hostel: student.hostel });
    const rooms = await Room.find({ $or: or });
    for (const room of rooms) {
      room.students = room.students.filter((id) => String(id) !== String(sid));
      room.occupied = room.students.length;
      await room.save();
    }

    // 2. Payment history rakho, bas student ka snapshot save karo
    await Payment.updateMany({ student: sid }, { $set: { studentInfo: { name: student.name, email: student.email, phone: student.phone, roomNumber: oldRoomNumber } } });

    // 3. Student ke personal records hatao (jin models mein User ka ref hai)
    const personal = ["Notification", "Otp", "RoomInvite", "RoomRequest", "Visitor", "Complaint", "Moment", "MessSubscription", "Leave", "Fine"];
    for (const n of personal) {
      let M;
      try { M = require("../models/" + n); } catch (e) { continue; }
      const paths = [];
      M.schema.eachPath((p, t) => { if (t.options && t.options.ref === "User") paths.push(p); });
      for (const p of paths) {
        const q = {};
        q[p] = sid;
        await M.deleteMany(q);
      }
    }

    // 4. Pending signup (wahi email/mobile)
    const or2 = [];
    if (student.email) or2.push({ email: student.email });
    if (student.phone) or2.push({ phone: student.phone });
    if (or2.length) await PendingSignup.deleteMany({ $or: or2 });

    // 5. Account hamesha ke liye delete
    await User.deleteOne({ _id: sid });

    res.status(200).json({ message: name + " removed" + (oldRoomNumber ? " from Room " + oldRoomNumber : "") + " and account deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateRoom = async (req, res) => {
  try {
    const { floor, type, capacity, rent, facilities } = req.body;
    const room = await Room.findById(req.params.id);
    if (!room) return res.status(404).json({ message: "Room not found" });

        if (!canManage(req, room)) return res.status(403).json({ message: "This room belongs to a different hostel" });
    if (capacity !== undefined && Number(capacity) < room.occupied) {
      return res.status(400).json({ message: `Cannot set capacity below current occupancy (${room.occupied})` });
    }

    if (floor !== undefined) room.floor = floor;
    if (type !== undefined) room.type = type;
    if (capacity !== undefined) room.capacity = capacity;
    if (rent !== undefined) room.rent = rent;
    if (facilities !== undefined) room.facilities = facilities;

    await room.save();
    res.status(200).json(room);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteRoom = async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);
    if (!room) return res.status(404).json({ message: "Room not found" });
        if (!canManage(req, room)) return res.status(403).json({ message: "This room belongs to a different hostel" });
    if (room.occupied > 0) {
      return res.status(400).json({ message: "Cannot delete a room that has students allotted" });
    }
    await room.deleteOne();
    res.status(200).json({ message: `Room ${room.roomNumber} deleted` });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const { ROOMS_DIR } = require("../middleware/uploadRoom");

const dropFiles = (files) => {
  (files || []).forEach((f) => require("fs").unlink(f.path, () => {}));
};

// Warden/admin: add photos to a room (max 12 per room)
const addRoomImages = async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);
    if (!room) {
      dropFiles(req.files);
      return res.status(404).json({ message: "Room not found" });
    }
        if (!canManage(req, room)) { dropFiles(req.files); return res.status(403).json({ message: "This room belongs to a different hostel" }); }
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: "Please choose at least one photo" });
    }
    if (room.images.length + req.files.length > 12) {
      dropFiles(req.files);
      return res.status(400).json({ message: "A room can have at most 12 photos" });
    }
    req.files.forEach((f) => room.images.push(f.filename));
    await room.save();
    res.status(200).json(room);
  } catch (error) {
    dropFiles(req.files);
    res.status(500).json({ message: error.message });
  }
};

// Warden/admin: delete one photo from a room
const removeRoomImage = async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);
    if (!room) return res.status(404).json({ message: "Room not found" });
        if (!canManage(req, room)) return res.status(403).json({ message: "This room belongs to a different hostel" });
    const name = require("path").basename(req.params.filename);
    if (!room.images.includes(name)) {
      return res.status(404).json({ message: "Photo not found on this room" });
    }
    room.images = room.images.filter((i) => i !== name);
    await room.save();
    require("fs").unlink(require("path").join(ROOMS_DIR, name), () => {});
    res.status(200).json(room);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  addRoomImages,
  removeRoomImage,
  getRooms,
  getRoomById,
  createRoom,
  updateRoom,
  deleteRoom,
  createRoomRequest,
  getRoomRequests,
  getMyRoomRequests,
  getKycImage,
  updateRoomRequest,
  getAllottedStudents,
  removeStudentFromRoom,
  updateStudentDetails,
  getStudentAadhar,
};




