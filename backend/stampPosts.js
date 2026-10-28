require("dotenv").config();
const mongoose = require("mongoose");
const yes = process.argv.includes("--yes");
(async () => {
  await mongoose.connect(process.env.MONGO_URI || process.env.MONGODB_URI || process.env.DATABASE_URL);
  const db = mongoose.connection.db;
  for (const col of ["notices", "moments"]) {
    const docs = await db.collection(col).find({ $or: [{ hostel: { $exists: false } }, { hostel: null }] }).toArray();
    let stamped = 0, admin = 0, orphan = 0;
    for (const d of docs) {
      const u = await db.collection("users").findOne({ _id: d.postedBy }, { projection: { name: 1, hostel: 1, role: 1 } });
      if (!u) { orphan++; continue; }
      if (u.role === "admin") { admin++; continue; }
      stamped++;
      if (yes) await db.collection(col).updateOne({ _id: d._id }, { $set: { hostel: u.hostel, posterName: u.name || "" } });
    }
    console.log(col + ": " + docs.length + " purani | stamp hongi: " + stamped + " | admin ki (global, skip): " + admin + " | warden pehle hi delete (hostel pata nahi): " + orphan);
  }
  console.log(yes ? "DONE" : "Dry run. Asli ke liye: node stampPosts.js --yes");
  await mongoose.disconnect();
})().catch(e => { console.log("ERR:", e.message); process.exit(1); });
