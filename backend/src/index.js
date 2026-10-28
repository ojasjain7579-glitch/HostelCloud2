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
connectDB();

const app = express();

app.use(cors());
app.use(express.json());
app.use("/uploads/rooms", express.static(require("path").join(__dirname, "..", "uploads", "rooms")));
app.use("/uploads/profiles", express.static(require("path").join(__dirname, "..", "uploads", "profiles")));

app.get("/", (req, res) => {
  res.send("HostelCloud API is running...");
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
app.use("/api/admin", adminRoutes);
app.use("/api/admin-data", require("./routes/adminDataRoutes"));
app.use("/uploads/hostels", express.static(require("path").join(__dirname, "..", "uploads", "hostels")));

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});







