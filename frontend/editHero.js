const fs = require("fs");
const P = "src\\pages\\HomePage.jsx";
let s = fs.readFileSync(P, "utf8");
const cnt = (a) => s.split(a).length - 1;
const A1 = 'import { useState } from "react";';
const A2 = "const HomePage = () => {";
const H1 = "{/* Hero */}";
const H2 = "{/* Static sticker strip (does not move) */}";
if (s.includes("HeroFX")) { console.log("Naya hero pehle se laga hai. Kuch change nahi."); process.exit(0); }
const checks = [["import useState", cnt(A1)], ["HomePage start", cnt(A2)], ["Hero marker", cnt(H1)], ["Sticker strip marker", cnt(H2)], ["STICKERS", cnt("STICKERS") > 0 ? 1 : 0], ["FLOW", cnt("FLOW") > 0 ? 1 : 0]];
let bad = false;
checks.forEach(([n, c]) => { console.log((c === 1 ? "OK   " : "FAIL ") + n + " count=" + c); if (c !== 1) bad = true; });
if (bad) { console.log("ABORT: purana page wapas laao (Step 1) ya output paste karo. Kuch change nahi hua."); process.exit(1); }
const comps = fs.readFileSync("hero_comps.txt", "utf8");
const hero = fs.readFileSync("hero_jsx.txt", "utf8");
const i = s.indexOf(H1), j = s.indexOf(H2);
if (j < i) { console.log("ABORT: markers ulte hain."); process.exit(1); }
s = s.slice(0, i) + hero + s.slice(j);
s = s.replace(A2, () => comps + "\n" + A2);
s = s.replace(A1, () => 'import { useState, useEffect, useRef } from "react";');
fs.writeFileSync(P, s, "utf8");
console.log("UPDATED HomePage.jsx");
