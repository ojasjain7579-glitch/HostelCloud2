const fs = require("fs");
const P = "src\\pages\\student\\StudentDashboard.jsx";
let s = fs.readFileSync(P, "utf8");
if (s.includes("jump-to-new")) { console.log("Pehle se laga hai."); process.exit(0); }
const m = s.indexOf("jump to</p>");
if (m < 0) { console.log("ABORT: 'jump to' nahi mila. Kuch change nahi hua."); process.exit(1); }
const a = s.lastIndexOf("<Reveal>", m);
const b = s.indexOf("</Reveal>", m);
if (a < 0 || b < 0 || a > m) { console.log("ABORT: block ki hadd nahi mili."); process.exit(1); }
const block = fs.readFileSync("jt_block.txt", "utf8").trim();
s = s.slice(0, a) + "{/* jump-to-new */}\n        " + block + s.slice(b + "</Reveal>".length);
fs.writeFileSync(P, s, "utf8");
console.log("UPDATED StudentDashboard.jsx");
