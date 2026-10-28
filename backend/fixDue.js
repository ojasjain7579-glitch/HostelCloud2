require("dotenv").config();
const mongoose = require("mongoose");
(async () => {
  await mongoose.connect(process.env.MONGO_URI || process.env.MONGODB_URI || process.env.DATABASE_URL);
  const db = mongoose.connection.db;
  const args = process.argv.slice(2);
  const bad = await db.collection("payments").find({ $or: [{ dueDate: { $gt: new Date("2100-01-01") } }, { dueDate: { $lt: new Date("2020-01-01") } }] }).toArray();
  console.log("Galat due date wale bills: " + bad.length);
  bad.forEach(p => console.log("  id=" + p._id + " | " + p.month + " | due " + new Date(p.dueDate).toISOString().slice(0,10) + " | status " + p.status + " | " + (p.studentInfo && p.studentInfo.name || "")));
  if (args[0] && args[1]) {
    const d = new Date(args[1] + "T18:29:59.000Z");
    const r = await db.collection("payments").updateOne({ _id: new mongoose.Types.ObjectId(args[0]) }, { $set: { dueDate: d } });
    console.log("Updated: " + r.modifiedCount + " -> " + d.toISOString());
  }
  await mongoose.disconnect();
})().catch(e => { console.log("ERR:", e.message); process.exit(1); });
