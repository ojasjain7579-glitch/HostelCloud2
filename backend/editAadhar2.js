const fs = require("fs");
const P = "src\\controllers\\roomController.js";
let c = fs.readFileSync(P, "utf8");
const M = "// Warden/admin only: sends the student's latest uploaded Aadhar image";
const E = "const removeStudentFromRoom = async (req, res) => {";
const i = c.indexOf(M), j = c.indexOf(E);
console.log("marker=" + i + " end=" + j);
if (i < 0 || j < i) { console.log("ABORT: kuch change nahi hua."); process.exit(1); }
const FN = `// Warden/admin only: sends the student's uploaded Aadhar image (tries every request until a file is found)
const getStudentAadhar = async (req, res) => {
  try {
    const student = await User.findById(req.params.studentId);
    if (!student || student.role !== "student") return res.status(404).json({ message: "Student not found" });
    if (!canManage(req, student)) return res.status(403).json({ message: "This student belongs to a different hostel" });
    const rqs = await RoomRequest.find({ student: student._id, aadharImage: { $exists: true, $nin: ["", null] } }).sort({ createdAt: -1 });
    if (!rqs.length) return res.status(404).json({ message: "This student has no Aadhar upload on record. They were allotted without a room request." });
    for (const rq of rqs) {
      if (!rq.aadharImage) continue;
      const fp = path.join(KYC_DIR, path.basename(rq.aadharImage));
      if (fs.existsSync(fp)) return res.sendFile(fp);
    }
    return res.status(404).json({ message: "Aadhar is on record but the image file is missing on the server." });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

`;
c = c.slice(0, i) + FN + c.slice(j);
fs.writeFileSync(P, c, "utf8");
console.log("UPDATED roomController.js");
