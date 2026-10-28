require("dotenv").config();
const mongoose = require("mongoose");
(async () => {
  await mongoose.connect(process.env.MONGO_URI || process.env.MONGODB_URI || process.env.DATABASE_URL);
  const db = mongoose.connection.db;
  const r = await db.collection("users").updateOne({ email: "khusi@gmail.com", $or: [{ roomNumber: null }, { roomNumber: "" }] }, { $set: { roomNumber: "104" } });
  console.log("matched:", r.matchedCount, "modified:", r.modifiedCount);
  await mongoose.disconnect();
})();
