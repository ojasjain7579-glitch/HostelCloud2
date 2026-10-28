const fs = require("fs");
const need = (f, t) => { if (!fs.existsSync(f)) { console.log("FAIL: missing " + f); process.exit(1); } if (t && !fs.readFileSync(f, "utf8").includes(t)) { console.log("FAIL: " + f + " is not the new version"); process.exit(1); } };
need("src/components/hc/MenuEditor.jsx", "MenuEditor");
need("src/components/hc/MessBoard.jsx", "buildWeek");

// ---------- WARDEN ----------
let p = "src/pages/warden/Mess.jsx";
let s = fs.readFileSync(p, "utf8");
if (s.includes("MenuEditor")) { console.log("warden: already patched"); }
else {
  fs.writeFileSync(p + ".bak", s);
  let i = s.indexOf("import { MdRestaurant, MdPending");
  if (i < 0) { console.log("FAIL warden: import anchor"); process.exit(1); }
  s = s.slice(0, i) + 'import MenuEditor from "../../components/hc/MenuEditor";\n' + s.slice(i);
  const a2 = "menu: form.menu,";
  i = s.indexOf(a2);
  if (i < 0) { console.log("FAIL warden: save anchor"); process.exit(1); }
  s = s.slice(0, i + a2.length) + " weeklyMenu: form.weeklyMenu || {}," + s.slice(i + a2.length);
  const a3 = '<div><label className="block text-sm font-bold mb-1">Weekly menu';
  i = s.indexOf(a3);
  if (i < 0) { console.log("FAIL warden: textarea anchor"); process.exit(1); }
  const j = s.indexOf("/></div>", i);
  if (j < 0) { console.log("FAIL warden: textarea end"); process.exit(1); }
  s = s.slice(0, i) + '<MenuEditor value={form.weeklyMenu} onChange={(w) => setForm({ ...form, weeklyMenu: w })} meals={form.meals} oldMenu={form.menu} />' + s.slice(j + 8);
  i = s.indexOf("{days.slice(0, 4).map(");
  if (i >= 0) { const e = s.indexOf("\n", i); s = s.slice(0, i) + s.slice(e); }
  fs.writeFileSync(p, s);
  console.log("warden: PATCHED OK");
}

// ---------- STUDENT ----------
p = "src/pages/student/Mess.jsx";
s = fs.readFileSync(p, "utf8");
if (s.includes("MessBoard")) { console.log("student: already patched"); }
else {
  fs.writeFileSync(p + ".bak", s);
  let i = s.indexOf("import { MdRestaurant, MdCheckCircle");
  if (i < 0) { console.log("FAIL student: import anchor"); process.exit(1); }
  s = s.slice(0, i) + 'import MessBoard from "../../components/hc/MessBoard";\n' + s.slice(i);
  const start = s.indexOf("{days.length > 0 && (");
  const right = s.indexOf('<div className="hk-card p-6 space-y-4 h-fit">');
  if (start < 0 || right < 0) { console.log("FAIL student: block anchors"); process.exit(1); }
  const gridStart = s.indexOf('<div className="grid sm:grid-cols-2 gap-4">', start);
  if (gridStart < 0 || gridStart > right) { console.log("FAIL student: grid anchor"); process.exit(1); }
  const seg = s.slice(gridStart, right);
  const last = seg.lastIndexOf("</div>");
  const prev = seg.lastIndexOf("</div>", last - 1);
  const keep = seg.slice(prev + 6);
  const board = '<div className="hk-card px-6 pb-6"><MessBoard mess={m} title="Daily menu" /></div>';
  s = s.slice(0, start) + board + "\n            " + keep + s.slice(right);
  fs.writeFileSync(p, s);
  console.log("student: PATCHED OK");
}
