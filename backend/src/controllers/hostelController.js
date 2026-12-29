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
    const filter = { isActive: true, verificationStatus: { $in: ["approved", null] } };
    const q = String(req.query.q || "").trim().slice(0, 60);
    if (q) {
      const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      filter.$or = [{ name: rx }, { city: rx }, { locality: rx }, { address: rx }, { pincode: rx }];
    }
    if (["boys", "girls", "coed"].includes(req.query.type)) filter.type = req.query.type;
    const hostels = await Hostel.find(filter).sort({ createdAt: 1 }).limit(60).lean();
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
          locality: h.locality,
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


// ---------- V2 discovery: state / city based hostel finder ----------
const escRx = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const exactRx = (s) => new RegExp("^\\s*" + escRx(String(s).trim()) + "\\s*$", "i");
const publicFilter = () => ({ isActive: true, verificationStatus: { $in: ["approved", null] } });

async function decorateHostels(hostels) {
  if (!hostels.length) return [];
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
  return hostels.map((h) => {
    const s = byId[String(h._id)] || {};
    return {
      _id: h._id,
      name: h.name,
      type: h.type,
      city: h.city,
      state: h.state,
      locality: h.locality,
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
  });
}

// PUBLIC: hostels for a state/city. mode tells the page what happened:
// city | state | search | state-fallback | random-fallback | featured
exports.discoverHostels = async (req, res) => {
  try {
    const state = String(req.query.state || "").trim().slice(0, 60);
    const city = String(req.query.city || "").trim().slice(0, 60);
    const q = String(req.query.q || "").trim().slice(0, 60);
    const base = publicFilter();
    if (["boys", "girls", "coed"].includes(req.query.type)) base.type = req.query.type;
    const FAC = { wifi: /wi-?fi|internet/i, mess: /mess|food|meal/i, ac: /\bac\b|air.?condition|cooler/i, laundry: /laundry|washing/i, cctv: /cctv|camera|security/i, power: /power|backup|inverter/i };
    const facs = String(req.query.fac || "").split(",").map((s) => s.trim().toLowerCase()).filter((k) => FAC[k]);
    if (facs.length) {
      base.$and = facs.map((k) => k === "mess"
        ? { $or: [{ features: { $elemMatch: { $regex: FAC.mess } } }, { "mess.enabled": true }] }
        : { features: { $elemMatch: { $regex: FAC[k] } } });
    }
    if (q) {
      const rx = new RegExp(escRx(q), "i");
      base.$or = [{ name: rx }, { city: rx }, { locality: rx }, { address: rx }, { pincode: rx }];
    }
    const find = (extra) => Hostel.find({ ...base, ...extra }).sort({ createdAt: -1 }).limit(60).lean();

    let mode = "featured";
    let hostels = [];
    if (city) {
      const extra = { city: exactRx(city) };
      // old hostels may have no state saved, so an empty state still matches
      if (state) extra.state = { $in: [exactRx(state), "", null] };
      hostels = await find(extra);
      mode = "city";
      if (!hostels.length && state) {
        hostels = await find({ state: exactRx(state) });
        mode = "state-fallback";
      }
    } else if (state) {
      hostels = await find({ state: exactRx(state) });
      mode = "state";
    } else if (q) {
      hostels = await find({});
      mode = "search";
    }
    if (!hostels.length) {
      hostels = await Hostel.aggregate([{ $match: base }, { $sample: { size: 9 } }]);
      mode = city || state || q ? "random-fallback" : "featured";
    }
    res.json({ mode, query: { state, city, q }, hostels: await decorateHostels(hostels) });
  } catch (err) {
    res.status(500).json({ message: "Could not load hostels" });
  }
};

// PUBLIC: states and cities that have at least one verified hostel (for the dropdowns)
exports.getLocations = async (req, res) => {
  try {
    const rows = await Hostel.aggregate([
      { $match: publicFilter() },
      {
        $group: {
          _id: { s: { $toLower: { $trim: { input: "$state" } } }, c: { $toLower: { $trim: { input: "$city" } } } },
          state: { $first: "$state" },
          city: { $first: "$city" },
          count: { $sum: 1 },
        },
      },
    ]);
    const map = {};
    rows.forEach((r) => {
      const key = r._id.s || "";
      if (!map[key]) map[key] = { state: r.state || "", total: 0, cities: [] };
      map[key].total += r.count;
      if (r.city) map[key].cities.push({ city: r.city, count: r.count });
    });
    const states = Object.values(map)
      .map((s) => ({ ...s, cities: s.cities.sort((a, b) => a.city.localeCompare(b.city)) }))
      .sort((a, b) => a.state.localeCompare(b.state));
    res.json({ states });
  } catch (err) {
    res.status(500).json({ message: "Could not load locations" });
  }
};

