const fs = require("fs");
const P = "src\\pages\\warden\\BookingRequests.jsx";
let s = fs.readFileSync(P, "utf8");
const cnt = (x) => s.split(x).length - 1;
const E = [
  ['className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5"', 'className="bg-white rounded-3xl p-5 transition-transform hover:-translate-y-0.5" style={{ border: "3px solid #0F1F1C", boxShadow: "5px 5px 0 #0F1F1C" }}'],
  ['className="w-11 h-11 bg-[#7DF9C1]/30 rounded-full flex items-center justify-center text-[#0E9F6E] font-bold"', 'className="w-12 h-12 bg-[#7DF9C1] rounded-full flex items-center justify-center text-[#0F1F1C] font-extrabold text-lg" style={{ border: "2px solid #0F1F1C" }}'],
  ['className="grid grid-cols-3 gap-3 bg-gray-50 rounded-xl p-3 mb-3 text-sm"', 'className="grid grid-cols-3 gap-3 bg-[#CFEBDD] rounded-2xl p-3 mb-3 text-sm" style={{ border: "2px solid #0F1F1C" }}'],
  ['className="bg-amber-50 border border-amber-100 rounded-xl p-3 mb-3 text-sm space-y-1.5"', 'className="bg-[#FFF3C4] rounded-2xl p-3 mb-3 text-sm space-y-1.5" style={{ border: "2px dashed #0F1F1C" }}'],
  ['className="bg-[#7DF9C1]/20 border border-[#7DF9C1] rounded-xl p-3 mb-3 text-sm space-y-1"', 'className="bg-[#E2FCF0] rounded-2xl p-3 mb-3 text-sm space-y-1" style={{ border: "2px solid #0F1F1C" }}'],
];
let done = 0;
E.forEach(([a, b], i) => { const n = cnt(a); if (n === 1) { s = s.replace(a, () => b); done++; console.log("OK   " + (i + 1)); } else console.log("SKIP " + (i + 1) + " count=" + n); });
fs.writeFileSync(P, s, "utf8");
console.log("BookingRequests badlaav laage: " + done + "/" + E.length);
