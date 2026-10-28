const fs = require("fs");
const path = require("path");
const walk = (d, o = []) => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) walk(p, o); else if (p.endsWith(".js")) o.push(p); } return o; };
let route = "";
for (const f of walk("..\\backend\\src\\routes")) {
  const m = fs.readFileSync(f, "utf8").match(/router\.get\(\s*["']([^"']+)["'][^\n]*getEligibleStudents/);
  if (m) { route = m[1]; break; }
}
console.log("eligible route: " + (route || "NAHI MILA"));
if (!route) { console.log("SKIP RoomAllotment (purani file waisi hi rahegi)"); process.exit(0); }
const t = fs.readFileSync("RoomAllotment.tpl", "utf8").split("__ELIGIBLE__").join(route);
fs.writeFileSync("src\\pages\\warden\\RoomAllotment.jsx", t, "utf8");
console.log("UPDATED RoomAllotment.jsx");
