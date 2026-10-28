const fs = require("fs");
const P = "src\\pages\\warden\\StudentList.jsx";
let s = fs.readFileSync(P, "utf8");
const a = '<Tile icon={<MdPhone />} label="Student"', b = '<Tile icon={<MdFamilyRestroom />} label="Parents"';
const na = s.split(a).length - 1, nb = s.split(b).length - 1;
console.log("tile anchors: " + na + "," + nb);
if (na === 1 && nb === 1) {
  s = s.replace(a, () => '<Tile wide icon={<MdPhone />} label="Student mobile"').replace(b, () => '<Tile wide icon={<MdFamilyRestroom />} label="Parents mobile"');
  s = s.split("{s.phone || NA}</Tile>").join('<span style={{ whiteSpace: "nowrap", letterSpacing: ".02em" }}>{s.phone || NA}</span></Tile>');
  s = s.split("{s.parentPhone || NA}</Tile>").join('<span style={{ whiteSpace: "nowrap", letterSpacing: ".02em" }}>{s.parentPhone || NA}</span></Tile>');
  fs.writeFileSync(P, s, "utf8");
  console.log("UPDATED StudentList tiles");
} else console.log("SKIP StudentList (anchor nahi mila)");
