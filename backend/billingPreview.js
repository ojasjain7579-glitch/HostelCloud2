require("dotenv").config();
const mongoose = require("mongoose");
const User = require("./src/models/User");
const Payment = require("./src/models/Payment");
const B = require("./src/services/billing");

const args = process.argv.slice(2);
const yes = args.includes("--yes");
(async () => {
  // 1. pure logic tests
  let ok = true;
  const t = (name, cond) => { console.log((cond ? "PASS " : "FAIL ") + name); if (!cond) ok = false; };
  const jan31 = new Date("2026-01-31T06:00:00Z");
  t("31 Jan -> due 28 Feb", B.fmtDate(B.cycleInfo(jan31, 1).dueDate) === "28 Feb 2026");
  t("31 Jan -> cycle 2 due 31 Mar", B.fmtDate(B.cycleInfo(jan31, 2).dueDate) === "31 Mar 2026");
  const oct15 = new Date("2026-10-15T08:00:00Z");
  const c1 = B.cycleInfo(oct15, 1);
  t("15 Oct -> due 15 Nov", B.fmtDate(c1.dueDate) === "15 Nov 2026");
  t("period label 15 Oct - 14 Nov", c1.label === "15 Oct 2026 - 14 Nov 2026");
  const due = c1.dueDate;
  t("on due day: 0 late", B.lateInfo(due, new Date(due.getTime() - 1000)).lateFee === 0);
  t("1 sec after due: 1 day = 100", B.lateInfo(due, new Date(due.getTime() + 1000)).lateFee === 100);
  t("25h after due: 2 days = 200", B.lateInfo(due, new Date(due.getTime() + 25 * 3600000)).lateFee === 200);
  console.log(ok ? "\nLOGIC OK\n" : "\nLOGIC PROBLEM\n");

  await mongoose.connect(process.env.MONGO_URI || process.env.MONGODB_URI || process.env.DATABASE_URL);

  // 2. optional: --setallot email YYYY-MM-DD  (TEST students only)
  const i = args.indexOf("--setallot");
  if (i >= 0) {
    const email = args[i + 1], date = new Date(args[i + 2] + "T08:00:00Z");
    if (!email || isNaN(date)) { console.log("Usage: --setallot email 2026-08-20"); process.exit(1); }
    const r = await User.collection.updateOne({ email: email.toLowerCase(), role: "student" }, { $set: { allottedAt: date } });
    console.log("allottedAt set for " + email + " -> " + date.toISOString() + " | matched " + r.matchedCount);
  }

  // 3. preview for all allotted students (nothing is written)
  const students = await User.find({ role: "student", roomNumber: { $nin: [null, ""] } }).select("-password").lean();
  console.log("Allotted students: " + students.length);
  for (const s of students) {
    const allot = await B.allotDateFor(s, false);
    const due = B.cyclesDue(allot, new Date());
    const have = await Payment.countDocuments({ student: s._id, cycleNo: { $type: "number" } });
    console.log("- " + s.name + " | room " + s.roomNumber + " | allotted " + B.fmtDate(allot) + " | bills due by now: " + due.length + " | already created: " + have);
    due.forEach((c) => console.log("    cycle " + c.cycleNo + ": " + c.label + " | due " + B.fmtDate(c.dueDate) + " | late now: Rs. " + B.lateInfo(c.dueDate).lateFee));
  }

  // 4. optional: remove OLD manual unpaid bills (no cycleNo)
  const legacy = await Payment.find({ cycleNo: null, status: { $ne: "paid" } }).select("month amount student").lean();
  console.log("\nOld manual unpaid bills (no cycle): " + legacy.length);
  legacy.forEach((p) => console.log("  - " + p.month + " | Rs. " + p.amount));
  if (args.includes("--purge-legacy")) {
    if (!yes) console.log("Dry run. Delete karne ke liye --yes bhi lagao.");
    else { const d = await Payment.deleteMany({ _id: { $in: legacy.map((p) => p._id) } }); console.log("Deleted: " + d.deletedCount); }
  }
  await mongoose.disconnect();
})().catch((e) => { console.log("ERR:", e.message); process.exit(1); });
