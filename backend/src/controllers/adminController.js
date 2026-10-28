const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const Hostel = require("../models/Hostel");
const Room = require("../models/Room");
const User = require("../models/User");
const { HOSTELS_DIR } = require("../middleware/uploadHostel");

const TYPES = ["boys", "girls", "coed"];
const MAX_IMAGES = 6;
const dropFiles = (files) => (files || []).forEach((f) => fs.unlink(f.path, () => {}));
const relPath = (f) => `uploads/hostels/${f.filename}`;
const validId = (id) => mongoose.Types.ObjectId.isValid(id);

const toList = (v) => String(v).split(/\r?\n/).map((s) => s.trim()).filter(Boolean).slice(0, 30);
const extraFields = (b) => {
  const o = {};
  ["tagline", "about", "contactEmail"].forEach((k) => { if (b[k] !== undefined) o[k] = String(b[k]).trim(); });
  ["features", "rules", "activities"].forEach((k) => { if (b[k] !== undefined) o[k] = toList(b[k]); });
  return o;
};

const listHostels = async (req, res) => {
  try {
    const hostels = await Hostel.find().sort({ createdAt: 1 }).lean();
    const out = [];
    for (const h of hostels) {
      const [roomCount, studentCount, wardens] = await Promise.all([
        Room.countDocuments({ hostel: h._id }),
        User.countDocuments({ role: "student", hostel: h._id }),
        User.find({ role: "warden", hostel: h._id }).select("name email").lean(),
      ]);
      out.push({ ...h, roomCount, studentCount, wardens });
    }
    res.json(out);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

const createHostel = async (req, res) => {
  try {
    const { name, type, city, address, description, contactPhone, mapLink } = req.body;
    if (!name || !name.trim()) { dropFiles(req.files); return res.status(400).json({ message: "Hostel name is required" }); }
    if (type && !TYPES.includes(type)) { dropFiles(req.files); return res.status(400).json({ message: "Type must be boys, girls or coed" }); }
    if (await Hostel.findOne({ name: name.trim() })) { dropFiles(req.files); return res.status(400).json({ message: "A hostel with this name already exists" }); }
    const hostel = await Hostel.create({
      ...extraFields(req.body),
      name: name.trim(), type: type || "coed", city: city || "", address: address || "",
      description: description || "", contactPhone: contactPhone || "", mapLink: mapLink || "",
      images: (req.files || []).map(relPath),
    });
    res.status(201).json(hostel);
  } catch (e) {
    dropFiles(req.files);
    res.status(500).json({ message: e.message });
  }
};

const updateHostel = async (req, res) => {
  try {
    if (!validId(req.params.id)) { dropFiles(req.files); return res.status(404).json({ message: "Hostel not found" }); }
    const hostel = await Hostel.findById(req.params.id);
    if (!hostel) { dropFiles(req.files); return res.status(404).json({ message: "Hostel not found" }); }
    const b = req.body;
    if (b.type !== undefined && !TYPES.includes(b.type)) { dropFiles(req.files); return res.status(400).json({ message: "Type must be boys, girls or coed" }); }
    if (b.name !== undefined) {
      const nm = String(b.name).trim();
      if (!nm) { dropFiles(req.files); return res.status(400).json({ message: "Hostel name cannot be empty" }); }
      const dup = await Hostel.findOne({ name: nm, _id: { $ne: hostel._id } });
      if (dup) { dropFiles(req.files); return res.status(400).json({ message: "A hostel with this name already exists" }); }
      hostel.name = nm;
    }
    ["type", "city", "address", "description", "contactPhone", "mapLink"].forEach((k) => { if (b[k] !== undefined && k !== "type") hostel[k] = b[k]; });
    if (b.type !== undefined) hostel.type = b.type;
    Object.assign(hostel, extraFields(b));
    if (b.isActive !== undefined) hostel.isActive = b.isActive === true || b.isActive === "true";
    if (req.files && req.files.length) {
      if (hostel.images.length + req.files.length > MAX_IMAGES) {
        dropFiles(req.files);
        return res.status(400).json({ message: `A hostel can have at most ${MAX_IMAGES} photos` });
      }
      req.files.forEach((f) => hostel.images.push(relPath(f)));
    }
    await hostel.save();
    res.json(hostel);
  } catch (e) {
    dropFiles(req.files);
    res.status(500).json({ message: e.message });
  }
};

const removeHostelImage = async (req, res) => {
  try {
    if (!validId(req.params.id)) return res.status(404).json({ message: "Hostel not found" });
    const hostel = await Hostel.findById(req.params.id);
    if (!hostel) return res.status(404).json({ message: "Hostel not found" });
    const name = path.basename(req.params.filename);
    const stored = hostel.images.find((i) => path.basename(i) === name);
    if (!stored) return res.status(404).json({ message: "Photo not found" });
    hostel.images = hostel.images.filter((i) => i !== stored);
    await hostel.save();
    fs.unlink(path.join(HOSTELS_DIR, name), () => {});
    res.json(hostel);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

const listWardens = async (req, res) => {
  try {
    const wardens = await User.find({ role: "warden" }).select("-password").populate("hostel", "name").sort({ createdAt: -1 });
    res.json(wardens);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

const createWarden = async (req, res) => {
  try {
    const { name, email, phone, password, hostelId } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: "Name, email and password are required" });
    if (String(password).length < 8) return res.status(400).json({ message: "Password must be at least 8 characters" });
    if (!hostelId || !validId(hostelId) || !(await Hostel.findById(hostelId))) return res.status(400).json({ message: "Please choose a valid hostel" });
    const cleanEmail = String(email).trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(cleanEmail)) return res.status(400).json({ message: "Invalid email" });
    const cleanPhone = String(phone || "").replace(/\D/g, "");
    if (cleanPhone && !/^\d{10}$/.test(cleanPhone)) return res.status(400).json({ message: "Mobile number must be exactly 10 digits" });
    if (await User.findOne({ email: cleanEmail })) return res.status(400).json({ message: "A user with this email already exists" });
    if (cleanPhone && (await User.findOne({ phone: cleanPhone }))) return res.status(400).json({ message: "A user with this mobile number already exists" });
    const w = await User.create({
      name: String(name).trim(), email: cleanEmail, phone: cleanPhone,
      password: await bcrypt.hash(password, 10), role: "warden", isVerified: true, hostel: hostelId,
    });
    res.status(201).json(await User.findById(w._id).select("-password").populate("hostel", "name"));
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

const deleteWarden = async (req, res) => {
  try {
    if (!validId(req.params.id)) return res.status(404).json({ message: "Warden not found" });
    const w = await User.findOne({ _id: req.params.id, role: "warden" });
    if (!w) return res.status(404).json({ message: "Warden not found" });
    // Keep the warden's posts (stamp them with the hostel + name), remove only personal records
    const Notice = require("../models/Notice");
    const Moment = require("../models/Moment");
    for (const M of [Notice, Moment]) {
      await M.updateMany({ postedBy: w._id, hostel: null }, { $set: { hostel: w.hostel } });
      await M.updateMany({ postedBy: w._id, $or: [{ posterName: "" }, { posterName: null }] }, { $set: { posterName: w.name } });
    }
    for (const n of ["Notification", "Otp"]) {
      try { await require("../models/" + n).deleteMany({ user: w._id }); } catch (e) {}
    }
    await w.deleteOne();
    res.json({ message: "Warden removed. Their notices and moments are kept as Former warden." });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

module.exports = { listHostels, createHostel, updateHostel, removeHostelImage, listWardens, createWarden, deleteWarden };