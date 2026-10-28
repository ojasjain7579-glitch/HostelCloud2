const fs = require("fs"), path = require("path");
const walk = (d, o = []) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p, o); else if (/\.(jsx?|cjs)$/.test(e.name) && !/\.bak$/.test(e.name)) o.push(p); } return o; };
const MAP = [
  ["Apna Hostel Chuno", "Choose your hostel"], ["Apna hostel chuno", "Choose your hostel"], ["Apna hostel chunein", "Choose your hostel"], ["Hostel chuno", "Choose your hostel"], ["Hostel chunein", "Choose your hostel"],
  ["Late fee badhta rahega jab tak pay nahi karte.", "The late fee keeps growing until you pay."],
  ["Room allot hone ke din se aapka monthly billing cycle shuru hoga.", "Your monthly billing starts from the day a room is allotted."],
  ["Allotment ki date se har mahine usi date par rent aata hai.", "Rent is billed every month on your allotment date."],
  ["Due date tak pay karoge to koi extra charge nahi.", "Pay by the due date and there is no extra charge."],
  ["Due date ke baad har din ka late fee judta hai.", "A late fee is added for every day after the due date."],
  ["Pehla bill aapki allotment ke ek mahine baad ki same date par aayega.", "Your first bill arrives one month after allotment, on the same date."],
  ['Koi issue ho to "New complaint" dabao.', 'Tap "New complaint" to report an issue.'],
  ["Warden jaldi dekhega.", "Your warden will review it soon."],
  ["Is type ke rooms nahi hain.", "No rooms of this type."],
];
const touched = []; const bak = [];
for (const f of walk("src")) {
  const s = fs.readFileSync(f, "utf8"); let n = s;
  for (const [a, b] of MAP) n = n.split(a).join(b);
  if (n !== s) { if (!fs.existsSync(f + ".preFinal.bak")) fs.copyFileSync(f, f + ".preFinal.bak"); fs.writeFileSync(f, n, "utf8"); touched.push(f); }
}
fs.writeFileSync(".final_touched.json", JSON.stringify(touched));
console.log("Hinglish text badla in " + touched.length + " file(s)");
const RE = /\b(chuno|chunein|karo|karein|nahi|nhi|aapka|aapki|apna|apne|jaldi|dabao|bhejo|dekho|shuru|mahine|kripya|waiting hai|hota hai|hoga|kare|karna)\b/i;
const left = [];
for (const f of walk("src")) fs.readFileSync(f, "utf8").split("\n").forEach((l, i) => { if (RE.test(l) && !/^\s*(\/\/|\/\*|\*)/.test(l) && /["'`>]/.test(l)) left.push(f + ":" + (i + 1) + ": " + l.trim().slice(0, 140)); });
fs.writeFileSync("..\\hinglish_left.txt", left.join("\n"), "utf8");
console.log("Bacha hua Hinglish (check karne layak): " + left.length + " line(s) -> hinglish_left.txt");
