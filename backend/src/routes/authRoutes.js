const express = require("express");
const router = express.Router();
const { forgotPassword, resetPassword } = require("../controllers/resetController");
const { protect } = require("../middleware/authMiddleware");
const { uploadProfilePhoto } = require("../middleware/uploadProfile");
const { registerUser, loginUser, getMe, updateProfile, googleLogin } = require("../controllers/authController");
const { sendOtp, verifyOtp } = require("../controllers/otpController");
const { registerStart, registerVerify } = require("../controllers/signupController");

router.post("/register-start", registerStart);
router.post("/register-verify", registerVerify);
router.post("/register", (req, res) => res.status(410).json({ message: "Please use the Sign up page. A code is sent to your email first." }));
router.post("/login", loginUser);
router.post("/google", googleLogin);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);
router.get("/me", protect, getMe);
router.put("/profile", protect, uploadProfilePhoto, updateProfile);
router.post("/send-otp", protect, sendOtp);
router.post("/verify-otp", protect, verifyOtp);

module.exports = router;


