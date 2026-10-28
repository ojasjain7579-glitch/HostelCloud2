require("dotenv").config();
const mongoose = require("mongoose");
(async () => {
  await mongoose.connect(process.env.MONGO_URI || process.env.MONGODB_URI || process.env.DATABASE_URL);
  const db = mongoose.connection.db;
  const rooms = await db.collection("rooms").find({}).toArray();
  let bad = 0;
  for (const r of rooms) {
    const ids = r.students || [];
    const alive = await db.collection("users").countDocuments({ _id: { $in: ids } });
    if (r.occupied !== ids.length || alive !== ids.length) { bad++; console.log("BAD room " + r.roomNumber + " hostel " + r.hostel + " occupied=" + r.occupied + " students=" + ids.length + " alive=" + alive); }
  }
  console.log("Rooms checked: " + rooms.length + ", bad: " + bad);
  const snaps = await db.collection("payments").countDocuments({ "studentInfo.name": { $exists: true } });
  console.log("Payments with snapshot: " + snaps);
  const orphanOtps = await db.collection("otps").countDocuments({});
  console.log("OTP docs: " + orphanOtps);
  await mongoose.disconnect();
})().catch(e => { console.log("ERR:", e.message); process.exit(1); });
