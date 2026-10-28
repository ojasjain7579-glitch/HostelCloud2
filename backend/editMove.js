const fs = require("fs");
const I = "src\\controllers\\roomInviteController.js", R = "src\\controllers\\roomController.js";
let a = fs.readFileSync(I, "utf8"), b = fs.readFileSync(R, "utf8");
if (a.includes("HC-MOVE") || b.includes("HC-MOVE")) { console.log("Pehle se laga hai. Kuch change nahi."); process.exit(0); }
const cnt = (t, x) => t.split(x).length - 1;
const E = [
  [a, "old.occupied = Math.max(0, old.occupied - 1);", "old.occupied = old.students.length; // HC-MOVE"],
  [a, "legacy.occupied -= 1;", "legacy.students = legacy.students.filter((id) => String(id) !== String(student._id));\n          legacy.occupied = legacy.students.length;"],
  [a, "    invite.status = status;", "    try {\n      const ws = await User.find({ role: \"warden\", hostel: invite.room.hostel }).select(\"_id\");\n      for (const w of ws) await createNotification({ userId: w._id, title: status === \"accepted\" ? \"Room offer accepted\" : \"Room offer declined\", message: (req.user.name || \"A student\") + \" \" + status + \" the offer for Room \" + invite.room.roomNumber + \".\", type: \"room\", link: \"/warden/room-allotment\" });\n    } catch (e) {}\n    invite.status = status;"],
  [b, "await User.findByIdAndUpdate(request.student, { roomNumber: room.roomNumber });", "await User.findByIdAndUpdate(request.student, { roomNumber: room.roomNumber });\n      // HC-MOVE: leave any other room first, so the student is never in two rooms\n      const olds = await Room.find({ students: request.student, _id: { $ne: room._id } });\n      for (const o of olds) { o.students = o.students.filter((id) => String(id) !== String(request.student)); o.occupied = o.students.length; await o.save(); }"],
];
let bad = false;
E.forEach(([t, x], i) => { const c = cnt(t, x); console.log((c === 1 ? "OK   " : "FAIL ") + (i + 1) + " count=" + c); if (c !== 1) bad = true; });
if (bad) { console.log("ABORT: kuch change nahi hua."); process.exit(1); }
a = a.replace(E[0][1], () => E[0][2]).replace(E[1][1], () => E[1][2]).replace(E[2][1], () => E[2][2]);
b = b.replace(E[3][1], () => E[3][2]);
fs.writeFileSync(I, a, "utf8"); fs.writeFileSync(R, b, "utf8");
console.log("UPDATED invite + room controllers");
