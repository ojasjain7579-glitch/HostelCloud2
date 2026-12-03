const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const Hostel = require("../models/Hostel");
const User = require("../models/User");
const { HOSTELS_DIR } = require("../middleware/uploadHostel");

const TYPES = ["boys", "girls", "coed"];
const MAX_IMAGES = 6;
const MAX_WARDENS = 10;
const validId = (id) => mongoose.Types.ObjectId.isValid(id);
const clean = (v) => String(v == null ? "" : v).trim();
const digits = (v) => clean(v).replace(/\D/g, "");
const emailOk = (v) => /^\S+@\S+\.\S+$/.test(v);
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const nameRegex = (n) => new RegExp("^" + escapeRegex(n) + "$", "i");
const toList = (v) => String(v).split(/\r?\n/).map((s) => s.trim()).filter(Boolean).slice(0, 30);
const dropFiles = (files) => (files || []).forEach((f) => fs.unlink(f.path, () => {}));
const relPath = (f) => `uploads/hostels/${f.filename}`;

// The hostel this owner is currently managing. Must belong to them.
const ownedHostel = async (req) => {
  if (!req.user.hostel || !validId(req.user.hostel)) return null;
  return Hostel.findOne({ _id: req.user.hostel, owner: req.user._id });
};
const noHostel = (res) => res.status(403).json({ message: "No hostel is linked to your account yet" });

// All hostels owned by this user + which one is active
const myHostels = async (req, res) => {
  try {
    const hostels = await Hostel.find({ owner: req.user._id })
      .select("name city type verificationStatus isActive images slug")
      .sort({ createdAt: 1 })
      .lean();
    res.json({ active: req.user.hostel || null, hostels });
  } catch (e) {
    res.status(500).json({ message: "Could not load your hostels" });
  }
};

// Switch the hostel being managed (only to own, approved hostels)
const switchHostel = async (req, res) => {
  try {
    const hostelId = req.body && req.body.hostelId;
    if (!validId(hostelId)) return res.status(400).json({ message: "Please choose a hostel" });
    const h = await Hostel.findOne({ _id: hostelId, owner: req.user._id, verificationStatus: "approved" }).select("name");
    if (!h) return res.status(403).json({ message: "You can only switch to your own approved hostels" });
    await User.updateOne({ _id: req.user._id }, { $set: { hostel: h._id } });
    res.json({ message: "Now managing " + h.name, hostel: { _id: h._id, name: h.name } });
  } catch (e) {
    res.status(500).json({ message: "Could not switch hostel" });
  }
};

const getHostel = async (req, res) => {
  try {
    const h = await ownedHostel(req);
    if (!h) return noHostel(res);
    res.json(h);
  } catch (e) {
    res.status(500).json({ message: "Could not load your hostel" });
  }
};

