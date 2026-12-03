require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../src/models/User");

(async () => {
  const pw = process.env.NEW_PW || "";
  if (pw.length < 8) { console.log("Password must be at least 8 characters. Nothing changed."); process.exit(1); }
  await mongoose.connect(process.env.MONGO_URI);
  const r = await User.updateOne(
    { email: "ojain080@gmail.com", role: "admin" },
    { $set: { password: await bcrypt.hash(pw, 10) } }
  );
  console.log(r.matchedCount === 1 ? "Super Admin password updated." : "Admin account not found. Nothing changed.");
  await mongoose.disconnect();
})().catch((e) => { console.log("Error: " + e.message); process.exit(1); });
