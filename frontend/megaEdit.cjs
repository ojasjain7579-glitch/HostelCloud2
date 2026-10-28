const fs = require("fs");
const touched = [];
const has = (f) => fs.existsSync(f);
const bak = (f) => { if (!has(f + ".preMega.bak")) fs.copyFileSync(f, f + ".preMega.bak"); if (!touched.includes(f)) touched.push(f); };
const log = (ok, n) => console.log((ok ? "OK   " : "SKIP ") + n);
const cnt = (t, x) => t.split(x).length - 1;

// 1. HostelsSection replaced (known exports: default, imgUrl, TYPE_META)
if (has("src/components/landing/HostelsSection.jsx")) { bak("src/components/landing/HostelsSection.jsx"); fs.copyFileSync("src/components/landing/HostelsSection.new.jsx", "src/components/landing/HostelsSection.jsx"); log(true, "Hostels section (English, new design)"); }

// 2. HomePage guarded edits
const HP = "src/pages/HomePage.jsx";
if (has(HP)) {
  let s = fs.readFileSync(HP, "utf8"); const o = s;
  const cut = (id) => {
    const a = s.indexOf('<section id="' + id + '"'); if (a < 0) return false;
    const b = s.indexOf("</section>", a); if (b < 0) return false;
    if (s.slice(a + 8, b).includes("<section")) return false;
    s = s.slice(0, a) + s.slice(b + "</section>".length); return true;
  };
  log(cut("vibes"), "Vibes (sticker wall) section removed");
  log(cut("mess"), "Mess section removed from front page");
  let nav = 0;
  [', ["Vibes", "#vibes"]', ', ["Mess", "#mess"]', '["Vibes", "#vibes"], ', '["Mess", "#mess"], '].forEach((x) => { if (s.includes(x)) { s = s.split(x).join(""); nav++; } });
  log(nav > 0, "Vibes and Mess nav links removed");
  const chai = /<p[^>]*>\s*chai is on us\. \(not really\)\s*<\/p>/;
  if (chai.test(s)) {
    const sv = (d, p) => '<svg width="44" height="44" viewBox="0 0 44 44" className="lp-bob" style={{ animationDelay: "' + d + 's" }}>' + p + "</svg>";
    const stick = '<div className="relative mt-5 flex justify-center gap-5">' +
      sv(0, '<rect x="4" y="4" width="36" height="36" rx="10" fill="#fff" stroke="#0F1F1C" strokeWidth="2.5"/><path d="M11 22 L22 12 L33 22 V32 H26 V25 H18 V32 H11Z" fill="#0F1F1C"/>') +
      sv(0.4, '<rect x="4" y="4" width="36" height="36" rx="10" fill="#7DF9C1" stroke="#0F1F1C" strokeWidth="2.5"/><circle cx="17" cy="22" r="6" fill="none" stroke="#0F1F1C" strokeWidth="3"/><path d="M23 22 H35 M30 22 V28" stroke="#0F1F1C" strokeWidth="3" strokeLinecap="round"/>') +
      sv(0.8, '<rect x="4" y="4" width="36" height="36" rx="10" fill="#FF9A7A" stroke="#0F1F1C" strokeWidth="2.5"/><rect x="9" y="22" width="26" height="9" rx="3" fill="#0F1F1C"/><rect x="9" y="17" width="12" height="7" rx="3" fill="#fff" stroke="#0F1F1C" strokeWidth="2"/>') + "</div>";
    s = s.replace(chai, () => '<p className="relative mt-4 text-xl font-bold">Your next home is one tap away.</p>' + stick); log(true, "Chai slogan replaced with home stickers");
  } else log(false, "Chai slogan (text nahi mila)");
  // features: add Mess, Leave, Gate and speed up
  const fi = s.indexOf("const FEATURES = [");
  if (fi >= 0 && !s.includes("HC-MEGA")) {
    const end = s.indexOf("\n];", fi);
    if (end > 0) {
      const add = '\n  // HC-MEGA\n  { icon: <MdRestaurant />, name: "Mess", title: "Hostel food, one tap away.", text: "See the weekly menu, weekend and festival specials, and join the mess when you want. The fee is added to your rent by the day.", points: ["Optional, join or leave any time", "Weekly menu for every day", "Fee added to rent, billed by day"], bg: "#FFC93C" },\n  { icon: <MdExitToApp />, name: "Leave", title: "Ask for leave, get a pass.", text: "Send dates and a reason. The warden approves and you get a stamped gate pass card.", points: ["Dates, reason and destination", "Approval notification", "Stamped digital pass card"], bg: "#9AD7FF" },\n  { icon: <MdQrCodeScanner />, name: "Gate pass", title: "Show the code at the gate.", text: "Every approved leave has a unique pass code. The warden verifies it and marks exit and return.", points: ["Unique pass code and barcode", "Exit and return recorded", "Fine only if you leave without a pass"], bg: "#FF9A7A" },';
      s = s.slice(0, end) + "," + add + s.slice(end); log(true, "Features: Mess, Leave, Gate pass added");
      const imp = 'import { Link } from "react-router-dom";';
      if (cnt(s, imp) === 1) s = s.replace(imp, () => imp + '\nimport { MdRestaurant, MdExitToApp, MdQrCodeScanner } from "react-icons/md";');
      else log(false, "Feature icons import (anchor nahi mila, build fail ho sakta hai)");
    } else log(false, "FEATURES array ka end nahi mila");
  } else log(false, "FEATURES array nahi mila / pehle se hai");
  const sp = s.replace(/\}, 6000\)/g, "}, 3200)").replace(/lpProg 6s/g, "lpProg 3.2s");
  log(sp !== s, "Feature transitions faster"); s = sp;
  if (s !== o) { bak(HP); fs.writeFileSync(HP, s, "utf8"); }
} else log(false, "HomePage.jsx nahi mili");

