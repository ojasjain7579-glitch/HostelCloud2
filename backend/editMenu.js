const fs = require("fs");
const p = "src/controllers/messController.js";
let s = fs.readFileSync(p, "utf8");
if (s.includes("cleanMenu")) { console.log("ALREADY PATCHED - nothing to do"); process.exit(0); }
fs.writeFileSync(p + ".bak", s);

// 1) default weeklyMenu in DEF
const a1 = 'description: "" };';
const i1 = s.indexOf(a1);
if (i1 < 0) { console.log("FAIL: DEF anchor not found"); process.exit(1); }
s = s.slice(0, i1) + 'description: "", weeklyMenu: {} };' + s.slice(i1 + a1.length);

// 2) helper after the clean() line
const a2 = ".trim().slice(0, n);";
const i2 = s.indexOf(a2);
if (i2 < 0) { console.log("FAIL: clean anchor not found"); process.exit(1); }
const e2 = s.indexOf("\n", i2);
const helper = [
  "",
  'const DAYK = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];',
  "const TIME = /^([01]\\d|2[0-3]):[0-5]\\d$/;",
  "const cleanMenu = (w) => {",
  "  const out = {};",
  '  if (!w || typeof w !== "object") return out;',
  "  DAYK.forEach((d) => {",
  "    const day = w[d];",
  '    if (!day || typeof day !== "object") return;',
  "    out[d] = {};",
  "    MEALS.forEach((ml) => {",
  "      const x = day[ml];",
  '      if (!x || typeof x !== "object") return;',
  "      const items = (Array.isArray(x.items) ? x.items : []).map((i) => clean(i, 60)).filter(Boolean).slice(0, 15);",
  '      out[d][ml] = { items, start: TIME.test(x.start) ? x.start : "", end: TIME.test(x.end) ? x.end : "" };',
  "    });",
  "  });",
  "  return out;",
  "};",
].join("\n");
s = s.slice(0, e2) + "\n" + helper + s.slice(e2);

// 3) save weeklyMenu in putSettings
const a3 = "m[k] = clean(b[k], 600); });";
const i3 = s.indexOf(a3);
if (i3 < 0) { console.log("FAIL: putSettings anchor not found"); process.exit(1); }
const e3 = s.indexOf("\n", i3);
s = s.slice(0, e3) + "\n    if (b.weeklyMenu !== undefined) m.weeklyMenu = cleanMenu(b.weeklyMenu);" + s.slice(e3);

fs.writeFileSync(p, s);
console.log("PATCHED OK");
