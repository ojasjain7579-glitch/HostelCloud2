const fs = require("fs");
const P = "src\\pages\\warden\\StudentList.jsx";
let s = fs.readFileSync(P, "utf8");
const R = [
  ["linear-gradient(160deg,#1B1740 0%,#2A2561 50%,#3B2A66 100%)", "linear-gradient(160deg,#2B5A4D 0%,#336B5B 55%,#2F5F52 100%)"],
  ["linear-gradient(160deg,#2A2561,#1E1A47)", "linear-gradient(160deg,#2F5F52,#244A40)"],
  ["rgba(196,168,255,.35)", "rgba(125,249,193,.25)"],
  ["rgba(255,143,208,.16)", "rgba(255,201,60,.14)"],
  ["rgba(27,23,64,.4)", "rgba(15,31,28,.35)"],
  ['color="#FF8FD0"', 'color="#FF8A5C"'],
  ["#1B1740", "#0F1F1C"],
  ["#C4A8FF", "#5CC8FF"],
  ["#FF8FD0", "#FFC93C"],
];
let miss = 0;
R.forEach(([a, b]) => { if (s.includes(a)) s = s.split(a).join(b); else { miss++; console.log("SKIP: " + a.slice(0, 40)); } });
fs.writeFileSync(P, s, "utf8");
console.log("UPDATED colors | skip: " + miss);
