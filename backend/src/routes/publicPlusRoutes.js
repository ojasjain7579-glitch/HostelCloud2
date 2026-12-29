const express = require("express");
const mongoose = require("mongoose");
const Hostel = require("../models/Hostel");
const Room = require("../models/Room");
const Moment = require("../models/Moment");
const MessMenu = require("../models/MessMenu");
const { getMomentImage } = require("../controllers/momentController");

const router = express.Router();

// 400 requests per 10 minutes per IP (a gallery loads many photos)
const hits = new Map();
router.use((req, res, next) => {
  const now = Date.now();
  const key = req.ip || "x";
  const rec = hits.get(key);
  if (!rec || rec.reset < now) { hits.set(key, { n: 1, reset: now + 600000 }); return next(); }
  if (rec.n >= 900) return res.status(429).json({ message: "Too many requests. Please wait a few minutes." });
  rec.n += 1;
  next();
});

const norm = (s) => String(s || "").toLowerCase().replace(/[^a-z ]/g, "").replace(/\s+/g, " ").trim();
// [lat, lng]
const CITY = {
  delhi: [28.61, 77.21], "new delhi": [28.61, 77.21], noida: [28.54, 77.39], gurugram: [28.46, 77.03], gurgaon: [28.46, 77.03], ghaziabad: [28.67, 77.45], faridabad: [28.41, 77.31],
  mumbai: [19.08, 72.88], thane: [19.22, 72.98], "navi mumbai": [19.03, 73.03], pune: [18.52, 73.86], nashik: [19.99, 73.79], nagpur: [21.15, 79.09], aurangabad: [19.88, 75.34],
  bengaluru: [12.97, 77.59], bangalore: [12.97, 77.59], mysuru: [12.3, 76.64], mysore: [12.3, 76.64], mangaluru: [12.91, 74.86], hubballi: [15.36, 75.12],
  hyderabad: [17.39, 78.49], secunderabad: [17.44, 78.5], warangal: [17.97, 79.59], chennai: [13.08, 80.27], coimbatore: [11.02, 76.96], madurai: [9.92, 78.12], tiruchirappalli: [10.79, 78.7],
  kolkata: [22.57, 88.36], siliguri: [26.72, 88.43], howrah: [22.59, 88.31], kochi: [9.93, 76.27], thiruvananthapuram: [8.52, 76.94], kozhikode: [11.26, 75.78],
  ahmedabad: [23.02, 72.57], surat: [21.17, 72.83], vadodara: [22.31, 73.18], rajkot: [22.3, 70.8], gandhinagar: [23.22, 72.65],
  jaipur: [26.91, 75.79], jodhpur: [26.24, 73.02], udaipur: [24.58, 73.68], kota: [25.18, 75.83], ajmer: [26.45, 74.64], bikaner: [28.02, 73.31],
  lucknow: [26.85, 80.95], kanpur: [26.45, 80.33], varanasi: [25.32, 83.01], agra: [27.18, 78.01], prayagraj: [25.43, 81.85], allahabad: [25.43, 81.85], meerut: [28.98, 77.71], bareilly: [28.37, 79.43], gorakhpur: [26.76, 83.37], aligarh: [27.88, 78.08],
  bhopal: [23.26, 77.41], indore: [22.72, 75.86], gwalior: [26.22, 78.18], jabalpur: [23.18, 79.95], ujjain: [23.18, 75.78], sagar: [23.84, 78.74],
  raipur: [21.25, 81.63], bilaspur: [22.08, 82.14], patna: [25.59, 85.14], gaya: [24.8, 85.0], ranchi: [23.34, 85.31], jamshedpur: [22.8, 86.2], dhanbad: [23.8, 86.43],
  bhubaneswar: [20.3, 85.82], cuttack: [20.46, 85.88], visakhapatnam: [17.69, 83.22], vijayawada: [16.51, 80.65], guntur: [16.31, 80.44], tirupati: [13.63, 79.42],
  chandigarh: [30.73, 76.78], ludhiana: [30.9, 75.86], amritsar: [31.63, 74.87], jalandhar: [31.33, 75.58], dehradun: [30.32, 78.03], haridwar: [29.95, 78.16], shimla: [31.1, 77.17],
  jammu: [32.73, 74.87], srinagar: [34.08, 74.8], guwahati: [26.14, 91.74], shillong: [25.58, 91.89], imphal: [24.82, 93.94], itanagar: [27.1, 93.62], panaji: [15.5, 73.83], puducherry: [11.93, 79.83],
};
const STATE = {
  "madhya pradesh": [23.5, 78.0], maharashtra: [19.5, 76.0], karnataka: [14.8, 76.0], "tamil nadu": [11.1, 78.4], telangana: [17.9, 79.0], "andhra pradesh": [15.9, 79.7], kerala: [10.4, 76.4],
  gujarat: [22.6, 71.6], rajasthan: [26.6, 73.9], "uttar pradesh": [26.9, 80.6], bihar: [25.7, 85.6], "west bengal": [23.0, 87.9], odisha: [20.5, 84.5], jharkhand: [23.6, 85.5],
  chhattisgarh: [21.3, 81.8], punjab: [31.0, 75.4], haryana: [29.1, 76.3], delhi: [28.6, 77.2], uttarakhand: [30.1, 79.2], "himachal pradesh": [31.9, 77.2], "jammu and kashmir": [33.7, 75.0],
  assam: [26.4, 92.9], goa: [15.3, 74.1], meghalaya: [25.5, 91.3], manipur: [24.7, 93.9], tripura: [23.8, 91.5],
};
const coords = (h) => {
  const lat = Number(h.lat), lng = Number(h.lng);
  if (isFinite(lat) && isFinite(lng) && lat > 6 && lat < 38 && lng > 67 && lng < 98) return [lat, lng];
  return CITY[norm(h.city)] || STATE[norm(h.state)] || null;
};

