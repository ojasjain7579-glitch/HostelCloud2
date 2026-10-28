const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const User = require("../models/User");
const Hostel = require("../models/Hostel");
const PendingSignup = require("../models/PendingSignup");
const { sendEmailOtp } = require("../services/otpService");

const hash = (code) => crypto.createHash("sha256").update(String(code)).digest("hex");
const token = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "30d" });
const mask = (e) => e.replace(/^(.{2}).*(@.*)$/, "$1***$2");

// Step 1: validate everything, then email a code. No account is created yet.
const registerStart = async (req, res) => {
  try {
    const { name, email, password, phone, hostelId } = req.body;
    if (!name || !String(name).trim() || !email || !password) {
      return res.status(400).json({ message: "Please fill all required fields" });
    }
    if (!hostelId || !mongoose.Types.ObjectId.isValid(hostelId)) {
      return res.status(400).json({ message: "Please choose your hostel" });
    }
    const hostel = await Hostel.findOne({ _id: hostelId, isActive: true });
    if (!hostel) return res.status(400).json({ message: "This hostel is not available" });

    const cleanEmail = String(email).trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(cleanEmail)) return res.status(400).json({ message: "Please enter a valid email address" });
    const cleanPhone = String(phone || "").replace(/\D/g, "");
    if (!/^\d{10}$/.test(cleanPhone)) return res.status(400).json({ message: "Mobile number must be exactly 10 digits" });
    if (String(password).length < 6) return res.status(400).json({ message: "Password must be at least 6 characters" });

    if (await User.findOne({ email: cleanEmail })) return res.status(400).json({ message: "User already exists with this email" });
    if (await User.findOne({ phone: cleanPhone })) return res.status(400).json({ message: "A user already exists with this mobile number" });

    const existing = await PendingSignup.findOne({ email: cleanEmail });
    if (existing && Date.now() - new Date(existing.lastSentAt).getTime() < 60 * 1000) {
      return res.status(429).json({ message: "Please wait a minute before asking for a new code" });
    }

    const code = String(crypto.randomInt(100000, 1000000));
    await PendingSignup.findOneAndUpdate(
      { email: cleanEmail },
      {
        email: cleanEmail,
        name: String(name).trim(),
        phone: cleanPhone,
        passwordHash: await bcrypt.hash(String(password), 10),
        hostel: hostel._id,
        codeHash: hash(code),
        attempts: 0,
        lastSentAt: new Date(),
        expiresAt: new Date(Date.now() + 15 * 60 * 1000),
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    let sent;
    try {
      sent = await sendEmailOtp(cleanEmail, code);
    } catch (e) {
      console.error("Signup email failed:", e.message);
      await PendingSignup.deleteOne({ email: cleanEmail });
      return res.status(502).json({ message: "Could not send the code to this email. Please check the address and try again." });
    }
    res.status(200).json({
      message: sent.dev ? "Email service not configured: the code is printed in the backend terminal" : `We sent a 6 digit code to ${mask(cleanEmail)}`,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Step 2: right code -> create the real (verified) account and log the student in
const registerVerify = async (req, res) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const code = String(req.body.code || "").trim();
    if (!email || !code) return res.status(400).json({ message: "Invalid request" });

    const p = await PendingSignup.findOne({ email });
    if (!p || p.expiresAt < new Date()) {
      return res.status(400).json({ message: "Code expired. Please go back and sign up again" });
    }
    if (p.attempts >= 5) {
      await PendingSignup.deleteOne({ _id: p._id });
      return res.status(400).json({ message: "Too many wrong attempts. Please sign up again" });
    }
    if (p.codeHash !== hash(code)) {
      p.attempts += 1;
      await p.save();
      return res.status(400).json({ message: "Wrong code" });
    }

    if (await User.findOne({ email })) {
      await PendingSignup.deleteOne({ _id: p._id });
      return res.status(400).json({ message: "User already exists with this email" });
    }
    if (await User.findOne({ phone: p.phone })) {
      await PendingSignup.deleteOne({ _id: p._id });
      return res.status(400).json({ message: "A user already exists with this mobile number" });
    }

    const user = await User.create({
      name: p.name, email, phone: p.phone, password: p.passwordHash,
      role: "student", isVerified: true, hostel: p.hostel,
    });
    await PendingSignup.deleteOne({ _id: p._id });

    const u = await User.findById(user._id).select("-password").populate("hostel", "name");
    res.status(201).json({
      user: {
        id: u._id, name: u.name, email: u.email, phone: u.phone, photo: u.photo, role: u.role,
        roomNumber: u.roomNumber, isVerified: u.isVerified, createdAt: u.createdAt,
        hostel: u.hostel ? u.hostel._id : null, hostelName: u.hostel ? u.hostel.name : "",
      },
      token: token(u._id),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { registerStart, registerVerify };