// Edit own hostel (multipart: fields + optional new photos)
const updateHostel = async (req, res) => {
  const fail = (code, message) => { dropFiles(req.files); return res.status(code).json({ message }); };
  try {
    const h = await ownedHostel(req);
    if (!h) return fail(403, "No hostel is linked to your account yet");
    const b = req.body || {};

    if (b.type !== undefined && !TYPES.includes(b.type)) return fail(400, "Type must be boys, girls or coed");
    if (b.name !== undefined) {
      const nm = clean(b.name);
      if (!nm) return fail(400, "Hostel name cannot be empty");
      if (await Hostel.findOne({ name: nameRegex(nm), _id: { $ne: h._id } })) return fail(400, "A hostel with this name already exists");
      h.name = nm;
    }
    if (b.city !== undefined && !clean(b.city)) return fail(400, "City cannot be empty");
    if (b.address !== undefined && !clean(b.address)) return fail(400, "Address cannot be empty");
    if (b.contactPhone !== undefined) {
      const ph = digits(b.contactPhone);
      if (ph && ph.length !== 10) return fail(400, "Contact number must be exactly 10 digits");
      h.contactPhone = ph;
    }
    if (b.contactEmail !== undefined) {
      const em = clean(b.contactEmail).toLowerCase();
      if (em && !emailOk(em)) return fail(400, "Please enter a valid contact email");
      h.contactEmail = em;
    }
    if (b.pincode !== undefined) {
      const pc = digits(b.pincode);
      if (pc && pc.length !== 6) return fail(400, "Pincode must be exactly 6 digits");
      h.pincode = pc;
    }
    if (b.mapLink !== undefined) {
      const ml = clean(b.mapLink);
      if (ml && !/^https?:\/\//i.test(ml)) return fail(400, "Map link must start with http:// or https://");
      h.mapLink = ml;
    }
    if (b.type !== undefined) h.type = b.type;
    ["city", "locality", "state", "address", "description", "tagline", "about"].forEach((k) => { if (b[k] !== undefined) h[k] = clean(b[k]); });
    ["features", "rules", "activities"].forEach((k) => { if (b[k] !== undefined) h[k] = toList(b[k]); });

    if (req.files && req.files.length) {
      if (h.images.length + req.files.length > MAX_IMAGES) return fail(400, `A hostel can have at most ${MAX_IMAGES} photos`);
      req.files.forEach((f) => h.images.push(relPath(f)));
    }
    await h.save();
    res.json(h);
  } catch (e) {
    dropFiles(req.files);
    console.error("hostel admin update failed:", e.message);
    res.status(500).json({ message: "Could not save changes" });
  }
};

const removeImage = async (req, res) => {
  try {
    const h = await ownedHostel(req);
    if (!h) return noHostel(res);
    const name = path.basename(req.params.filename);
    const stored = h.images.find((i) => path.basename(i) === name);
    if (!stored) return res.status(404).json({ message: "Photo not found" });
    h.images = h.images.filter((i) => i !== stored);
    await h.save();
    fs.unlink(path.join(HOSTELS_DIR, name), () => {});
    res.json(h);
  } catch (e) {
    res.status(500).json({ message: "Could not remove photo" });
  }
};

const listWardens = async (req, res) => {
  try {
    const h = await ownedHostel(req);
    if (!h) return noHostel(res);
    const wardens = await User.find({ role: "warden", hostel: h._id }).select("-password").sort({ createdAt: -1 }).lean();
    res.json(wardens);
  } catch (e) {
    res.status(500).json({ message: "Could not load wardens" });
  }
};

const createWarden = async (req, res) => {
  try {
    const h = await ownedHostel(req);
    if (!h) return noHostel(res);
    const b = req.body || {};
    const name = clean(b.name);
    const email = clean(b.email).toLowerCase();
    const phone = digits(b.phone);
    const password = String(b.password || "");

    if (!name || !email || !password) return res.status(400).json({ message: "Name, email and password are required" });
    if (!emailOk(email)) return res.status(400).json({ message: "Invalid email" });
    if (password.length < 8) return res.status(400).json({ message: "Password must be at least 8 characters" });
    if (phone && phone.length !== 10) return res.status(400).json({ message: "Mobile number must be exactly 10 digits" });
    if ((await User.countDocuments({ role: "warden", hostel: h._id })) >= MAX_WARDENS) {
      return res.status(400).json({ message: `A hostel can have at most ${MAX_WARDENS} wardens` });
    }
    if (await User.findOne({ email })) return res.status(400).json({ message: "A user with this email already exists" });
    if (phone && (await User.findOne({ phone }))) return res.status(400).json({ message: "A user with this mobile number already exists" });

    const w = await User.create({
      name, email, phone, password: await bcrypt.hash(password, 10),
      role: "warden", isVerified: true, hostel: h._id,
    });
    res.status(201).json(await User.findById(w._id).select("-password").lean());
  } catch (e) {
    res.status(500).json({ message: "Could not create warden" });
  }
};

const removeWarden = async (req, res) => {
  try {
    const h = await ownedHostel(req);
    if (!h) return noHostel(res);
    if (!validId(req.params.id)) return res.status(404).json({ message: "Warden not found" });
    const w = await User.findOne({ _id: req.params.id, role: "warden", hostel: h._id });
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
    res.status(500).json({ message: "Could not remove warden" });
  }
};

module.exports = { myHostels, switchHostel, getHostel, updateHostel, removeImage, listWardens, createWarden, removeWarden };
