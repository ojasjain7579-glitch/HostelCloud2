const fs = require("fs");
const P = "src\\routes\\roomRoutes.js";
let s = fs.readFileSync(P, "utf8");
if (s.includes("HC-KYC")) { console.log("Pehle se laga hai."); process.exit(0); }
const A = 'router.get("/allotted-students"';
const n = s.split(A).length - 1;
console.log("anchor allotted-students count=" + n);
if (n !== 1) { console.log("ABORT: kuch change nahi hua."); process.exit(1); }
s = s.replace(A, () => fs.readFileSync("kyc_block.txt", "utf8") + A);
fs.writeFileSync(P, s, "utf8");
console.log("UPDATED roomRoutes.js");
