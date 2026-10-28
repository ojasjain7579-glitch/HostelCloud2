require("dotenv").config();
const fs = require("fs");
const mongoose = require("mongoose");
(async () => {
  const uri = process.env.MONGO_URI || process.env.MONGODB_URI || process.env.DATABASE_URL;
  await mongoose.connect(uri);
  const db = mongoose.connection.db;
  const rooms = await db.collection("rooms").find({}).toArray();
  fs.writeFileSync("rooms_backup.json", JSON.stringify(rooms, null, 2));
  console.log("Backup bana: rooms_backup.json (" + rooms.length + " rooms)");
  let changed = 0;
  for (const r of rooms) {
    const ids = r.students || [];
    const found = await db.collection("users").find({ _id: { $in: ids } }, { projection: { _id: 1 } }).toArray();
    const alive = new Set(found.map(u => String(u._id)));
    const clean = ids.filter(id => alive.has(String(id)));
    const orphans = ids.length - clean.length;
    if (orphans > 0 || r.occupied !== clean.length) {
      console.log("FIX room " + r.roomNumber + " (hostel " + r.hostel + "): occupied " + r.occupied + " -> " + clean.length + ", orphans hataye: " + orphans);
      await db.collection("rooms").updateOne({ _id: r._id }, { $set: { students: clean, occupied: clean.length } });
      changed++;
    }
  }
  console.log("Total rooms fix hue:", changed);
  // report only: user ka roomNumber hai par room ke students mein nahi
  const users = await db.collection("users").find({ role: "student", roomNumber: { $nin: [null, "", undefined] } }, { projection: { name: 1, email: 1, roomNumber: 1, hostel: 1 } }).toArray();
  for (const u of users) {
    const room = await db.collection("rooms").findOne({ roomNumber: String(u.roomNumber), hostel: u.hostel });
    const ok = room && (room.students || []).some(id => String(id) === String(u._id));
    console.log((ok ? "OK      " : "MISMATCH") + " " + u.name + " | room " + u.roomNumber + " | hostel " + u.hostel);
  }
  await mongoose.disconnect();
})().catch(e => { console.log("ERR:", e.message); process.exit(1); });
