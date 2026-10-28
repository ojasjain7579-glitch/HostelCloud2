const fs = require("fs");
const P = "src\\controllers\\roomController.js";
let s = fs.readFileSync(P, "utf8");
const A1 = "const createRoom = async (req, res) => {";
const A2 = "const room = await Room.create({ hostel: hostelId, roomNumber, floor, type, capacity, rent, facilities });";
const c1 = s.split(A1).length - 1, c2 = s.split(A2).length - 1;
console.log("anchor createRoom=" + c1 + " | Room.create=" + c2);
if (s.includes("BASIC_FAC")) { console.log("Pehle se laga hai. Kuch change nahi."); process.exit(0); }
if (c1 !== 1 || c2 !== 1) { console.log("ABORT: kuch change nahi hua."); process.exit(1); }
const consts = 'const BASIC_FAC = ["WiFi", "Study Table", "Study Chair", "Bed with Mattress", "Cupboard", "Attached Bathroom", "Ceiling Fan", "LED Lights", "24x7 Water", "RO Drinking Water", "Geyser (Hot Water)", "Power Backup", "Laundry Access", "CCTV Corridor"];\nconst PREMIUM_RENT = 7000;\n\n';
const create = 'let facs = Array.isArray(facilities) ? facilities.filter(Boolean) : [];\n    if (facs.length === 0) { facs = BASIC_FAC.slice(); if (Number(rent) >= PREMIUM_RENT) facs.push("AC", "Balcony"); }\n    const room = await Room.create({ hostel: hostelId, roomNumber, floor, type, capacity, rent, facilities: facs });';
s = s.replace(A1, () => consts + A1).replace(A2, () => create);
fs.writeFileSync(P, s, "utf8");
console.log("UPDATED roomController.js");
