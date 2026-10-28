require("dotenv").config();
const fs = require("fs"), path = require("path");
const mongoose = require("mongoose");
const walk = (d, out = []) => { try { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) { if (f.name !== "node_modules") walk(p, out); } else out.push(p); } } catch (e) {} return out; };
(async () => {
  await mongoose.connect(process.env.MONGO_URI || process.env.MONGODB_URI || process.env.DATABASE_URL);
  const db = mongoose.connection.db;
  const files = walk("uploads");
  console.log("uploads mein files: " + files.length);
  const students = await db.collection("users").find({ role: "student", roomNumber: { $nin: [null, ""] } }, { projection: { name: 1 } }).toArray();
  for (const s of students) {
    const rq = await db.collection("roomrequests").find({ student: s._id }).toArray();
    const withImg = rq.filter((r) => r.aadharImage);
    console.log("\n" + s.name + " | requests: " + rq.length + " | Aadhar image wali: " + withImg.length);
    withImg.forEach((r) => { const hit = files.find((f) => path.basename(f) === path.basename(r.aadharImage)); console.log("   " + r.aadharImage + " -> " + (hit ? "FILE MILI: " + hit : "FILE NAHI MILI")); });
  }
  await mongoose.disconnect();
})().catch((e) => { console.log("ERR:", e.message); process.exit(1); });
