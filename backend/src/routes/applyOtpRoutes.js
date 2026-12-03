const express = require("express");
const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const User = require("../models/User");
const { sendEmailOtp } = require("../services/otpService");

const router = express.Router();

const schema = new mongoose.Schema({
  email: { type: String, required: true, lowercase: true, trim: true, unique: true },
  codeHash: { type: String, default: "" },
  attempts: { type: Number, default: 0 },
  lastSentAt: { type: Date, default: Date.now },
  expiresAt: { type: Date, expires: 0 },
});
const ApplyOtp = mongoose.models.ApplyOtp || mongoose.model("ApplyOtp", schema);

const hash = (code) => crypto.createHash("sha256").update(String(code)).digest("hex");
const mask = (e) => e.replace(/^(.{2}).*(@.*)$/, "$1***$2");

router.post("/send", async (req, res) => {
  try {
    const email = String((req.body && req.body.email) || "").trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ message: "Please enter a valid email address" });
    if (await User.findOne({ email })) return res.status(400).json({ message: "An account with this email already exists. Please log in instead." });

    const old = await ApplyOtp.findOne({ email });
    if (old && Date.now() - new Date(old.lastSentAt).getTime() < 60 * 1000) {
      return res.status(429).json({ message: "Please wait a minute before asking for a new code" });
    }
    const code = String(crypto.randomInt(100000, 1000000));
    await ApplyOtp.findOneAndUpdate(
      { email },
      { email, codeHash: hash(code), attempts: 0, lastSentAt: new Date(), expiresAt: new Date(Date.now() + 15 * 60 * 1000) },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    let sent;
    try {
      sent = await sendEmailOtp(email, code);
    } catch (e) {
      console.error("Apply OTP email failed:", e.message);
      await ApplyOtp.deleteOne({ email });
      return res.status(502).json({ message: "Could not send the code to this email. Please check the address and try again." });
    }
    res.json({ message: sent && sent.dev ? "Email service not configured: the code is printed in the backend terminal" : "We sent a 6 digit code to " + mask(email) });
  } catch (e) {
    res.status(500).json({ message: "Could not send the code" });
  }
});

router.post("/verify", async (req, res) => {
  try {
    const email = String((req.body && req.body.email) || "").trim().toLowerCase();
    const code = String((req.body && req.body.code) || "").trim();
    if (!email || !code) return res.status(400).json({ message: "Invalid request" });
    const rec = await ApplyOtp.findOne({ email });
    if (!rec || rec.expiresAt < new Date()) return res.status(400).json({ message: "Code expired. Please ask for a new code" });
    if (rec.attempts >= 5) {
      await ApplyOtp.deleteOne({ _id: rec._id });
      return res.status(400).json({ message: "Too many wrong attempts. Please ask for a new code" });
    }
    if (rec.codeHash !== hash(code)) {
      rec.attempts += 1;
      await rec.save();
      return res.status(400).json({ message: "Wrong code" });
    }
    await ApplyOtp.deleteOne({ _id: rec._id });
    const emailToken = jwt.sign({ email, purpose: "apply-email" }, process.env.JWT_SECRET, { expiresIn: "30m" });
    res.json({ emailToken, message: "Email verified" });
  } catch (e) {
    res.status(500).json({ message: "Could not verify the code" });
  }
});

module.exports = router;
