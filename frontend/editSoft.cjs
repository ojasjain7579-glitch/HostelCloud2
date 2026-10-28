const fs = require("fs");
const P = "src\\components\\charts\\Pro.jsx";
let s = fs.readFileSync(P, "utf8");
const rep = [
  // palette
  ['primary: "#7DF9C1", teal: "#2DD4BF", amber: "#FFC93C", rose: "#FF6A3D", sky: "#5CC8FF", violet: "#B79CFF", slate: "#E8F3EE", mute: "#9DB8AE", line: "#3A5A51", soft: "#1F3A34", card: "#16302B"',
   'primary: "#0F8A5F", teal: "#0F766E", amber: "#C98A00", rose: "#E5532D", sky: "#0284C7", violet: "#7C3AED", slate: "#0F1F1C", mute: "#4B635B", line: "#9DBBAE", soft: "#C9DED4", card: "#E9F3EE"'],
  ["color:#E8F3EE}", "color:#0F1F1C}"],
  ["background-color:#29473F;", "background-color:#B9D4C8;"],
  ["rgba(125,249,193,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(125,249,193,.05) 1px", "rgba(15,31,28,.06) 1px,transparent 1px),linear-gradient(90deg,rgba(15,31,28,.06) 1px"],
  [".pro-card{position:relative;overflow:hidden;background:#16302B;", ".pro-card{position:relative;overflow:hidden;background:#F1F8F4;"],
  ["rgba(125,249,193,.045) 1px,transparent 1px),linear-gradient(90deg,rgba(125,249,193,.045) 1px", "rgba(15,31,28,.04) 1px,transparent 1px),linear-gradient(90deg,rgba(15,31,28,.04) 1px"],
  ["rgba(125,249,193,.09)", "rgba(15,138,95,.10)"],
  ["border-color:#2b6b58}", "border-color:#0F8A5F}"],
  [".pro-link:hover{background:rgba(125,249,193,.12)}", ".pro-link:hover{background:rgba(15,138,95,.12)}"],
  // headings and text that were white
  ['text-3xl md:text-4xl font-extrabold text-white', 'text-3xl md:text-4xl font-extrabold'],
  ['text-4xl font-extrabold text-white', 'text-4xl font-extrabold'],
  ['font-extrabold text-xl text-white', 'font-extrabold text-xl'],
  ['font-extrabold whitespace-nowrap text-white', 'font-extrabold whitespace-nowrap'],
  ['<b style={{ color: "#fff" }}>', '<b style={{ color: INK }}>'],
  ['text-2xl text-[#7DF9C1] leading-none', 'text-2xl text-[#E5532D] leading-none'],
  // live chip stays dark (small accent)
  // bars track
  ['background: INK, border: "2px solid " + INK, outline: "1px solid " + C.line', 'background: "#DCE9E2", border: "2px solid " + INK'],
  // donut
  ['<circle cx="60" cy="60" r="35" fill={INK} fillOpacity=".35" />', '<circle cx="60" cy="60" r="35" fill="#fff" fillOpacity=".7" />'],
  ['fontWeight="800" fill="#fff" fontFamily', 'fontWeight="800" fill="#0F1F1C" fontFamily'],
  ['stroke="#7DF9C1" strokeOpacity=".55" strokeWidth="1.5" strokeDasharray="2 6"', 'stroke="#0F1F1C" strokeOpacity=".4" strokeWidth="1.5" strokeDasharray="2 6"'],
  // chart
  ['const series = [{ k: "collected", c: "#7DF9C1" }, { k: "pending", c: "#FFC93C" }];', 'const series = [{ k: "collected", c: "#0F8A5F" }, { k: "pending", c: "#E5532D" }];'],
  ['stroke={t === 0 ? "#7DF9C1" : C.line} strokeOpacity={t === 0 ? 0.6 : 1}', 'stroke={t === 0 ? INK : C.line} strokeOpacity={t === 0 ? 0.7 : 1}'],
  ['<stop offset="0%" stopColor="#7DF9C1" stopOpacity="0" /><stop offset="100%" stopColor="#7DF9C1" stopOpacity=".55" />', '<stop offset="0%" stopColor="#0F8A5F" stopOpacity="0" /><stop offset="100%" stopColor="#0F8A5F" stopOpacity=".45" />'],
  ['fill={hv === i ? "#fff" : C.mute}', 'fill={hv === i ? INK : C.mute}'],
  ['stroke="#7DF9C1" strokeOpacity=".5" strokeDasharray="3 4"', 'stroke={INK} strokeOpacity=".4" strokeDasharray="3 4"'],
];
let miss = 0;
rep.forEach(([a, b]) => { if (s.includes(a)) s = s.split(a).join(b); else { miss++; console.log("SKIP (nahi mila): " + a.slice(0, 55)); } });
fs.writeFileSync(P, s, "utf8");
console.log("UPDATED Pro.jsx | skip: " + miss);
