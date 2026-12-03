require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../src/models/User");
const Hostel = require("../src/models/Hostel");

const JOBS = [
  { hostel: "Sunrise Student Hostel", name: "Sunrise Owner", email: "sunrise.owner@example.com", pw: process.env.SUN_PW || "" },
  { hostel: "Greenview Student Hostel", name: "Greenview Owner", email: "greenview.owner@example.com", pw: process.env.GRN_PW || "" },
];

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  for (const j of JOBS) {
    if (j.pw.length < 8) { console.log(j.hostel + ": password must be at least 8 characters. Skipped."); continue; }
    const h = await Hostel.findOne({ name: j.hostel });
    if (!h) { console.log(j.hostel + ": hostel not found. Skipped."); continue; }
    let u = await User.findOne({ email: j.email });
    if (u && u.role !== "hosteladmin") { console.log(j.email + ": this email belongs to a " + u.role + " account. Skipped."); continue; }
    if (h.owner && (!u || String(h.owner) !== String(u._id))) { console.log(j.hostel + ": already has a different owner. Skipped."); continue; }
    const hash = await bcrypt.hash(j.pw, 10);
    if (u) { u.password = hash; u.hostel = h._id; u.isVerified = true; await u.save(); }
    else u = await User.create({ name: j.name, email: j.email, phone: "", password: hash, role: "hosteladmin", isVerified: true, hostel: h._id });
    h.owner = u._id;
    h.verificationStatus = h.verificationStatus || "approved";
    await h.save();
    console.log(j.hostel + ": Hostel Admin ready -> " + j.email);
  }
  await mongoose.disconnect();
})().catch((e) => { console.log("Error: " + e.message); process.exit(1); });