// Every approved, published hostel with its location, free beds and cheapest rent
router.get("/map", async (req, res) => {
  try {
    const hs = await Hostel.find({ verificationStatus: "approved", isActive: { $ne: false } }).select("name slug city state locality type images lat lng").sort({ createdAt: 1 }).lean();
    const ids = hs.map((h) => h._id);
    const agg = ids.length ? await Room.aggregate([{ $match: { hostel: { $in: ids } } }, { $group: { _id: "$hostel", rooms: { $sum: 1 }, beds: { $sum: "$capacity" }, occupied: { $sum: "$occupied" }, minRent: { $min: "$rent" } } }]) : [];
    const by = {};
    agg.forEach((a) => { by[String(a._id)] = a; });
    const seen = {};
    const out = hs.map((h) => {
      const a = by[String(h._id)] || { rooms: 0, beds: 0, occupied: 0, minRent: 0 };
      const c = coords(h);
      let lat = null, lng = null;
      if (c) {
        const key = c[0] + "," + c[1];
        const k = (seen[key] = (seen[key] || 0) + 1) - 1;
        const ang = k * 2.4;
        lat = c[0] + (k ? Math.sin(ang) * 0.16 * Math.ceil(k / 3) : 0);
        lng = c[1] + (k ? Math.cos(ang) * 0.16 * Math.ceil(k / 3) : 0);
      }
      return { _id: h._id, slug: h.slug || "", name: h.name, city: h.city || "", state: h.state || "", locality: h.locality || "", type: h.type, cover: (h.images && h.images[0]) || "", lat, lng, rooms: a.rooms, freeBeds: Math.max(0, a.beds - a.occupied), minRent: a.minRent || 0 };
    });
    res.json({
      hostels: out,
      totals: { hostels: out.length, cities: new Set(out.map((x) => norm(x.city)).filter(Boolean)).size, freeBeds: out.reduce((s, x) => s + x.freeBeds, 0) },
    });
  } catch (e) {
    console.error("public map failed:", e.message);
    res.status(500).json({ message: "Could not load the map" });
  }
});

const resolve = async (key) => {
  if (mongoose.Types.ObjectId.isValid(key)) {
    const h = await Hostel.findOne({ _id: key, verificationStatus: "approved" }).select("name").lean();
    if (h) return h;
  }
  return Hostel.findOne({ slug: String(key), verificationStatus: "approved" }).select("name").lean();
};

// Moments of one hostel for visitors who are not logged in
router.get("/moments/:h", async (req, res) => {
  try {
    const h = await resolve(req.params.h);
    if (!h) return res.json({ hostelName: "", items: [] });
    const items = await Moment.find({ hostel: h._id }).sort({ createdAt: -1 }).limit(12).select("title category images createdAt").lean();
    res.json({
      hostelName: h.name,
      items: items.map((m) => ({ _id: m._id, title: m.title, category: m.category, createdAt: m.createdAt, imageCount: (m.images || []).length })),
    });
  } catch (e) {
    res.json({ hostelName: "", items: [] });
  }
});

router.get("/moments/:h/:id/image/:index", async (req, res, next) => {
  try {
    const h = await resolve(req.params.h);
    if (!h || !mongoose.Types.ObjectId.isValid(req.params.id)) return res.status(404).end();
    const m = await Moment.findOne({ _id: req.params.id, hostel: h._id }).select("_id").lean();
    if (!m) return res.status(404).end();
    req.user = { role: "admin" };
    return getMomentImage(req, res, next);
  } catch (e) {
    res.status(404).end();
  }
});

