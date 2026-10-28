const fs = require("fs");
const C = "src\\controllers\\roomController.js", R = "src\\routes\\roomRoutes.js";
let c = fs.readFileSync(C, "utf8"), r = fs.readFileSync(R, "utf8");
const cnt = (t, x) => t.split(x).length - 1;
console.log("controller mein getStudentAadhar: " + c.includes("getStudentAadhar") + " | updateStudentDetails: " + c.includes("updateStudentDetails"));
console.log("routes mein updateStudentDetails: " + r.includes("updateStudentDetails"));
const A1 = "const removeStudentFromRoom = async (req, res) => {";
const A2 = 'router.delete("/remove-student/:studentId"';
const A3 = "  removeStudentFromRoom,";
const need = [[c, A1, "controller removeStudentFromRoom"], [c, A3, "controller export"], [r, A2, "route delete remove-student"], [r, A3, "route import"]];
let bad = false;
need.forEach(([t, x, n]) => { const k = cnt(t, x); console.log((k === 1 ? "OK   " : "FAIL ") + n + " count=" + k); if (k !== 1) bad = true; });
if (bad) { console.log("ABORT: kuch change nahi hua. Upar ka output paste karo."); process.exit(1); }
const FN = `// Warden/admin only: sends the student's uploaded Aadhar image
const getStudentAadhar = async (req, res) => {
  try {
    const student = await User.findById(req.params.studentId);
    if (!student || student.role !== "student") return res.status(404).json({ message: "Student not found" });
    if (!canManage(req, student)) return res.status(403).json({ message: "This student belongs to a different hostel" });
    const rqs = await RoomRequest.find({ student: student._id, aadharImage: { $exists: true, $nin: ["", null] } }).sort({ createdAt: -1 });
    if (!rqs.length) return res.status(404).json({ message: "This student has no Aadhar upload on record. They were allotted without a room request." });
    for (const rq of rqs) {
      const fp = path.join(KYC_DIR, path.basename(rq.aadharImage));
      if (fs.existsSync(fp)) return res.sendFile(fp);
    }
    return res.status(404).json({ message: "Aadhar is on record but the image file is missing on the server." });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

`;
if (!c.includes("const getStudentAadhar")) {
  c = c.replace(A1, () => FN + A1).replace(A3, () => A3 + "\n  getStudentAadhar,");
  if (!r.includes("getStudentAadhar")) r = r.replace(A3, () => A3 + "\n  getStudentAadhar,");
  r = r.replace(A2, () => 'router.get("/student-aadhar/:studentId", protect, authorize("warden", "admin"), getStudentAadhar);\n' + A2);
}
fs.writeFileSync(C, c, "utf8"); fs.writeFileSync(R, r, "utf8");
console.log("UPDATED");
