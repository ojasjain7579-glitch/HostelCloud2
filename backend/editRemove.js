const fs = require("fs");
const B = "C:\\Users\\hp\\OneDrive\\Desktop\\HostelCloud\\";
const F = {
  ctl: B + "backend\\src\\controllers\\roomController.js",
  pay: B + "backend\\src\\models\\Payment.js",
  rt:  B + "backend\\src\\routes\\roomRoutes.js",
  sl:  B + "frontend\\src\\pages\\warden\\StudentList.jsx",
};
const S = {};
for (const k in F) S[k] = fs.readFileSync(F[k], "utf8");
const count = (s, a) => s.split(a).length - 1;

const A_FN1 = "const removeStudentFromRoom = async (req, res) => {";
const A_FN2 = "const updateRoom = async";
const A_PAY = "month: {";
const A_RT  = 'router.get("/:id", getRoomById);';
const A_H2  = '<h2 className="font-bold text-gray-800">Remove Student</h2>';
const A_BTN = '{removing ? "Removing..." : "Remove"}';

const checks = [
  ["ctl", A_FN1], ["ctl", A_FN2], ["pay", A_PAY], ["rt", A_RT], ["sl", A_H2], ["sl", A_BTN],
];
let bad = false;
for (const [k, a] of checks) {
  const c = count(S[k], a);
  console.log((c === 1 ? "OK   " : "FAIL ") + k + " anchor count=" + c + " :: " + a.slice(0, 50));
  if (c !== 1) bad = true;
}
if (bad) { console.log("ABORT: kuch change nahi hua."); process.exit(1); }

const NEWFN = String.raw`const removeStudentFromRoom = async (req, res) => {
  try {
    const student = await User.findById(req.params.studentId);
    if (!student) return res.status(404).json({ message: "Student not found" });
    if (student.role && student.role !== "student") {
      return res.status(400).json({ message: "Only student accounts can be removed here" });
    }
    if (!canManage(req, student)) return res.status(403).json({ message: "This student belongs to a different hostel" });

    const Payment = require("../models/Payment");
    const PendingSignup = require("../models/PendingSignup");
    const sid = student._id;
    const name = student.name;
    const oldRoomNumber = student.roomNumber || "";

    // 1. Room(s) se nikalo aur occupied sahi karo
    const or = [{ students: sid }];
    if (student.roomNumber) or.push({ roomNumber: student.roomNumber, hostel: student.hostel });
    const rooms = await Room.find({ $or: or });
    for (const room of rooms) {
      room.students = room.students.filter((id) => String(id) !== String(sid));
      room.occupied = room.students.length;
      await room.save();
    }

    // 2. Payment history rakho, bas student ka snapshot save karo
    await Payment.updateMany({ student: sid }, { $set: { studentInfo: { name: student.name, email: student.email, phone: student.phone, roomNumber: oldRoomNumber } } });

    // 3. Student ke personal records hatao (jin models mein User ka ref hai)
    const personal = ["Notification", "Otp", "RoomInvite", "RoomRequest", "Visitor", "Complaint", "Moment"];
    for (const n of personal) {
      let M;
      try { M = require("../models/" + n); } catch (e) { continue; }
      const paths = [];
      M.schema.eachPath((p, t) => { if (t.options && t.options.ref === "User") paths.push(p); });
      for (const p of paths) {
        const q = {};
        q[p] = sid;
        await M.deleteMany(q);
      }
    }

    // 4. Pending signup (wahi email/mobile)
    const or2 = [];
    if (student.email) or2.push({ email: student.email });
    if (student.phone) or2.push({ phone: student.phone });
    if (or2.length) await PendingSignup.deleteMany({ $or: or2 });

    // 5. Account hamesha ke liye delete
    await User.deleteOne({ _id: sid });

    res.status(200).json({ message: name + " removed" + (oldRoomNumber ? " from Room " + oldRoomNumber : "") + " and account deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};`;

const RT_NEW = `router.get(
  "/:id",
  protect,
  async (req, res, next) => {
    try {
      const r = await require("../models/Room").findById(req.params.id).select("hostel");
      if (!r) return res.status(404).json({ message: "Room not found" });
      if (req.user.role !== "admin" && String(r.hostel) !== String(req.user.hostel)) {
        return res.status(403).json({ message: "This room belongs to a different hostel" });
      }
      next();
    } catch (e) {
      res.status(404).json({ message: "Room not found" });
    }
  },
  getRoomById
);`;

const PAY_NEW = `studentInfo: {
      name: { type: String, default: "" },
      email: { type: String, default: "" },
      phone: { type: String, default: "" },
      roomNumber: { type: String, default: "" },
    },
    month: {`;

// controller
let c = S.ctl;
const i = c.indexOf(A_FN1), j = c.indexOf(A_FN2);
if (j <= i) { console.log("ABORT: function order ulta hai"); process.exit(1); }
S.ctl = c.slice(0, i) + NEWFN + "\n\n" + c.slice(j);
S.pay = S.pay.split(A_PAY).join(PAY_NEW);
S.rt  = S.rt.split(A_RT).join(RT_NEW);
S.sl  = S.sl.split(A_H2).join('<h2 className="font-bold text-gray-800">Delete Student Account</h2>');
S.sl  = S.sl.split(A_BTN).join('{removing ? "Deleting..." : "Delete permanently"}');

for (const k in F) {
  fs.copyFileSync(F[k], F[k] + ".bak");
  fs.writeFileSync(F[k], S[k], "utf8");
  console.log("UPDATED " + F[k]);
}
