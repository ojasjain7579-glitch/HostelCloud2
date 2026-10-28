require("dotenv").config();
const mongoose = require("mongoose");
(async () => {
  await mongoose.connect(process.env.MONGO_URI || process.env.MONGODB_URI || process.env.DATABASE_URL);
  const db = mongoose.connection.db;
  const rooms = await db.collection("rooms").find({ "students.0": { $exists: true } }).toArray();
  for (const r of rooms) for (const sid of r.students) {
    const u = await db.collection("users").findOne({ _id: sid }, { projection: { name: 1, email: 1, roomNumber: 1 } });
    console.log("Room " + r.roomNumber + " (" + r.hostel + ") -> " + (u ? u.name + " | user.roomNumber=" + JSON.stringify(u.roomNumber) : "USER NAHI HAI"));
  }
  await mongoose.disconnect();
})();
