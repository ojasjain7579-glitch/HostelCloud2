const fs = require("fs");
const P = "src\\pages\\student\\StudentProfile.jsx";
let s = fs.readFileSync(P, "utf8");
if (s.includes("KycCard")) { console.log("Profile mein KycCard pehle se hai."); process.exit(0); }
const A = 'import VerifyCard from "./VerifyCard";';
const B = "<VerifyCard me={p}";
const a = s.split(A).length - 1, b = s.split(B).length - 1;
console.log("profile anchors: " + a + "," + b);
if (a !== 1 || b !== 1) { console.log("SKIP: profile mein card nahi joda. Warden page phir bhi chalega."); process.exit(0); }
s = s.replace(A, () => A + '\nimport KycCard from "../../components/student/KycCard";').replace(B, () => "<KycCard />\n\n        " + B);
fs.writeFileSync(P, s, "utf8");
console.log("UPDATED StudentProfile.jsx");
