const fs = require("fs");
const p = "src/pages/student/Mess.jsx";
let s = fs.readFileSync(p, "utf8");
if (s.includes("MessBoard")) { console.log("ALREADY PATCHED - nothing to do"); process.exit(0); }
fs.writeFileSync(p + ".bak", s);

// 1) import
const a1 = 'import { MdRestaurant, MdCheckCircle';
let i = s.indexOf(a1);
if (i < 0) { console.log("FAIL: import anchor not found"); process.exit(1); }
s = s.slice(0, i) + 'import MessBoard from "../../components/hc/MessBoard";\n' + s.slice(i);

// 2) replace old weekly-menu card + specials grid with the new board
const start = s.indexOf("{days.length > 0 && (");
const anchor = s.indexOf('<div className="hk-card p-6 space-y-4 h-fit">');
if (start < 0 || anchor < 0) { console.log("FAIL: block anchors not found"); process.exit(1); }
const colClose = s.lastIndexOf("</div>", anchor);
const gridClose = s.lastIndexOf("</div>", colClose - 1);
if (gridClose < start) { console.log("FAIL: block order unexpected"); process.exit(1); }
s = s.slice(0, start) + '<div className="hk-card px-6 pb-6"><MessBoard mess={m} title="Daily menu" /></div>\n              ' + s.slice(gridClose + 6);

fs.writeFileSync(p, s);
console.log("PATCHED OK");
