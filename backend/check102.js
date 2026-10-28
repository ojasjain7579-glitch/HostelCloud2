require("dotenv").config();
const mongoose = require("mongoose");
(async () => {
  const uri = process.env.MONGO_URI || process.env.MONGODB_URI || process.env.DATABASE_URL;
  if (!uri) { console.log("DB URI env variable nahi mila"); process.exit(1); }
  await mongoose.connect(uri);
  const db = mongoose.connection.db;
  const cols = (await db.listCollections().toArray()).map(c => c.name);
  console.log("COLLECTIONS:", cols.join(", "));
  const rooms = await db.collection("rooms").find({ roomNumber: { $in: ["102", 102] } }).toArray();
  for (const r of rooms) {
    console.log("\n--- ROOM DOC ---");
    console.log(JSON.stringify(r, null, 2));
    for (const sid of (r.students || [])) {
      const u = await db.collection("users").findOne({ _id: sid }, { projection: { name: 1, email: 1, roomNumber: 1, hostel: 1, role: 1 } });
      console.log("student id", String(sid), "=>", u ? JSON.stringify(u) : "USER EXIST NAHI KARTA (orphan)");
    }
  }
  const us = await db.collection("users").find({ roomNumber: { $in: ["102", 102] } }, { projection: { name: 1, email: 1, roomNumber: 1, hostel: 1 } }).toArray();
  console.log("\nUsers jinke roomNumber 102 hai:", JSON.stringify(us));
  await mongoose.disconnect();
})().catch(e => { console.log("ERR:", e.message); process.exit(1); });
