const fs = require("fs");
const P = "src\\pages\\HomePage.jsx";
let s = fs.readFileSync(P, "utf8");
const cnt = (a) => s.split(a).length - 1;
const HP = "const HomePage = () => {";
const M1 = '<div className="bg-[#16302B] overflow-hidden"';
const M2 = '<section id="features" className="lp-sec">';
const R1 = 'import { Link } from "react-router-dom";';
const CSSA = ".lp-word{animation";
let bad = false;
[[HP], [R1], [CSSA]].forEach(([a]) => { const c = cnt(a); console.log((c === 1 ? "OK   " : "FAIL ") + "count=" + c + " :: " + a); if (c !== 1) bad = true; });
if (bad) { console.log("ABORT: kuch change nahi hua."); process.exit(1); }

// 1. remove the old stats/cities component if present, then insert the new one
const old = s.indexOf("function CityBar");
if (old >= 0) s = s.slice(0, old) + s.slice(s.indexOf(HP));
s = s.replace(HP, () => fs.readFileSync("live2_comp.txt", "utf8") + HP);

// 2. make sure <LiveStats /> replaces the marquee / old stats block
if (s.includes(M1)) {
  const i = s.indexOf(M1), j = s.indexOf(M2);
  if (j < i) { console.log("ABORT: order ulta."); process.exit(1); }
  s = s.slice(0, i) + "<LiveStats />\n\n      " + s.slice(j);
} else if (!s.includes("<LiveStats />")) {
  console.log("ABORT: <LiveStats /> ki jagah nahi mili."); process.exit(1);
}

// 3. icons (aliased, no clash)
if (!s.includes("LpPin")) s = s.replace(R1, () => R1 + '\nimport { MdLocationOn as LpPin, MdApartment as LpApt, MdBed as LpBed, MdCheckCircle as LpOk, MdMeetingRoom as LpRoom, MdTrendingUp as LpUp } from "react-icons/md";');

// 4. css
if (!s.includes("lpTravel")) {
  const css = "@keyframes lpBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}\n" +
    "@keyframes lpPing{0%{transform:scale(1);opacity:.8}100%{transform:scale(1.9);opacity:0}}\n" +
    "@keyframes lpTravel{0%{left:var(--x1);top:var(--y1);opacity:0}10%{opacity:1}90%{opacity:1}100%{left:var(--x2);top:var(--y2);opacity:0}}\n" +
    "@keyframes lpShine{from{transform:translateX(-120%) skewX(-18deg)}to{transform:translateX(420%) skewX(-18deg)}}\n" +
    ".lp-bob{animation:lpBob 3s ease-in-out infinite}\n.lp-ping{animation:lpPing 2s ease-out infinite}\n" +
    ".lp-travel{animation:lpTravel 3.2s ease-in-out infinite}\n.lp-shine{animation:lpShine 2.8s ease-in-out infinite}\n" +
    ".lp-glare{background:radial-gradient(circle at var(--gx,50%) var(--gy,50%),rgba(255,255,255,.5),transparent 55%);opacity:0;transition:opacity .25s}\n" +
    ".lp-tilt:hover .lp-glare{opacity:1}\n" +
    ".lp-dots{background-image:radial-gradient(rgba(15,31,28,.35) 1.2px,transparent 1.2px);background-size:18px 18px}\n" +
    ".lp-mapgrid{background-image:linear-gradient(rgba(125,249,193,.10) 1px,transparent 1px),linear-gradient(90deg,rgba(125,249,193,.10) 1px,transparent 1px);background-size:36px 36px}\n" +
    "@media(prefers-reduced-motion:reduce){.lp-bob,.lp-ping,.lp-travel,.lp-shine{animation:none!important}}\n";
  s = s.replace(CSSA, () => css + CSSA);
}

// 5. English only
const rep = [
  ["No more warden ke chakkar.", "No more chasing the warden."],
  ["No more warden ke chakkar", "No more chasing the warden"],
  ["Late night maggi club.", "Late night snack club."],
  ["Late night maggi club", "Late night snack club"],
  ["Maggi club is open", "Snack club is open"],
  ["Poora hostel, ek app mein", "Your whole hostel, in one app"],
  ["ek raat, ek hostel", "Your whole hostel, in one app"],
];
rep.forEach(([a, b]) => { s = s.split(a).join(b); });
fs.writeFileSync(P, s, "utf8");
console.log("UPDATED HomePage.jsx");
