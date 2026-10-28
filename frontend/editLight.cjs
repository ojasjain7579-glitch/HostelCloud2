const fs = require("fs");
const PRO = "src\\components\\charts\\Pro.jsx";
const WB = "src\\components\\warden\\WardenBanner.jsx";
let s = fs.readFileSync(PRO, "utf8");
let b = fs.readFileSync(WB, "utf8");
const cnt = (t, a) => t.split(a).length - 1;
const A = [
  'export const C = { primary: "#818CF8", teal: "#2DD4BF", amber: "#FBBF24", rose: "#FB7185", sky: "#38BDF8", violet: "#A78BFA", slate: "#E2E8F0", mute: "#94A3B8", line: "#3B4A63", soft: "#334155", card: "#273449" };',
  ".pro{font-family:'Plus Jakarta Sans','Inter',system-ui,sans-serif;color:#E2E8F0}",
  ".pro-theme{background:#1E293B;border-radius:24px;padding:24px;min-height:70vh}",
  ".pro-card{background:#273449;border:1px solid #3B4A63;border-radius:16px;box-shadow:0 1px 2px rgba(0,0,0,.2);transition:box-shadow .25s,transform .25s,border-color .25s}",
  "box-shadow:0 12px 28px rgba(0,0,0,.28);transform:translateY(-3px);border-color:#52638200;border-color:#516480}",
  ".pro-link:hover{background:rgba(255,255,255,.06)}",
];
let bad = false;
A.forEach((a) => { const c = cnt(s, a); console.log((c === 1 ? "OK   " : "FAIL ") + "count=" + c + " :: " + a.slice(0, 50)); if (c !== 1) bad = true; });
if (s.indexOf("export function SectionLabel") < 0) { console.log("FAIL SectionLabel"); bad = true; }
if (bad) { console.log("ABORT: kuch change nahi hua."); process.exit(1); }

const R = [
  'export const C = { primary: "#4F46E5", teal: "#0D9488", amber: "#D97706", rose: "#E11D48", sky: "#0284C7", violet: "#7C3AED", slate: "#1E293B", mute: "#64748B", line: "#D5DEEC", soft: "#E2E8F0", card: "#FFFFFF" };',
  ".pro{font-family:'Plus Jakarta Sans','Inter',system-ui,sans-serif;color:#1E293B}",
  ".pro-theme{background:#E8EEF7;border-radius:24px;padding:24px;min-height:70vh;border:1px solid #D5DEEC}",
  ".pro-card{background:#FFFFFF;border:1px solid #D5DEEC;border-radius:16px;box-shadow:0 1px 3px rgba(30,41,59,.06);transition:box-shadow .25s,transform .25s,border-color .25s}",
  "box-shadow:0 14px 30px rgba(30,41,59,.12);transform:translateY(-3px);border-color:#A5B4D4}",
  ".pro-link:hover{background:rgba(79,70,229,.07)}",
];
A.forEach((a, i) => { s = s.split(a).join(R[i]); });

// find SectionLabel boundaries AFTER the replacements above
const SL = s.indexOf("export function SectionLabel");
const SE = s.indexOf("export function Stat(");
if (SL < 0 || SE < SL) { console.log("ABORT: SectionLabel jagah nahi mili."); process.exit(1); }
const newSL = 'export function SectionLabel({ children, tone }) {\n  const t = tone || C.primary;\n  return (\n    <div className="pro-in mt-3 flex items-center gap-3 rounded-2xl px-4 py-3" style={{ background: t + "14", borderLeft: "6px solid " + t }}>\n      <span className="w-2.5 h-2.5 rounded-full" style={{ background: t, boxShadow: "0 0 0 5px " + t + "26" }} />\n      <p className="text-lg md:text-xl font-extrabold tracking-tight" style={{ color: C.slate }}>{children}</p>\n    </div>\n  );\n}\n\n';
s = s.slice(0, SL) + newSL + s.slice(SE);

// text colours for the light theme
s = s.split(' text-white"').join('"');
s = s.split('fill="#FFFFFF">{value !== undefined').join('fill="#1E293B">{value !== undefined');
s = s.split('fill={hv === i ? "#fff" : C.mute}').join('fill={hv === i ? "#1E293B" : C.mute}');
s = s.split('fill="#1E293B" stroke={s.c}').join('fill="#FFFFFF" stroke={s.c}');
s = s.split('tone + "26"').join('tone + "1F"');
fs.writeFileSync(PRO, s, "utf8");

const g1 = 'background: "linear-gradient(120deg,#115E59 0%,#1E293B 70%)", border: "1px solid #2DD4BF66"';
if (cnt(b, g1) === 1) {
  b = b.replace(g1, () => 'background: "linear-gradient(120deg,#0F766E 0%,#4F46E5 100%)", border: "1px solid #FFFFFF33", boxShadow: "0 10px 30px rgba(79,70,229,.25)"');
  fs.writeFileSync(WB, b, "utf8");
  console.log("Banner gradient halka kiya");
} else console.log("Banner gradient anchor nahi mila (skip)");
console.log("UPDATED Pro.jsx");
