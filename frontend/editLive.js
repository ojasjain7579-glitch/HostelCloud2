const fs = require("fs");
const P = "src\\pages\\HomePage.jsx";
let s = fs.readFileSync(P, "utf8");
const cnt = (a) => s.split(a).length - 1;
if (s.includes("LiveStats")) { console.log("Pehle se laga hai. Kuch change nahi."); process.exit(0); }
const M1 = '<div className="bg-[#16302B] overflow-hidden"';
const M2 = '<section id="features" className="lp-sec">';
const IMP = "MdSmartphone, MdMenu, MdClose,";
const CSSA = ".lp-word{animation";
const HP = "const HomePage = () => {";
const FURL = "family=Sora:wght@500;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=Instrument+Serif:ital@1";
const checks = [[M1], [M2], [IMP], [CSSA], [HP], [FURL]];
let bad = false;
checks.forEach(([a]) => { const c = cnt(a); console.log((c === 1 ? "OK   " : "FAIL ") + "count=" + c + " :: " + a.slice(0, 50)); if (c !== 1) bad = true; });
if (bad) { console.log("ABORT: kuch change nahi hua."); process.exit(1); }
const i = s.indexOf(M1), j = s.indexOf(M2);
if (j < i) { console.log("ABORT: order ulta."); process.exit(1); }
s = s.slice(0, i) + "<LiveStats />\n\n      " + s.slice(j);
s = s.replace(IMP, () => "MdSmartphone, MdMenu, MdClose, MdLocationOn, MdApartment, MdBed,");
s = s.replace(CSSA, () => "@keyframes lpBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}\n@keyframes lpPing{0%{transform:scale(1);opacity:.8}100%{transform:scale(1.9);opacity:0}}\n.lp-bob{animation:lpBob 3s ease-in-out infinite}\n.lp-ping{animation:lpPing 2s ease-out infinite}\n.lp-dots{background-image:radial-gradient(rgba(15,31,28,.35) 1.2px,transparent 1.2px);background-size:18px 18px}\n" + CSSA);
s = s.replace(HP, () => fs.readFileSync("live_comp.txt", "utf8") + HP);
s = s.replace(FURL, () => "family=Syne:wght@600;700;800&family=Outfit:wght@400;500;600;700&family=Fraunces:ital,wght@1,400");
s = s.split("'Sora'").join("'Syne'").split("'Plus Jakarta Sans'").join("'Outfit'").split("'Instrument Serif'").join("'Fraunces'");
s = s.split("@media(prefers-reduced-motion:reduce){.lp *{").join("@media(prefers-reduced-motion:reduce){.lp-bob,.lp-ping{animation:none!important}.lp *{");
fs.writeFileSync(P, s, "utf8");
console.log("UPDATED HomePage.jsx");
