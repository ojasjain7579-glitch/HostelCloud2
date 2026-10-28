const fs = require("fs");
const F = { c: "src\\controllers\\roomController.js", r: "src\\routes\\roomRoutes.js", us: "src\\models\\User.js", rr: "src\\models\\RoomRequest.js" };
const S = {}; for (const k in F) S[k] = fs.readFileSync(F[k], "utf8");
if (S.c.includes("HC-PARENT")) { console.log("Pehle se laga hai."); process.exit(0); }
const FIELDS = '    parentPhone: { type: String, default: "", trim: true },\n    college: { type: String, default: "", trim: true },\n    course: { type: String, default: "", trim: true },\n';
let bad = false;
const need = (ok, name) => { console.log((ok ? "OK   " : "FAIL ") + name); if (!ok) bad = true; };
const A_US = "    // Saved filename inside uploads/profiles";
const A_RR = "    // Only the saved filename is stored (inside uploads/kyc), never a public URL";
need(S.us.includes(A_US), "User model anchor");
need(S.rr.includes(A_RR), "RoomRequest model anchor");
const iC = S.c.indexOf("const createRoomRequest"), iG = S.c.indexOf("const getRoomRequests"), iA = S.c.indexOf("const getAllottedStudents"), iR = S.c.indexOf("const removeStudentFromRoom");
need(iC >= 0 && iG > iC && iA > iG && iR > iA, "controller functions order");
const exC = S.c.lastIndexOf("  removeStudentFromRoom,");
need(exC > iR, "controller export");
need(S.r.split("  removeStudentFromRoom,").length - 1 === 1, "route import");
need(S.r.split('router.delete("/remove-student/:studentId"').length - 1 === 1, "route delete line");
const A_ROOM = "const room = await Room.findById(roomId);";
const A_IMG = "aadharImage: req.file.filename,";
const A_POP = 'const populated = await request.populate("room student", "roomNumber type rent name email");';
const A_SP = '.populate("student", "name email phone")';
const pRoom = S.c.indexOf(A_ROOM, iC), pImg = S.c.indexOf(A_IMG, iC), pPop = S.c.indexOf(A_POP, iC), pSp = S.c.indexOf(A_SP, iG);
need(pRoom > iC && pImg > iC && pPop > iC && pSp > iG, "createRoomRequest anchors");
if (bad) { console.log("ABORT: kuch change nahi hua. Upar ka output paste karo."); process.exit(1); }

let c = S.c;
// work from the bottom of the file upwards so earlier positions stay valid
const gEnd = c.indexOf("\n};", iA) + 3;
const NEWG = `const getAllottedStudents = async (req, res) => {
  try {
    const rooms = await Room.find({ ...hostelFilter(req), occupied: { $gt: 0 } })
      .populate("students", "name email phone roomNumber parentPhone college course")
      .sort({ roomNumber: 1 })
      .lean();
    const ids = [];
    rooms.forEach((r) => (r.students || []).forEach((s) => { if (s) ids.push(s._id); }));
    const reqs = await RoomRequest.find({ student: { $in: ids } }).sort({ createdAt: -1 }).select("student aadharNumber parentPhone college course").lean();
    const map = {};
    reqs.forEach((q) => {
      const k = String(q.student);
      const m = map[k] || (map[k] = { aadharNumber: "", parentPhone: "", college: "", course: "" });
      ["aadharNumber", "parentPhone", "college", "course"].forEach((f) => { if (!m[f] && q[f]) m[f] = q[f]; });
    });
    rooms.forEach((r) => {
      r.students = (r.students || []).filter(Boolean).map((s) => {
        const m = map[String(s._id)] || {};
        return { ...s, parentPhone: s.parentPhone || m.parentPhone || "", college: s.college || m.college || "", course: s.course || m.course || "", aadharNumber: m.aadharNumber || "" };
      });
    });
    res.status(200).json(rooms);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};`;
const UPD = `const updateStudentDetails = async (req, res) => {
  try {
    const student = await User.findById(req.params.studentId);
    if (!student || student.role !== "student") return res.status(404).json({ message: "Student not found" });
    if (!canManage(req, student)) return res.status(403).json({ message: "This student belongs to a different hostel" });
    const parentPhone = String(req.body.parentPhone || "").replace(/\\D/g, "");
    if (parentPhone && !/^\\d{10}$/.test(parentPhone)) return res.status(400).json({ message: "Parents mobile number must be exactly 10 digits" });
    student.parentPhone = parentPhone;
    student.college = String(req.body.college || "").trim();
    student.course = String(req.body.course || "").trim();
    await student.save();
    res.status(200).json({ message: "Details saved", parentPhone: student.parentPhone, college: student.college, course: student.course });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

`;
const VAL = `// HC-PARENT
    const parentPhone = String(req.body.parentPhone || "").replace(/\\D/g, "");
    const college = String(req.body.college || "").trim();
    const course = String(req.body.course || "").trim();
    if (!/^\\d{10}$/.test(parentPhone)) { removeUploadedFile(req.file); return res.status(400).json({ message: "Parents mobile number must be exactly 10 digits" }); }
    if (!college) { removeUploadedFile(req.file); return res.status(400).json({ message: "Please enter your college or coaching name" }); }
    const room = await Room.findById(roomId);`;
// 1) exports + insert updateStudentDetails before removeStudentFromRoom, replace getAllottedStudents
c = c.slice(0, exC) + "  removeStudentFromRoom,\n  updateStudentDetails," + c.slice(exC + "  removeStudentFromRoom,".length);
c = c.slice(0, iR) + UPD + c.slice(iR);
c = c.slice(0, iA) + NEWG + c.slice(gEnd);
// 2) getRoomRequests populate (position pSp is before iA so still valid)
c = c.slice(0, pSp) + '.populate("student", "name email phone parentPhone college course")' + c.slice(pSp + A_SP.length);
// 3) createRoomRequest edits (positions before iG are still valid, bottom-up)
c = c.slice(0, pPop) + 'await User.findByIdAndUpdate(req.user._id, { parentPhone, college, course });\n    ' + c.slice(pPop);
c = c.slice(0, pImg) + "aadharImage: req.file.filename,\n      parentPhone,\n      college,\n      course," + c.slice(pImg + A_IMG.length);
c = c.slice(0, pRoom) + VAL + c.slice(pRoom + A_ROOM.length);
S.c = c;
S.us = S.us.replace(A_US, () => FIELDS + A_US);
S.rr = S.rr.replace(A_RR, () => FIELDS + A_RR);
let r = S.r;
r = r.replace("  removeStudentFromRoom,", () => "  removeStudentFromRoom,\n  updateStudentDetails,");
r = r.replace('router.delete("/remove-student/:studentId"', () => 'router.put("/student-details/:studentId", protect, authorize("warden", "admin"), updateStudentDetails);\nrouter.delete("/remove-student/:studentId"');
S.r = r;
for (const k in F) fs.writeFileSync(F[k], S[k], "utf8");
console.log("UPDATED backend (parents + college + aadhar list + student-details)");
