const fs = require("fs");
const touched = [];
const log = (ok, n) => console.log((ok ? "OK   " : "SKIP ") + n);
const edit = (file, fn) => {
  if (!fs.existsSync(file)) { log(false, file + " (file nahi mili)"); return; }
  const s = fs.readFileSync(file, "utf8");
  const n = fn(s);
  if (n !== s) {
    if (!fs.existsSync(file + ".preFx.bak")) fs.copyFileSync(file, file + ".preFx.bak");
    fs.writeFileSync(file, n, "utf8");
    touched.push(file);
  }
};

// remove a whole element (any tag) by its id, counting nested tags
const removeById = (s, id) => {
  const i = s.search(new RegExp("id=[\"']" + id + "[\"']"));
  if (i < 0) return null;
  const a = s.lastIndexOf("<", i);
  const m = s.slice(a + 1).match(/^\w+/);
  if (!m) return null;
  const tag = m[0];
  const re = new RegExp("<" + tag + "\\b|</" + tag + ">", "g");
  re.lastIndex = a;
  let depth = 0, mm;
  while ((mm = re.exec(s))) {
    if (mm[0][1] === "/") { depth--; if (depth === 0) return s.slice(0, a) + s.slice(mm.index + mm[0].length); }
    else depth++;
  }
  return null;
};

edit("src/pages/HomePage.jsx", (s0) => {
  let s = s0;

  // 1. Vibes section removed
  const r = removeById(s, "vibes");
  if (r !== null) { s = r; log(true, "Vibes section removed"); } else log(false, "Vibes section (nahi mila ya pehle hi hata hua)");

  // 2. Vibes removed from navbar and footer
  let n = s.replace(/,\s*\[\s*["']Vibes["']\s*,\s*["']#vibes["']\s*\]/g, "");
  if (n === s) n = s.replace(/\[\s*["']Vibes["']\s*,\s*["']#vibes["']\s*\]\s*,/g, "");
  log(n !== s, "Vibes nav link removed"); s = n;

  // 3. "chai is on us" line removed (last banner stays the same)
  n = s.replace(/\s*<p[^>]*>\s*chai is on us\.? \(not really\)\s*<\/p>/, "");
  log(n !== s, "chai is on us line removed"); s = n;

  // 4. Two new features: Mess, and Leave and gate
  if (!s.includes("HC-FX-FEATURES")) {
    const fi = s.indexOf("const FEATURES = [");
    const end = fi >= 0 ? s.indexOf("\n];", fi) : -1;
    if (end > 0) {
      const add = `
  // HC-FX-FEATURES
  { icon: <FxMess />, name: "Mess", title: "Hostel food, one tap away.", text: "See the weekly menu with weekend and festival specials, and join the mess whenever you want. The fee is added to your rent, charged by the day.", points: ["Optional, join or leave any time", "Menu for every day of the week", "Fee added to your rent bill"], bg: "#FFC93C" },
  { icon: <FxLeave />, name: "Leave and gate", title: "Ask for leave, get a gate pass.", text: "Send your dates and reason. When the warden approves, you get a stamped pass card with a unique code to show at the gate.", points: ["Dates, reason and destination", "Stamped digital pass with code", "Exit and return recorded at the gate"], bg: "#9AD7FF" }`;
      let head = s.slice(0, end).replace(/\s+$/, "");
      if (!head.endsWith(",")) head += ",";
      s = 'import { MdRestaurant as FxMess, MdExitToApp as FxLeave } from "react-icons/md";\n' + head + add + s.slice(end);
      log(true, "Features added: Mess, Leave and gate");
    } else log(false, "FEATURES array nahi mila");
  } else log(true, "Features pehle se jude hain");

  // 5. Faster feature transition
  n = s.replace(/,\s*6000\s*\)/g, ", 2800)").replace(/lpProg\s+6s/g, "lpProg 2.8s").replace(/lpPop\s+\.4s/g, "lpPop .2s");
  log(n !== s, "Feature transition faster"); s = n;
  return s;
});

// 6. Admin can write About while creating or editing a hostel
edit("src/pages/admin/AdminHostels.jsx", (s) => {
  const a = '<textarea className="hk-inp" rows={3} placeholder="About this hostel (public page)" value={form.about} onChange={set("about")} />';
  if (!s.includes(a)) { log(false, "Admin About box (anchor nahi mila)"); return s; }
  log(true, "Admin: clear About field added");
  return s.replace(a, () => '<div><label className="block text-sm font-bold mb-1">About this hostel (shown on the public hostel page)</label><textarea className="hk-inp" rows={5} placeholder="Write about the hostel: location, surroundings, food, study environment and life here." value={form.about} onChange={set("about")} /></div>');
});

// 7. Public hostel page heading
edit("src/pages/HostelPage.jsx", (s) => {
  const a = '<Head hand="About" title={"Life at " + hostel.name} />';
  if (!s.includes(a)) { log(false, "Hostel page About heading (anchor nahi mila)"); return s; }
  log(true, "Hostel page: About heading");
  return s.replace(a, () => '<Head hand="About" title={"About " + hostel.name} />');
});

fs.writeFileSync(".fx_touched.json", JSON.stringify(touched));
console.log("Badli files: " + touched.length);
