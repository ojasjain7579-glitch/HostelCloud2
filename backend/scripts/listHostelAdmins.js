require("dotenv").config();
const mongoose = require("mongoose");
const User = require("../src/models/User");
const Hostel = require("../src/models/Hostel");

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const list = await User.find({ role: "hosteladmin" }).select("name email phone hostel createdAt").lean();
  console.log("Hostel Admin accounts (" + list.length + "):");
  for (const u of list) {
    const h = u.hostel ? await Hostel.findById(u.hostel).select("name verificationStatus").lean() : null;
    console.log("  " + u.name + " | " + u.email + " | " + (u.phone || "no phone") + " | hostel: " + (h ? h.name + " (" + h.verificationStatus + ")" : "none"));
  }
  await mongoose.disconnect();
})().catch((e) => { console.log("Error: " + e.message); process.exit(1); });
