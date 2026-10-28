const fs = require("fs"), path = require("path");
const cnt = (t, x) => t.split(x).length - 1;
const F = { host: "src/models/Hostel.js", pay: "src/models/Payment.js", bill: "src/services/billing.js", pc: "src/controllers/paymentController.js", rc: "src/controllers/roomController.js" };
const S = {}; for (const k in F) S[k] = fs.readFileSync(F[k], "utf8");
if (S.bill.includes("HC-MESS")) { console.log("Pehle se laga hai. Kuch change nahi."); process.exit(0); }

const walk = (d, o = []) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { if (["node_modules", "uploads", ".git"].includes(e.name)) continue; const p = path.join(d, e.name); if (e.isDirectory()) walk(p, o); else if (p.endsWith(".js")) o.push(p); } return o; };
let server = "", varName = "app";
for (const f of walk(".")) { const m = fs.readFileSync(f, "utf8").match(/(\w+)\.use\(\s*["']\/api\/rooms["'][^\n]*\n/); if (m) { server = f; varName = m[1]; break; } }
console.log("server file: " + (server || "NAHI MILI"));

let bad = false;
const need = (ok, n) => { console.log((ok ? "OK   " : "FAIL ") + n); if (!ok) bad = true; };
const A_H = 'mapLink: { type: String, default: "", trim: true },';
const A_P = "amount: { type: Number, required: true },";
const A_B1 = 'const RoomRequest = require("../models/RoomRequest");';
const A_B2 = "const ensureBillsFor = async";
const A_B3 = "const have = new Set(";
const A_B4 = "amount: room.rent,";
const A_B5 = "module.exports = { LATE_FEE_PER_DAY,";
const A_D = "...o, ...late, status,";
need(cnt(S.host, A_H) === 1, "Hostel.js anchor");
need(cnt(S.pay, A_P) === 1, "Payment.js anchor");
[A_B1, A_B2, A_B3, A_B4, A_B5].forEach((a, i) => need(cnt(S.bill, a) === 1, "billing.js anchor " + (i + 1)));
need(cnt(S.pc, A_D) === 1, "paymentController decorate anchor");
const re = /\b(o|payment|p)\.amount \+ (late\.lateFee|p\.lateFee)/g;
const hits = (S.pc.match(re) || []).length;
need(hits >= 5, "paymentController totals (" + hits + " jagah)");
need(!!server, "server file mili");
if (bad) { console.log("ABORT: kuch change nahi hua. Upar ka output paste karo."); process.exit(1); }

let rcDone = false;
const A_R = 'const personal = ["Notification", "Otp", "RoomInvite", "RoomRequest", "Visitor", "Complaint", "Moment"];';
if (cnt(S.rc, A_R) === 1) { S.rc = S.rc.replace(A_R, () => 'const personal = ["Notification", "Otp", "RoomInvite", "RoomRequest", "Visitor", "Complaint", "Moment", "MessSubscription", "Leave", "Fine"];'); rcDone = true; }
console.log("student delete cleanup mein mess/leave jode: " + rcDone);

S.host = S.host.replace(A_H, () => A_H + '\n    mess: { type: mongoose.Schema.Types.Mixed, default: {} },\n    leaveRules: { type: mongoose.Schema.Types.Mixed, default: {} },');
S.pay = S.pay.replace(A_P, () => A_P + "\n    messFee: { type: Number, default: 0 },\n    messDays: { type: Number, default: 0 },");
const MESSFN = `// HC-MESS: mess fee is prorated by the days the student was in the mess during the billing period
const messFor = (subs, c) => {
  const pStart = new Date(c.periodStart).getTime(), pEnd = new Date(c.periodEnd).getTime() + 1, span = pEnd - pStart;
  let fee = 0, days = 0;
  for (const sb of subs || []) {
    const a = Math.max(pStart, new Date(sb.startDate).getTime());
    const b = Math.min(pEnd, sb.endDate ? new Date(sb.endDate).getTime() : pEnd);
    if (b > a && span > 0) { fee += (Number(sb.fee) || 0) * ((b - a) / span); days += Math.ceil((b - a) / DAY); }
  }
  return fee > 0 ? { messFee: Math.round(fee), messDays: Math.min(days, 31) } : { messFee: 0, messDays: 0 };
};

`;
S.bill = S.bill.replace(A_B1, () => A_B1 + '\nconst MessSub = require("../models/MessSubscription");')
  .replace(A_B2, () => MESSFN + A_B2)
  .replace(A_B3, () => 'const subs = await MessSub.find({ student: s._id, startDate: { $ne: null }, status: { $in: ["active", "leave_pending", "left"] } }).lean();\n      ' + A_B3)
  .replace(A_B4, () => A_B4 + "\n            ...messFor(subs, c),")
  .replace(A_B5, () => A_B5.replace("{ LATE_FEE_PER_DAY,", "{ messFor, LATE_FEE_PER_DAY,"));
S.pc = S.pc.replace(re, (m, a, b) => a + ".amount + (" + a + ".messFee || 0) + " + b).replace(A_D, () => "...o, ...late, status, messFee: o.messFee || 0,");

const rel = path.relative(path.dirname(server), path.resolve("src/routes")).split(path.sep).join("/");
const base = rel.startsWith(".") ? rel : "./" + rel;
let sv = fs.readFileSync(server, "utf8");
const lines = sv.split("\n"); let idx = lines.findIndex((l) => /\.use\(\s*["']\/api\/rooms["']/.test(l));
lines.splice(idx + 1, 0, varName + '.use("/api/mess", require("' + base + '/messRoutes"));', varName + '.use("/api/leave", require("' + base + '/leaveRoutes"));');
const files = Object.values(F).concat([server]);
files.forEach((f) => fs.copyFileSync(f, f + ".preMess.bak"));
for (const k in F) fs.writeFileSync(F[k], S[k], "utf8");
fs.writeFileSync(server, lines.join("\n"), "utf8");
console.log("UPDATED: " + files.join(", "));
