const fs = require("fs");
const R = "C:\\Users\\hp\\OneDrive\\Desktop\\HostelCloud\\frontend\\src\\";
const D = R + "pages\\student\\StudentDashboard.jsx";
const W = R + "components\\warden\\WardenBanner.jsx";
let s = fs.readFileSync(D, "utf8");
const imp = "import Layout from '../../components/common/Layout'";
const m = s.match(/<Layout[^>]*>/g) || [];
const ic = s.split(imp).length - 1;
console.log("import count=" + ic + " | <Layout> tag count=" + m.length + (m[0] ? " :: " + m[0] : ""));
if (s.includes("StudentHostelBanner")) { console.log("Banner pehle se laga hai. Kuch change nahi."); process.exit(0); }
if (ic !== 1 || m.length !== 1) { console.log("ABORT: kuch change nahi hua. Output paste karo."); process.exit(1); }
s = s.replace(imp, imp + "\nimport StudentHostelBanner from '../../components/student/StudentHostelBanner'");
s = s.replace(m[0], m[0] + "\n      <StudentHostelBanner />");
fs.copyFileSync(D, D + ".bak");
fs.writeFileSync(D, s, "utf8");
console.log("UPDATED StudentDashboard.jsx");
let w = fs.readFileSync(W, "utf8");
const bad = "\u00c2\u00b7";
if (w.includes(bad)) { fs.copyFileSync(W, W + ".bak"); fs.writeFileSync(W, w.split(bad).join("\u00b7"), "utf8"); console.log("WardenBanner ka garbled dot theek kiya"); }
else console.log("WardenBanner mein garbled dot nahi mila (skip)");
