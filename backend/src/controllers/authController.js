const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "30d" });
};

const mongoose = require("mongoose");
const Hostel = require("../models/Hostel");

// Fresh public user (with hostel name) for login / register / google responses
const loadPublic = async (id) =>
  publicUser(await User.findById(id).select("-password").populate("hostel", "name type city"));

const registerUser = async (req, res) => {
  try {
    // Public registration is student-only. Any "role" in the body is ignored.
    const { name, email, password, phone, hostelId } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Please fill all required fields" });
    }
    if (!hostelId || !mongoose.Types.ObjectId.isValid(hostelId)) {
      return res.status(400).json({ message: "Please choose your hostel" });
    }
    const hostel = await Hostel.findOne({ _id: hostelId, isActive: true });
    if (!hostel) {
      return res.status(400).json({ message: "This hostel is not available" });
    }

    const cleanEmail = String(email).trim().toLowerCase();
    const cleanPhone = String(phone || "").replace(/\D/g, "");
    if (!/^\d{10}$/.test(cleanPhone)) {
      return res.status(400).json({ message: "Mobile number must be exactly 10 digits" });
    }
    if (await User.findOne({ email: cleanEmail })) {
      return res.status(400).json({ message: "User already exists with this email" });
    }
    if (await User.findOne({ phone: cleanPhone })) {
      return res.status(400).json({ message: "A user already exists with this mobile number" });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await User.create({
      name: String(name).trim(),
      email: cleanEmail,
      password: hashedPassword,
      role: "student",
      phone: cleanPhone,
      hostel: hostel._id,
    });

    res.status(201).json({ user: await loadPublic(user._id), token: generateToken(user._id) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const loginUser = async (req, res) => {
  try {
    const { email, password, role } = req.body; // "email" field can hold an email OR a 10-digit mobile

    if (!email || !password) {
      return res.status(400).json({ message: "Please provide email and password" });
    }

    const ident = String(email).trim();
    const digits = ident.replace(/\D/g, "");
    const byPhone = !ident.includes("@") && /^\d{10}$/.test(digits);
    const candidates = await User.find(byPhone ? { phone: digits } : { email: ident.toLowerCase() });

    const matched = [];
    for (const c of candidates) {
      if (await bcrypt.compare(password, c.password)) matched.push(c);
    }
    if (matched.length === 0) {
      return res.status(401).json({ message: "Invalid email or password" });
    }
    const user = matched.find((u) => !role || u.role === role) || matched[0];

    if (role && user.role !== role) {
      return res.status(401).json({ message: `No ${role} account found with this email` });
    }

    res.status(200).json({ user: await loadPublic(user._id), token: generateToken(user._id) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
const fs = require("fs");
const path = require("path");
const { PROFILES_DIR } = require("../middleware/uploadProfile");

const publicUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  photo: user.photo,
  role: user.role,
  roomNumber: user.roomNumber,
  isVerified: user.isVerified,
  hostel: user.hostel && user.hostel.name ? user.hostel._id : (user.hostel || null),
  ...(user.hostel && user.hostel.name ? { hostelName: user.hostel.name } : {}),
  createdAt: user.createdAt,
});

const dropUpload = (file) => {
  if (file && file.path) fs.unlink(file.path, () => {});
};

// Fresh data from the database (not the old copy in localStorage)
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("-password").populate("hostel", "name type city");
    if (user && user.role === "student") {
      const RoomModel = require("../models/Room");
      const inRoom = await RoomModel.findOne({ students: user._id }).select("roomNumber");
      if (inRoom && user.roomNumber !== inRoom.roomNumber) {
        await User.updateOne({ _id: user._id }, { roomNumber: inRoom.roomNumber });
        user.roomNumber = inRoom.roomNumber;
      }
    }
    if (!user) return res.status(404).json({ message: "User not found" });
    res.status(200).json(publicUser(user));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Name, phone and photo only. Email/role can NOT be changed here.
const updateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      dropUpload(req.file);
      return res.status(404).json({ message: "User not found" });
    }

    const { name, phone } = req.body;

    if (name !== undefined) {
      if (!String(name).trim()) {
        dropUpload(req.file);
        return res.status(400).json({ message: "Name cannot be empty" });
      }
      user.name = String(name).trim();
    }

    if (phone !== undefined) {
      const cleanPhone = String(phone).replace(/[\s-]/g, "");
      if (cleanPhone && !/^\d{10}$/.test(cleanPhone)) {
        dropUpload(req.file);
        return res.status(400).json({ message: "Phone number must be exactly 10 digits" });
      }
      user.phone = cleanPhone;
    }

    if (req.file) {
      const oldPhoto = user.photo;
      user.photo = req.file.filename;
      if (oldPhoto) fs.unlink(path.join(PROFILES_DIR, path.basename(oldPhoto)), () => {});
    }

    await user.save();
    res.status(200).json(publicUser(user));
  } catch (error) {
    dropUpload(req.file);
    res.status(500).json({ message: error.message });
  }
};

const crypto = require("crypto");
const { OAuth2Client } = require("google-auth-library");
const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// Continue with Google: Google has already verified the email, so the account is marked verified
const googleLogin = async (req, res) => {
  try {
    if (!process.env.GOOGLE_CLIENT_ID) {
      return res.status(500).json({ message: "Google login is not configured on the server" });
    }
    const { credential, hostelId } = req.body;
    if (!credential) return res.status(400).json({ message: "Missing Google credential" });

    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    const g = ticket.getPayload();
    if (!g || !g.email || !g.email_verified) {
      return res.status(400).json({ message: "Your Google email is not verified" });
    }

    const email = g.email.toLowerCase();
    let user = await User.findOne({ email });
    if (user && user.role !== "student") {
      return res.status(403).json({ message: "Warden and admin accounts must log in with email and password" });
    }
    if (!user) {
      let gHostel = null;
      if (hostelId && mongoose.Types.ObjectId.isValid(hostelId)) {
        gHostel = await Hostel.findOne({ _id: hostelId, isActive: true });
      }
      if (!gHostel) {
        return res.status(400).json({ message: "New here? Choose your hostel on the Sign up page first, then continue with Google.", code: "HOSTEL_REQUIRED" });
      }      const hashed = await bcrypt.hash(crypto.randomBytes(24).toString("hex"), 10);
      user = await User.create({
        name: g.name || email.split("@")[0],
        email,
        password: hashed,
        role: "student",
        phone: "",
        hostel: gHostel._id,
        emailVerified: true,
        isVerified: true,
      });
    } else if (!user.emailVerified || !user.isVerified) {
      user.emailVerified = true;
      user.isVerified = true;
      await user.save();
    }

    res.status(200).json({ user: await loadPublic(user._id), token: generateToken(user._id) });
  } catch (error) {
    res.status(401).json({ message: "Google sign-in failed. Please try again." });
  }
};

module.exports = { registerUser, loginUser, getMe, updateProfile, googleLogin };





