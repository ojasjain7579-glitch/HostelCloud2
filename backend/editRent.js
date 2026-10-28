const fs = require("fs");
const P = "C:\\Users\\hp\\OneDrive\\Desktop\\HostelCloud\\frontend\\src\\pages\\warden\\RentTracker.jsx";
let s = fs.readFileSync(P, "utf8");
const a1 = "{p.student?.name}", a2 = "{p.student?.email}";
const c = x => s.split(x).length - 1;
console.log("anchor1 count=" + c(a1) + " anchor2 count=" + c(a2));
if (c(a1) !== 1 || c(a2) !== 1) { console.log("ABORT: kuch change nahi hua."); process.exit(1); }
s = s.split(a1).join('{p.student?.name || p.studentInfo?.name || "Deleted student"}');
s = s.split(a2).join("{p.student?.email || p.studentInfo?.email}");
fs.copyFileSync(P, P + ".bak");
fs.writeFileSync(P, s, "utf8");
console.log("UPDATED RentTracker.jsx");
