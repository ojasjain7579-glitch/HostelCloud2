const fs = require("fs");
const ed = "src/components/hc/MenuEditor.jsx";
if (!fs.existsSync(ed)) { console.log("FAIL: MenuEditor.jsx missing - run the previous block first"); process.exit(1); }
const p = "src/pages/warden/Mess.jsx";
let s = fs.readFileSync(p, "utf8");
if (s.includes("MenuEditor")) { console.log("ALREADY PATCHED - nothing to do"); process.exit(0); }
fs.writeFileSync(p + ".bak", s);

// 1) import
const a1 = "import { MdRestaurant, MdPending";
let i = s.indexOf(a1);
if (i < 0) { console.log("FAIL: import anchor not found"); process.exit(1); }
s = s.slice(0, i) + 'import MenuEditor from "../../components/hc/MenuEditor";\n' + s.slice(i);

// 2) send weeklyMenu on save
const a2 = "menu: form.menu,";
i = s.indexOf(a2);
if (i < 0) { console.log("FAIL: save anchor not found"); process.exit(1); }
s = s.slice(0, i + a2.length) + " weeklyMenu: form.weeklyMenu || {}," + s.slice(i + a2.length);

// 3) replace the old weekly-menu textarea with the editor
const a3 = '<div><label className="block text-sm font-bold mb-1">Weekly menu';
i = s.indexOf(a3);
if (i < 0) { console.log("FAIL: textarea anchor not found"); process.exit(1); }
const j = s.indexOf("/></div>", i);
if (j < 0) { console.log("FAIL: textarea end not found"); process.exit(1); }
s = s.slice(0, i) + '<MenuEditor value={form.weeklyMenu} onChange={(w) => setForm({ ...form, weeklyMenu: w })} meals={form.meals} oldMenu={form.menu} />' + s.slice(j + 8);

// 4) drop the old text-menu preview line (students see the new board)
const a4 = "{days.slice(0, 4).map(";
i = s.indexOf(a4);
if (i >= 0) { const e = s.indexOf("\n", i); s = s.slice(0, i) + s.slice(e); }

fs.writeFileSync(p, s);
console.log("PATCHED OK");
