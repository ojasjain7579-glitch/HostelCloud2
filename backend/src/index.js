/* env first */ require("dotenv").config();
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const roomRoutes = require("./routes/roomRoutes");
const roomRequestRoutes = require("./routes/roomRequestRoutes");
const paymentRoutes = require("./routes/paymentRoutes");
const complaintRoutes = require("./routes/complaintRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const visitorRoutes = require("./routes/visitorRoutes");
const roomInviteRoutes = require("./routes/roomInviteRoutes");
const noticeRoutes = require("./routes/noticeRoutes");
const momentRoutes = require("./routes/momentRoutes");
const hostelRoutes = require("./routes/hostelRoutes");
const adminRoutes = require("./routes/adminRoutes");

dotenv.config();
if (!process.env.JWT_SECRET) console.error("WARNING: JWT_SECRET is missing in backend/.env. Logins will fail.");
connectDB();

const app = express();

app.use(cors());
app.use(express.json());
app.use("/uploads/rooms", express.static(require("path").join(__dirname, "..", "uploads", "rooms")));
app.use("/uploads/profiles", express.static(require("path").join(__dirname, "..", "uploads", "profiles")));

app.get("/", (req, res) => {
  res.send("HostelCloud API is running...");
});

const HC_STARTED = new Date().toISOString();
app.get("/api/health", (req, res) => {
  const states = ["disconnected", "connected", "connecting", "disconnecting"];
  res.json({
    ok: true,
    db: states[require("mongoose").connection.readyState] || "unknown",
    jwtSecretSet: !!process.env.JWT_SECRET,
    jwtSecretLength: String(process.env.JWT_SECRET || "").length,
    pid: process.pid,
    startedAt: HC_STARTED,
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/rooms", roomRoutes);
app.use("/api/mess", require("./routes/messRoutes"));
app.use("/api/leave", require("./routes/leaveRoutes"));
app.use("/api/room-requests", roomRequestRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/complaints", complaintRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/visitors", visitorRoutes);
app.use("/api/room-invites", roomInviteRoutes);
app.use("/api/notices", noticeRoutes);
app.use("/api/moments", momentRoutes);
app.use("/api/hostels", hostelRoutes);
app.use("/api/enquiries", require("./routes/enquiryRoutes"));
app.use("/api/admin", adminRoutes);
app.use("/api/admin-data", require("./routes/adminDataRoutes"));
app.use("/api/hostel-requests", require("./routes/hostelRequestRoutes"));
app.use("/api/platform", require("./routes/platformRoutes"));
app.use("/api/apply-otp", require("./routes/applyOtpRoutes"));
app.use("/api/verify", require("./routes/verifyRoutes"));
app.use("/api/warden-data", require("./routes/wardenDataRoutes"));
app.use("/api/platform", require("./routes/platformPlusRoutes"));
app.use("/api/mess-menu", require("./routes/messMenuRoutes"));
app.use("/api/showcase", require("./routes/publicPlusRoutes"));
app.use("/api/hostel-admin/data", require("./routes/hostelAdminDataRoutes"));
app.use("/api/hostel-admin", require("./routes/hostelAdminRoutes"));
app.use("/uploads/hostels", express.static(require("path").join(__dirname, "..", "uploads", "hostels")));

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});









require("./services/cloudSync");
