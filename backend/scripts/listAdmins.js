require("dotenv").config();
const mongoose = require("mongoose");
const User = require("../src/models/User");

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const roles = await User.aggregate([{ $group: { _id: "$role", n: { $sum: 1 } } }]);
  console.log("Users by role:");
  roles.forEach((r) => console.log("  " + r._id + ": " + r.n));
  const admins = await User.find({ role: "admin" }).select("name email isVerified").lean();
  console.log("Admin accounts (" + admins.length + "):");
  admins.forEach((a) => console.log("  " + a.name + " | " + a.email + " | verified: " + a.isVerified));
  await mongoose.disconnect();
})().catch((e) => { console.log("Error: " + e.message); process.exit(1); });
