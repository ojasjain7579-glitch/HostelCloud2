require("dotenv").config();
const fs = require("fs");
const mongoose = require("mongoose");
const yes = process.argv.includes("--yes");
const BASIC = ["WiFi", "Study Table", "Study Chair", "Bed with Mattress", "Cupboard", "Attached Bathroom", "Ceiling Fan", "LED Lights", "24x7 Water", "RO Drinking Water", "Geyser (Hot Water)", "Power Backup", "Laundry Access", "CCTV Corridor"];
const PREMIUM = ["AC", "Balcony"];
(async () => {
  await mongoose.connect(process.env.MONGO_URI || process.env.MONGODB_URI || process.env.DATABASE_URL);
  const col = mongoose.connection.db.collection("rooms");
  const rooms = await col.find({}).toArray();
  if (yes) { fs.writeFileSync("rooms_facilities_backup.json", JSON.stringify(rooms, null, 2)); console.log("Backup bana: rooms_facilities_backup.json"); }
  const byHostel = {};
  rooms.forEach((r) => { (byHostel[String(r.hostel)] = byHostel[String(r.hostel)] || []).push(Number(r.rent) || 0); });
  const cut = {};
  for (const h in byHostel) {
    const a = byHostel[h].slice().sort((x, y) => x - y);
    cut[h] = { min: a[0], p60: a[Math.floor(a.length * 0.6)] };
  }
  let prem = 0, changed = 0;
  for (const r of rooms) {
    const c = cut[String(r.hostel)];
    const isPrem = c.p60 > c.min && (Number(r.rent) || 0) >= c.p60;
    const want = isPrem ? BASIC.concat(PREMIUM) : BASIC;
    const have = Array.isArray(r.facilities) ? r.facilities : [];
    const seen = new Set(have.map((f) => String(f).toLowerCase()));
    const merged = have.slice();
    want.forEach((f) => { if (!seen.has(f.toLowerCase())) merged.push(f); });
    if (isPrem) prem++;
    if (merged.length !== have.length) { changed++; if (yes) await col.updateOne({ _id: r._id }, { $set: { facilities: merged } }); }
  }
  console.log("Rooms: " + rooms.length + " | premium (AC + Balcony): " + prem + " | update hone wale: " + changed);
  for (const h in cut) console.log(" hostel " + h + ": min rent " + cut[h].min + ", premium cut-off " + cut[h].p60);
  console.log(yes ? "DONE" : "Dry run. Asli ke liye: node addFacilities.js --yes");
  await mongoose.disconnect();
})().catch((e) => { console.log("ERR:", e.message); process.exit(1); });
