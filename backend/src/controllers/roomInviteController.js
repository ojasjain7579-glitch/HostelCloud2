const RoomInvite = require("../models/RoomInvite");
const Room = require("../models/Room");
const User = require("../models/User");
const RoomRequest = require("../models/RoomRequest");
const { createNotification } = require("./notificationController");

const has = (Model, p) => !!Model.schema.path(p);
const sid = (v) => (v && v._id ? String(v._id) : v ? String(v) : "");

// A warden only works inside their own hostel (only when the data has hostels)
const scopeOf = (req) =>
  req.user.role === "warden" && has(User, "hostel") && req.user.hostel ? sid(req.user.hostel) : "";

// Warden/admin: every student, with the room they are in right now
const getEligibleStudents = async (req, res) => {
  try {
    const scope = scopeOf(req);
    const filter = { role: "student" };
    if (scope) filter.hostel = scope;
    const students = await User.find(filter).select("name email phone roomNumber").sort({ name: 1 });
    res.status(200).json(students);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Warden/admin: offer a room (works for students with or without a room)
const createInvite = async (req, res) => {
  try {
    const { studentId, roomId, wardenNote } = req.body;
    const scope = scopeOf(req);

    const student = await User.findById(studentId);
    if (!student || student.role !== "student") {
      return res.status(404).json({ message: "Student not found" });
    }
    if (scope && sid(student.hostel) !== scope) {
      return res.status(403).json({ message: "This student belongs to another hostel" });
    }

    const room = await Room.findById(roomId);
    if (!room) return res.status(404).json({ message: "Room not found" });
    if (scope && has(Room, "hostel") && sid(room.hostel) !== scope) {
      return res.status(403).json({ message: "This room belongs to another hostel" });
    }
    if (has(Room, "hostel") && has(User, "hostel") && room.hostel && student.hostel && sid(room.hostel) !== sid(student.hostel)) {
      return res.status(400).json({ message: "Student and room are in different hostels" });
    }
    if (room.occupied >= room.capacity) {
      return res.status(400).json({ message: "Room is already full" });
    }

    const sameRoom =
      (room.students || []).some((id) => String(id) === String(student._id)) ||
      (student.roomNumber && student.roomNumber === room.roomNumber);
    if (sameRoom) {
      return res.status(400).json({ message: "This student is already in that room" });
    }

    const existing = await RoomInvite.findOne({ student: studentId, status: "pending" });
    if (existing) {
      return res.status(400).json({ message: "This student already has a pending offer" });
    }

    const doc = { student: studentId, room: roomId, wardenNote: wardenNote || "" };
    if (has(RoomInvite, "hostel")) {
      const h = room.hostel || student.hostel;
      if (h) doc.hostel = h;
    }
    const invite = await RoomInvite.create(doc);

    const moving = !!student.roomNumber;
    await createNotification({
      userId: studentId,
      title: moving ? "Room Change Offered" : "Room Offer Received",
      message: moving
        ? `Your warden offered you Room ${room.roomNumber} in place of Room ${student.roomNumber}. Open Room Offers to accept or decline.`
        : `You have been offered Room ${room.roomNumber}. Visit Room Offers to accept or decline.`,
      type: "room",
      link: "/student/room-offers",
    });

    const populated = await invite.populate([
      { path: "student", select: "name email phone roomNumber" },
      { path: "room", select: "roomNumber type rent floor" },
    ]);
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Warden/admin: all offers (a warden sees only their own hostel's students)
const getAllInvites = async (req, res) => {
  try {
    const scope = scopeOf(req);
    const filter = {};
    if (scope) {
      filter.student = { $in: await User.find({ role: "student", hostel: scope }).distinct("_id") };
    }
    const invites = await RoomInvite.find(filter)
      .populate("student", "name email phone roomNumber")
      .populate("room", "roomNumber type rent floor")
      .sort({ createdAt: -1 });
    res.status(200).json(invites);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Student: own offers
const getMyInvites = async (req, res) => {
  try {
    const invites = await RoomInvite.find({ student: req.user._id })
      .populate("room", "roomNumber type rent floor facilities")
      .sort({ createdAt: -1 });
    res.status(200).json(invites);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Student: accept (moves them) or decline
const respondInvite = async (req, res) => {
  try {
    const { status } = req.body;
    if (!["accepted", "declined"].includes(status)) {
      return res.status(400).json({ message: "Status must be accepted or declined" });
    }

    const invite = await RoomInvite.findById(req.params.id).populate("room");
    if (!invite) return res.status(404).json({ message: "Invite not found" });
    if (String(invite.student) !== String(req.user._id)) {
      return res.status(403).json({ message: "This invite is not for you" });
    }
    if (invite.status !== "pending") {
      return res.status(400).json({ message: "This invite was already responded to" });
    }
    if (!invite.room) {
      return res.status(404).json({ message: "The offered room no longer exists" });
    }

    let newRoomNumber = null;

    if (status === "accepted") {
      const room = invite.room;
      const student = await User.findById(req.user._id);

      if ((room.students || []).some((id) => String(id) === String(student._id))) {
        return res.status(400).json({ message: "You are already in this room" });
      }
      if (room.occupied >= room.capacity) {
        return res.status(400).json({ message: "Room is already full" });
      }

      // 1. Leave the old room(s): free the bed
      const oldRooms = await Room.find({ students: student._id, _id: { $ne: room._id } });
      const left = [];
      for (const old of oldRooms) {
        old.students = old.students.filter((id) => String(id) !== String(student._id));
        old.occupied = old.students.length; // HC-MOVE
        await old.save();
        left.push(old.roomNumber);
      }
      if (oldRooms.length === 0 && student.roomNumber && student.roomNumber !== room.roomNumber) {
        const f = { roomNumber: student.roomNumber };
        if (has(Room, "hostel") && room.hostel) f.hostel = room.hostel;
        const legacy = await Room.findOne(f);
        if (legacy && legacy.occupied > 0) {
          legacy.students = legacy.students.filter((id) => String(id) !== String(student._id));
          legacy.occupied = legacy.students.length;
          await legacy.save();
        }
        left.push(student.roomNumber);
      }
      const fromNumber = left[0] || student.roomNumber || "";

      // 2. Enter the new room
      room.students.push(student._id);
      room.occupied += 1;
      await room.save();
      await User.findByIdAndUpdate(student._id, { roomNumber: room.roomNumber });
      newRoomNumber = room.roomNumber;

      // 3. Keep the student's approved request pointing at the current room,
      //    so the dashboard and My Room show the new room
      try {
        const note = fromNumber
          ? `Moved from Room ${fromNumber} to Room ${room.roomNumber} (warden offer accepted)`
          : `Allotted Room ${room.roomNumber} (warden offer accepted)`;
        const approved = await RoomRequest.findOne({ student: student._id, status: "approved" }).sort({ createdAt: -1 });
        if (approved) {
          approved.room = room._id;
          approved.wardenNote = approved.wardenNote ? approved.wardenNote + " | " + note : note;
          await approved.save();
        } else {
          const rdoc = { student: student._id, room: room._id, status: "approved", reason: "Room offered by warden", wardenNote: note };
          if (has(RoomRequest, "hostel")) {
            const h = room.hostel || student.hostel;
            if (h) rdoc.hostel = h;
          }
          await RoomRequest.create(rdoc);
        }
      } catch (syncErr) {
        console.error("RoomRequest sync failed:", syncErr.message);
      }
    }

    try {
      const ws = await User.find({ role: "warden", hostel: invite.room.hostel }).select("_id");
      for (const w of ws) await createNotification({ userId: w._id, title: status === "accepted" ? "Room offer accepted" : "Room offer declined", message: (req.user.name || "A student") + " " + status + " the offer for Room " + invite.room.roomNumber + ".", type: "room", link: "/warden/room-allotment" });
    } catch (e) {}
    invite.status = status;
    await invite.save();

    res.status(200).json({ ...invite.toObject(), roomNumber: newRoomNumber });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getEligibleStudents, createInvite, getAllInvites, getMyInvites, respondInvite };