const LAB = { single: "Single", double: "Double", triple: "Triple", four: "4 sharing" };
const ORD = ["single", "double", "triple", "four"];
const list = (v) => (Array.isArray(v) ? v : typeof v === "string" ? v.split(/\r?\n/) : []).map((x) => String(x).trim()).filter(Boolean);

const findHostel = async (key) => {
  const q = { verificationStatus: "approved", isActive: { $ne: false } };
  if (mongoose.Types.ObjectId.isValid(key)) {
    const h = await Hostel.findOne(Object.assign({ _id: key }, q)).lean();
    if (h) return h;
  }
  return Hostel.findOne(Object.assign({ slug: String(key) }, q)).lean();
};

// Everything the public hostel page needs: details, live room numbers by type, and the mess with its menu
router.get("/hostel/:key", async (req, res) => {
  try {
    const h = await findHostel(req.params.key);
    if (!h) return res.status(404).json({ message: "Hostel not found" });
    const [rooms, mm] = await Promise.all([
      Room.find({ hostel: h._id }).select("type capacity occupied rent floor facilities").limit(1000).lean(),
      MessMenu.findOne({ hostel: h._id }).lean(),
    ]);

    const by = {};
    const floors = new Set();
    rooms.forEach((r) => {
      const t = r.type || "double";
      const o = (by[t] = by[t] || { type: t, rooms: 0, availableRooms: 0, freeBeds: 0, totalBeds: 0, minRent: 0, maxRent: 0, fac: {} });
      const cap = r.capacity || 0, occ = Math.min(r.occupied || 0, cap);
      o.rooms++; o.totalBeds += cap;
      if (occ < cap) { o.availableRooms++; o.freeBeds += cap - occ; }
      const rent = Number(r.rent) || 0;
      if (rent) { o.minRent = o.minRent ? Math.min(o.minRent, rent) : rent; o.maxRent = Math.max(o.maxRent, rent); }
      (r.facilities || []).forEach((f) => { o.fac[f] = (o.fac[f] || 0) + 1; });
      floors.add(r.floor);
    });
    const rank = (t) => (ORD.indexOf(t) < 0 ? 9 : ORD.indexOf(t));
    const types = Object.keys(by).sort((a, b) => rank(a) - rank(b)).map((k) => {
      const o = by[k];
      return {
        type: o.type, label: LAB[o.type] || o.type, rooms: o.rooms, availableRooms: o.availableRooms, freeBeds: o.freeBeds, totalBeds: o.totalBeds,
        minRent: o.minRent, maxRent: o.maxRent, facilities: Object.keys(o.fac).sort((a, b) => o.fac[b] - o.fac[a]).slice(0, 8),
      };
    });
    const rents = types.map((t) => t.minRent).filter(Boolean);
    const totals = {
      rooms: rooms.length, availableRooms: types.reduce((a, t) => a + t.availableRooms, 0), freeBeds: types.reduce((a, t) => a + t.freeBeds, 0),
      totalBeds: types.reduce((a, t) => a + t.totalBeds, 0), minRent: rents.length ? Math.min.apply(null, rents) : 0,
      maxRent: types.reduce((a, t) => Math.max(a, t.maxRent), 0), floors: floors.size,
    };

    const m = h.mess || {};
    const since = Date.now() - 86400000;
    const specials = ((mm && mm.specials) || []).filter((s) => new Date(s.date).getTime() >= since).sort((a, b) => new Date(a.date) - new Date(b.date)).slice(0, 12);

    res.set("Cache-Control", "no-store");
    res.json({
      hostel: {
        _id: h._id, slug: h.slug || "", name: h.name, type: h.type, tagline: h.tagline || "", description: h.description || "", about: h.about || "",
        city: h.city || "", state: h.state || "", locality: h.locality || "", pincode: h.pincode || "", address: h.address || "",
        features: list(h.features), rules: list(h.rules), activities: list(h.activities),
        contactPhone: h.contactPhone || "", contactEmail: h.contactEmail || "", mapLink: h.mapLink || "", images: h.images || [],
      },
      availability: { totals, types },
      mess: { enabled: !!m.enabled, name: m.name || "", monthlyFee: Number(m.monthlyFee) || 0, meals: Array.isArray(m.meals) ? m.meals : [], description: m.description || "", weeklyMenu: m.weeklyMenu || {}, weekendSpecial: m.weekendSpecial || "", festivalSpecial: m.festivalSpecial || "" },
      menu: { weekly: (mm && mm.weekly) || {}, timings: (mm && mm.timings) || {}, specials },
      serverTime: new Date().toISOString(),
    });
  } catch (e) {
    console.error("public hostel failed:", e.message);
    res.status(500).json({ message: "Could not load this hostel" });
  }
});

module.exports = router;
