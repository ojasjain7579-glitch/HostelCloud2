const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const Otp = require("../models/Otp");
const { sendResetEmail } = require("../services/otpService");

const hash = (code) => crypto.createHash("sha256").update(String(code)).digest("hex");
const GENERIC = "If this email is registered, a reset code has been sent to it.";

const forgotPassword = async (req, res) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      return res.status(400).json({ message: "Please enter a valid email address" });
    }

    const user = await User.findOne({ email });
    if (user) {
      const old = await Otp.findOne({ user: user._id, type: "reset" });
      const tooSoon = old && Date.now() - new Date(old.createdAt).getTime() < 60 * 1000;
      if (!tooSoon) {
        await Otp.deleteMany({ user: user._id, type: "reset" });
        const code = String(crypto.randomInt(100000, 1000000));
        await Otp.create({
          user: user._id,
          type: "reset",
          target: email,
          codeHash: hash(code),
          expiresAt: new Date(Date.now() + 10 * 60 * 1000),
        });
        try {
          await sendResetEmail(email, code);
        } catch (e) {
          console.error("Reset email failed:", e.message);
        }
      }
    }
    // Same answer whether or not the email exists
    res.status(200).json({ message: GENERIC });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const resetPassword = async (req, res) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const { code, newPassword } = req.body;
    if (!email || !code || !newPassword) {
      return res.status(400).json({ message: "Please fill all fields" });
    }
    if (String(newPassword).length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }

    const user = await User.findOne({ email });
    const otp = user ? await Otp.findOne({ user: user._id, type: "reset" }) : null;
    if (!user || !otp || otp.expiresAt < new Date()) {
      return res.status(400).json({ message: "Code expired or invalid. Please request a new one" });
    }
    if (otp.attempts >= 5) {
      await Otp.deleteOne({ _id: otp._id });
      return res.status(400).json({ message: "Too many wrong attempts. Please request a new code" });
    }
    if (otp.codeHash !== hash(String(code).trim())) {
      otp.attempts += 1;
      await otp.save();
      return res.status(400).json({ message: "Wrong code" });
    }

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(String(newPassword), salt);
    // They proved they own this email, so it counts as verified
    user.emailVerified = true;
    user.isVerified = true;
    await user.save();
    await Otp.deleteMany({ user: user._id, type: "reset" });

    res.status(200).json({ message: "Password changed. You can log in now." });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { forgotPassword, resetPassword };