// 3. HostelPage: weekly menu board + clearer images
const HPG = "src/pages/HostelPage.jsx";
if (has(HPG)) {
  let s = fs.readFileSync(HPG, "utf8"); const o = s;
  const a = s.indexOf('{days.length > 0 && <div className="relative mt-8'); const b = a >= 0 ? s.indexOf("\n", a) : -1;
  if (a >= 0 && b > a) { s = s.slice(0, a) + '<MessBoard mess={mess} dark />' + s.slice(b); log(true, "Hostel page: weekly menu board with day tabs"); } else log(false, "Hostel page menu line");
  const am = 'import { Food, FoodCss, MEAL_KIND, menuDays } from "../components/hc/FoodArt";';
  if (cnt(s, am) === 1) s = s.replace(am, () => am + '\nimport MessBoard from "../components/hc/MessBoard";');
  const g = "rgba(15,31,28,.45) 0%,rgba(15,31,28,.92) 100%";
  if (cnt(s, g) === 1) { s = s.replace(g, () => "rgba(15,31,28,.1) 0%,rgba(15,31,28,.3) 45%,rgba(15,31,28,.85) 100%"); log(true, "Hostel hero: image brighter and clearer"); } else log(false, "Hero overlay");
  s = s.split('className="hp-ken w-full h-full object-cover"').join('className="hp-ken w-full h-full object-cover" decoding="async" fetchpriority="high"');
  if (s !== o) { bak(HPG); fs.writeFileSync(HPG, s, "utf8"); }
}

// 4. Student dashboard: mess card
const SD = "src/pages/student/StudentDashboard.jsx";
if (has(SD)) {
  let s = fs.readFileSync(SD, "utf8");
  const a1 = 'import StudentBanner from "../../components/student/StudentBanner";', a2 = "{/* jump-to-new */}";
  if (!s.includes("StudentMessCard") && cnt(s, a1) === 1 && cnt(s, a2) === 1) { bak(SD); s = s.replace(a1, () => a1 + '\nimport StudentMessCard from "../../components/hc/StudentMessCard";').replace(a2, () => "<StudentMessCard />\n\n        " + a2); fs.writeFileSync(SD, s, "utf8"); log(true, "Student dashboard: mess menu section"); } else log(false, "Student dashboard (anchor nahi mila ya pehle se hai)");
}

// 5. Warden menu format hint
const WM = "src/pages/warden/Mess.jsx";
if (has(WM)) {
  let s = fs.readFileSync(WM, "utf8");
  const a = 'placeholder={"Mon: Dal, rice, roti, sabzi\\nTue: Rajma, rice, roti"}';
  if (cnt(s, a) === 1) { bak(WM); s = s.replace(a, () => 'placeholder={"Mon: Breakfast - upma, tea | Lunch - dal, rice, roti | Snacks - samosa | Dinner - paneer, roti\\nTue: Breakfast - poha | Lunch - rajma, rice"}'); s = s.replace('Weekly menu (one line per day, like "Mon: dal, rice, roti")', "Weekly menu (one line per day: Mon: Breakfast - items | Lunch - items)"); fs.writeFileSync(WM, s, "utf8"); log(true, "Warden mess: menu format hint"); }
}

// 6. Hinglish to English
const walk = (d, o = []) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = d + "/" + e.name; if (e.isDirectory()) walk(p, o); else if (/\.jsx?$/.test(e.name)) o.push(p); } return o; };
const MAP = [["Har hostel ka apna page, apne rooms aur apne students. Jisme rehna hai, usse sign up karo.", "Every hostel has its own page, rooms and students. Sign up for the one you want to live in."], ["Apna Hostel Chuno", "Choose your hostel"], ["Apna hostel chuno", "Choose your hostel"], ["Hostel chuno", "Choose your hostel"], ["Apna hostel chunein", "Choose your hostel"], ["Is type ke rooms nahi hain.", "No rooms of this type."], ["Koi bill nahi mila. Jab students ke mahine poore honge tab bill apne aap aa jayenge.", "No bills found. Bills appear automatically once students complete a month."], ["Koi issue ho to \"New complaint\" dabao.", "Tap \"New complaint\" to report an issue."]];
let nt = 0;
for (const f of walk("src")) { const s = fs.readFileSync(f, "utf8"); let n = s; MAP.forEach(([a, b]) => { n = n.split(a).join(b); }); if (n !== s) { bak(f); fs.writeFileSync(f, n, "utf8"); nt++; } }
console.log("Hinglish text badla in " + nt + " file(s)");
const RE = /\b(chuno|chunein|karo|karein|nahi|nhi|aapka|aapki|apna|apne|jaldi|dabao|bhejo|dekho|mahine|hoga|kare|karna|rehna|jisme|usse|hai)\b/i, left = [];
for (const f of walk("src")) fs.readFileSync(f, "utf8").split("\n").forEach((l, i) => { if (RE.test(l) && />[^<{]*\b(chuno|karo|nahi|apna|apne|rehna|jisme|usse|dabao|dekho)\b/i.test(l)) left.push(f + ":" + (i + 1) + ": " + l.trim().slice(0, 120)); });
fs.writeFileSync("..\\hinglish_left.txt", left.join("\n"), "utf8");
console.log("Bacha Hinglish: " + left.length + " line(s) -> hinglish_left.txt");
fs.writeFileSync(".mega_touched.json", JSON.stringify(touched));

