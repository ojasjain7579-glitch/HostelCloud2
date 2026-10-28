const crypto = require("crypto");
const User = require("../models/User");
const Otp = require("../models/Otp");
const { sendEmailOtp, sendSmsOtp } = require("../services/otpService");

const hash = (code) => crypto.createHash("sha256").update(String(code)).digest("hex");
const mask = (type, v) => (type === "email" ? v.replace(/^(.{2}).*(@.*)$/, "$1***$2") : v.replace(/^(\d{2})\d{6}(\d{2})$/, "$1******$2"));

const sendOtp = async (req, res) => {
  try {
    const type = req.body.type;
    if (type !== "email") return res.status(400).json({ message: "Only email verification is needed" });
    const user = await User.findById(req.user._id);
    const target = type === "email" ? user.email : user.phone;
    if (!target) return res.status(400).json({ message: "Please add your mobile number first (Edit profile)" });
    if (type === "email" ? user.emailVerified : user.phoneVerified) {
      return res.status(400).json({ message: "Already verified" });
    }

    const old = await Otp.findOne({ user: user._id, type });
    if (old && Date.now() - new Date(old.createdAt).getTime() < 60 * 1000) {
      return res.status(429).json({ message: "Please wait a minute before asking for a new OTP" });
    }
    await Otp.deleteMany({ user: user._id, type });

    const code = String(crypto.randomInt(100000, 1000000));
    await Otp.create({ user: user._id, type, target, codeHash: hash(code), expiresAt: new Date(Date.now() + 10 * 60 * 1000) });

    const r = type === "email" ? await sendEmailOtp(target, code) : await sendSmsOtp(target, code);
    res.status(200).json({
      message: r.dev
        ? `OTP service not configured yet: the code is printed in the backend terminal`
        : `OTP sent to ${mask(type, target)}`,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const verifyOtp = async (req, res) => {
  try {
    const { type, code } = req.body;
    if (!["email", "phone"].includes(type) || !code) return res.status(400).json({ message: "Invalid request" });
    const user = await User.findById(req.user._id);
    const target = type === "email" ? user.email : user.phone;

    const otp = await Otp.findOne({ user: user._id, type });
    if (!otp || otp.target !== target || otp.expiresAt < new Date()) {
      return res.status(400).json({ message: "OTP expired. Please request a new one" });
    }
    if (otp.attempts >= 5) {
      await Otp.deleteOne({ _id: otp._id });
      return res.status(400).json({ message: "Too many wrong attempts. Please request a new OTP" });
    }
    if (otp.codeHash !== hash(String(code).trim())) {
      otp.attempts += 1;
      await otp.save();
      return res.status(400).json({ message: "Wrong OTP" });
    }

    await Otp.deleteMany({ user: user._id, type });
    if (type === "email") user.emailVerified = true;
    else user.phoneVerified = true;
    user.isVerified = user.emailVerified;
    await user.save();
    res.status(200).json({ emailVerified: user.emailVerified, phoneVerified: user.phoneVerified, isVerified: user.isVerified });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { sendOtp, verifyOtp };

