const fs = require("fs");
const P = "src\\pages\\warden\\ManageRooms.jsx";
let s = fs.readFileSync(P, "utf8");
const A1 = "const emptyForm = {";
const A2 = "const openCreate = () => { setEditingId(null); setForm(emptyForm); setModalOpen(true); };";
const A3 = 'facilities: form.facilities ? form.facilities.split(",").map((f) => f.trim()).filter(Boolean) : [],';
const cs = [A1, A2, A3].map((a) => s.split(a).length - 1);
console.log("anchors: " + cs.join(","));
if (s.includes("BASIC_FAC")) { console.log("Pehle se laga hai. Kuch change nahi."); process.exit(0); }
if (cs.some((c) => c !== 1)) { console.log("ABORT: kuch change nahi hua."); process.exit(1); }
const consts = 'const BASIC_FAC = ["WiFi", "Study Table", "Study Chair", "Bed with Mattress", "Cupboard", "Attached Bathroom", "Ceiling Fan", "LED Lights", "24x7 Water", "RO Drinking Water", "Geyser (Hot Water)", "Power Backup", "Laundry Access", "CCTV Corridor"];\nconst PREMIUM_RENT = 7000;\n';
s = s.replace(A1, () => consts + A1);
s = s.replace(A2, () => 'const openCreate = () => { setEditingId(null); setForm({ ...emptyForm, facilities: BASIC_FAC.join(", ") }); setModalOpen(true); };');
s = s.replace(A3, () => 'facilities: (() => { const l = form.facilities ? form.facilities.split(",").map((f) => f.trim()).filter(Boolean) : []; if (!editingId && Number(form.rent) >= PREMIUM_RENT) { ["AC", "Balcony"].forEach((x) => { if (!l.some((y) => y.toLowerCase() === x.toLowerCase())) l.push(x); }); } return l; })(),');
fs.writeFileSync(P, s, "utf8");
console.log("UPDATED ManageRooms.jsx");
