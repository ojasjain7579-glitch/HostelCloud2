const fs = require("fs");
const F1 = "src\\pages\\student\\RoomsPage.jsx", F2 = "src\\pages\\warden\\ManageRooms.jsx";
const IMP = 'import RoomCard from "../../components/rooms/RoomCard";';
const SP = '<div className="space-y-6">';
const out = {};
let bad = false;
[[F1, "Browse rooms"], [F2, "Your rooms"]].forEach(([f, lab]) => {
  const s = fs.readFileSync(f, "utf8");
  if (s.includes("RoomsHero")) { console.log("pehle se laga hai: " + f); out[f] = s; return; }
  const a = s.split(IMP).length - 1, b = s.split(SP).length - 1;
  console.log((a === 1 && b === 1 ? "OK   " : "FAIL ") + f + " import=" + a + " space-y-6=" + b);
  if (a !== 1 || b !== 1) { bad = true; return; }
  out[f] = s.replace(IMP, () => IMP + '\nimport RoomsHero from "../../components/rooms/RoomsHero";').replace(SP, () => SP + '\n        <RoomsHero rooms={rooms} label="' + lab + '" />');
});
if (bad) { console.log("ABORT: pichhla RoomCard paste nahi laga tha. Kuch change nahi hua."); process.exit(1); }
for (const f in out) fs.writeFileSync(f, out[f], "utf8");
console.log("UPDATED pages");
