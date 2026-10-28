const mongoose = require("mongoose");
const Hostel = require("../models/Hostel");
const Room = require("../models/Room");
const Moment = require("../models/Moment");
const path = require("path");
const fs = require("fs");
const { staffIds } = require("../services/hostelScope");
const { MOMENTS_DIR } = require("../middleware/momentsUpload");

// PUBLIC: list of active hostels with live bed / rent summary
exports.listHostels = async (req, res) => {
  try {
    const hostels = await Hostel.find({ isActive: true }).sort({ createdAt: 1 }).lean();
    const stats = await Room.aggregate([
      { $match: { hostel: { $in: hostels.map((h) => h._id) } } },
      {
        $group: {
          _id: "$hostel",
          totalRooms: { $sum: 1 },
          totalBeds: { $sum: "$capacity" },
          freeBeds: { $sum: { $max: [0, { $subtract: ["$capacity", "$occupied"] }] } },
          minRent: { $min: "$rent" },
          maxRent: { $max: "$rent" },
          cover: { $max: { $arrayElemAt: ["$images", 0] } },
        },
      },
    ]);
    const byId = {};
    stats.forEach((s) => (byId[String(s._id)] = s));

    res.json(
      hostels.map((h) => {
        const s = byId[String(h._id)] || {};
        return {
          _id: h._id,
          name: h.name,
          type: h.type,
          city: h.city,
          address: h.address,
          description: h.description,
          contactPhone: h.contactPhone,
          totalRooms: s.totalRooms || 0,
          totalBeds: s.totalBeds || 0,
          freeBeds: s.freeBeds || 0,
          minRent: s.minRent || 0,
          maxRent: s.maxRent || 0,
          cover: (h.images && h.images[0]) || s.cover || "",
        };
      })
    );
  } catch (err) {
    res.status(500).json({ message: "Could not load hostels" });
  }
};

// PUBLIC: one hostel + its rooms (students are never exposed)
exports.getHostel = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({ message: "Hostel not found" });
    }
    const hostel = await Hostel.findOne({ _id: id, isActive: true }).lean();
    if (!hostel) return res.status(404).json({ message: "Hostel not found" });

    const rooms = await Room.find({ hostel: id })
      .select("-students")
      .sort({ floor: 1, roomNumber: 1 })
      .lean({ virtuals: true });

    const summary = {
      totalRooms: rooms.length,
      totalBeds: rooms.reduce((a, r) => a + r.capacity, 0),
      freeBeds: rooms.reduce((a, r) => a + Math.max(0, r.capacity - r.occupied), 0),
      minRent: rooms.length ? Math.min(...rooms.map((r) => r.rent)) : 0,
      maxRent: rooms.length ? Math.max(...rooms.map((r) => r.rent)) : 0,
    };
    let moments = [];
    try {
      const ids = await staffIds(id);
      const ms = await Moment.find({ postedBy: { $in: ids } }).sort({ createdAt: -1 }).limit(12).lean();
      moments = ms.map((m) => ({
        _id: m._id, title: m.title, category: m.category, createdAt: m.createdAt,
        images: (m.images || []).slice(0, 6).map((f, i) => "/api/hostels/" + id + "/moments/" + m._id + "/image/" + i),
      }));
    } catch (e) { moments = []; }
    res.json({ hostel, summary, rooms, moments });
  } catch (err) {
    res.status(500).json({ message: "Could not load hostel" });
  }
};

// PUBLIC: one moment photo of this hostel
exports.getMomentPhoto = async (req, res) => {
  try {
    const { id, momentId, index } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id) || !mongoose.Types.ObjectId.isValid(momentId)) return res.status(404).json({ message: "Not found" });
    const ids = (await staffIds(id)).map(String);
    const m = await Moment.findById(momentId).lean();
    if (!m || !ids.includes(String(m.postedBy))) return res.status(404).json({ message: "Not found" });
    const f = (m.images || [])[Number(index)];
    if (!f) return res.status(404).json({ message: "Not found" });
    const p = path.join(MOMENTS_DIR, path.basename(f));
    if (!fs.existsSync(p)) return res.status(404).json({ message: "Not found" });
    res.sendFile(p);
  } catch (e) {
    res.status(500).json({ message: "Could not load photo" });
  }
};
