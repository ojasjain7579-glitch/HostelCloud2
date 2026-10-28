const fs = require("fs");
const P = "src\\pages\\HomePage.jsx";
let s = fs.readFileSync(P, "utf8");
const NEW = "@import url('https://fonts.googleapis.com/css2?family=Manrope:wght@600;700;800&family=Inter:ital,wght@0,400;0,500;0,600;0,700;1,600&display=swap');";
const re = /@import url\('https:\/\/fonts\.googleapis\.com\/css2\?[^']*'\);/;
if (!re.test(s)) { console.log("ABORT: font import nahi mila. Kuch change nahi hua."); process.exit(1); }
s = s.replace(re, () => NEW);
["Syne", "Sora"].forEach((n) => { s = s.split("'" + n + "'").join("'Manrope'"); });
["Outfit", "Plus Jakarta Sans", "Fraunces", "Instrument Serif"].forEach((n) => { s = s.split("'" + n + "'").join("'Inter'"); });
s = s.split("font-style:italic;font-weight:400").join("font-style:italic;font-weight:600");
const had = s.includes("ek raat, ek hostel");
s = s.split("ek raat, ek hostel").join("Poora hostel, ek app mein");
fs.writeFileSync(P, s, "utf8");
console.log("OK fonts: Manrope + Inter | tagline badla: " + had);
console.log("LiveStats (numbers + city cards) laga hai: " + s.includes("LiveStats"));
