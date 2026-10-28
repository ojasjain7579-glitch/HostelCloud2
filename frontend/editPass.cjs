const fs = require("fs");
const P = "src\\pages\\student\\Leave.jsx";
let s = fs.readFileSync(P, "utf8");
if (s.includes("gpStamp")) { console.log("Pehle se laga hai."); process.exit(0); }
const i = s.indexOf("function Pass("), j = s.indexOf("export default function StudentLeave");
const A1 = 'import { barPattern } from "../../utils/receipt";';
const A2 = "name={user && user.name}";
const n1 = s.split(A1).length - 1, n2 = s.split(A2).length - 1;
console.log("pass=" + i + " end=" + j + " import=" + n1 + " usage=" + n2);
if (i < 0 || j < i || n1 !== 1 || n2 !== 1) { console.log("ABORT: kuch change nahi hua."); process.exit(1); }
s = s.slice(0, i) + fs.readFileSync("pass_comp.txt", "utf8") + s.slice(j);
s = s.replace(A1, () => 'import { barPattern, stampSpec } from "../../utils/receipt";').replace(A2, () => 'name={user && user.name} hostel={(user && user.hostelName) || "HostelCloud"}');
fs.writeFileSync(P, s, "utf8");
console.log("UPDATED Leave.jsx");
