require("dotenv").config();
const mongoose = require("mongoose");
(async () => {
  await mongoose.connect(process.env.MONGO_URI || process.env.MONGODB_URI || process.env.DATABASE_URL);
  const db = mongoose.connection.db;
  const a = await db.collection("hostels").updateOne({ name: /sunrise/i }, { $set: { city: "Indore" } });
  const b = await db.collection("hostels").updateOne({ name: /greenview/i }, { $set: { city: "Bhopal" } });
  console.log("Sunrise matched: " + a.matchedCount + " | Greenview matched: " + b.matchedCount);
  const all = await db.collection("hostels").find({}, { projection: { name: 1, city: 1, isActive: 1 } }).toArray();
  all.forEach((h) => console.log(" - " + h.name + " | city=" + h.city + " | active=" + h.isActive));
  await mongoose.disconnect();
})().catch((e) => { console.log("ERR:", e.message); process.exit(1); });
