require("dotenv").config();
const mongoose = require("mongoose");
const User = require("./src/models/User");
const Room = require("./src/models/Room");
const Payment = require("./src/models/Payment");
const PendingSignup = require("./src/models/PendingSignup");

const args = process.argv.slice(2);
const yes = args.includes("--yes");
const list = args.includes("--list");
const emails = args.filter(a => !a.startsWith("--")).map(e => e.toLowerCase().trim());

(async () => {
  await mongoose.connect(process.env.MONGO_URI || process.env.MONGODB_URI || process.env.DATABASE_URL);

  if (list) {
    const us = await User.find({ role: "student", $or: [{ roomNumber: null }, { roomNumber: "" }] }).select("name email phone hostel createdAt").lean();
    console.log("Bina room wale students: " + us.length);
    us.forEach(u => console.log(" - " + u.name + " | " + u.email + " | " + u.phone + " | joined " + (u.createdAt ? new Date(u.createdAt).toISOString().slice(0, 10) : "?")));
    await mongoose.disconnect();
    return;
  }

  if (!emails.length) { console.log("Usage: node cleanStudent.js email1 email2 [--yes]   ya   node cleanStudent.js --list"); process.exit(1); }
  console.log(yes ? "MODE: ASLI DELETE" : "MODE: DRY RUN (kuch delete nahi hoga, --yes lagao)");

  for (const email of emails) {
    console.log("\n=== " + email + " ===");
    const u = await User.findOne({ email });
    if (!u) {
      const pc = await PendingSignup.countDocuments({ email });
      console.log("User nahi mila. Pending signup: " + pc);
      if (yes && pc) { await PendingSignup.deleteMany({ email }); console.log("Pending signup hata diya"); }
      continue;
    }
    if (u.role !== "student") { console.log("SKIP: role = " + u.role + " (sirf student delete hote hain)"); continue; }
    const or = [{ students: u._id }];
    if (u.roomNumber) or.push({ roomNumber: u.roomNumber, hostel: u.hostel });
    const rooms = await Room.find({ $or: or });
    console.log("Naam: " + u.name + " | room: " + (u.roomNumber || "none") + " | rooms mein entry: " + rooms.length);
    if (!yes) continue;

    for (const r of rooms) {
      r.students = r.students.filter(id => String(id) !== String(u._id));
      r.occupied = r.students.length;
      await r.save();
      console.log("Room " + r.roomNumber + " ab " + r.occupied + "/" + r.capacity);
    }
    const pu = await Payment.updateMany({ student: u._id }, { $set: { studentInfo: { name: u.name, email: u.email, phone: u.phone, roomNumber: u.roomNumber || "" } } });
    console.log("Payments snapshot: " + (pu.modifiedCount ?? pu.nModified));
    for (const n of ["Notification", "Otp", "RoomInvite", "RoomRequest", "Visitor", "Complaint", "Moment"]) {
      let M; try { M = require("./src/models/" + n); } catch (e) { continue; }
      const paths = [];
      M.schema.eachPath((p, t) => { if (t.options && t.options.ref === "User") paths.push(p); });
      for (const p of paths) { const q = {}; q[p] = u._id; const d = await M.deleteMany(q); if (d.deletedCount) console.log(n + "." + p + ": " + d.deletedCount + " hataye"); }
    }
    await PendingSignup.deleteMany({ $or: [{ email: u.email }, { phone: u.phone }] });
    await User.deleteOne({ _id: u._id });
    console.log("DELETED: " + email);
  }
  await mongoose.disconnect();
})().catch(e => { console.log("ERR:", e.message); process.exit(1); });
