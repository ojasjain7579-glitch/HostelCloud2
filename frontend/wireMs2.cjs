const fs = require("fs");
const cnt = (t, x) => t.split(x).length - 1;
const touched = [];
const edit = (file, pairs, label) => {
  if (!fs.existsSync(file)) { console.log("SKIP " + label + " (file nahi mili)"); return; }
  let s = fs.readFileSync(file, "utf8");
  if (s.includes("HC-MS2")) { console.log("PEHLE SE " + label); return; }
  for (const [a] of pairs) { const n = cnt(s, a); if (n !== 1) { console.log("SKIP " + label + " (anchor count=" + n + "): " + a.slice(0, 50)); return; } }
  fs.copyFileSync(file, file + ".preMs2.bak"); touched.push(file);
  for (const [a, b] of pairs) s = s.replace(a, () => b);
  fs.writeFileSync(file, s, "utf8"); console.log("OK   " + label);
};
const MARK = "/* HC-MS2 */";

edit("src/components/common/Sidebar.jsx", [
  ['import Logo from "../landing/Logo";', 'import Logo from "../landing/Logo";\nimport { MdRestaurant as SbMess, MdExitToApp as SbLeave } from "react-icons/md"; ' + MARK],
  ['{ label: "Moments", icon: <MdCelebration />, link: "/student/moments" },', '{ label: "Moments", icon: <MdCelebration />, link: "/student/moments" },\n    { label: "Mess", icon: <SbMess />, link: "/student/mess" },\n    { label: "Leave", icon: <SbLeave />, link: "/student/leave" },'],
  ['{ label: "Moments", icon: <MdCelebration />, link: "/warden/moments" },', '{ label: "Moments", icon: <MdCelebration />, link: "/warden/moments" },\n    { label: "Mess", icon: <SbMess />, link: "/warden/mess" },\n    { label: "Leave and Gate", icon: <SbLeave />, link: "/warden/leave" },'],
], "Sidebar");

edit("src/App.jsx", [
  ["import ProtectedRoute from './components/common/ProtectedRoute'", "import StudentMess from './pages/student/Mess'\nimport StudentLeave from './pages/student/Leave'\nimport WardenMess from './pages/warden/Mess'\nimport LeaveDesk from './pages/warden/LeaveDesk'\n// HC-MS2\nimport ProtectedRoute from './components/common/ProtectedRoute'"],
  ['<Route path="/admin/dashboard"', '<Route path="/student/mess" element={<ProtectedRoute role="student"><StudentMess /></ProtectedRoute>} />\n          <Route path="/student/leave" element={<ProtectedRoute role="student"><StudentLeave /></ProtectedRoute>} />\n          <Route path="/warden/mess" element={<ProtectedRoute role="warden"><WardenMess /></ProtectedRoute>} />\n          <Route path="/warden/leave" element={<ProtectedRoute role="warden"><LeaveDesk /></ProtectedRoute>} />\n\n          <Route path="/admin/dashboard"'],
], "App routes");

edit("src/utils/receipt.js", [
  ["const lateFee = Number(p.lateFee || 0);", "const lateFee = Number(p.lateFee || 0);\n  const messFee = Number(p.messFee || 0); // HC-MS2"],
  ["total: rent + lateFee,", "messFee, messDays: Number(p.messDays || 0),\n    total: rent + messFee + lateFee,"],
  ['font("normal", 10.5, INK); T("Rs. " + nf(r.rent), 188, 136, { align: "right" });', 'font("normal", 10.5, INK); T("Rs. " + nf(r.rent), 188, 136, { align: "right" });\n  if (r.messFee > 0) { font("normal", 8, GREY); T("+ Mess fee (" + r.messDays + " day(s)): Rs. " + nf(r.messFee), 188, 141, { align: "right" }); }'],
], "Receipt PDF");

edit("src/components/rent/ReceiptModal.jsx", [
  ['<div className="flex justify-between py-3">', '{r.messFee > 0 && (\n                <div className="flex justify-between py-3 border-b border-[#0F1F1C]/10">\n                  <div><div className="text-[#0F1F1C]" style={{ fontWeight: 400 }}>Mess fee</div><div className="text-xs text-[#0F1F1C]/50">{r.messDays} day(s) of mess in this period</div></div>\n                  <div className="text-[#0F1F1C]" style={{ fontWeight: 400 }}>{RS}{nf(r.messFee)}</div>\n                </div>\n              )} {/* HC-MS2 */}\n              <div className="flex justify-between py-3">'],
], "Receipt screen");

edit("src/pages/student/RentPayment.jsx", [
  ['{Number(p.lateFee) > 0 && <p className="text-[11px] text-[#C2410C] font-bold">incl. late fee {RS}{inr(p.lateFee)}</p>}', '{Number(p.messFee) > 0 && <p className="text-[11px] text-[#0F5C3F] font-bold">incl. mess fee {RS}{inr(p.messFee)}</p>}{/* HC-MS2 */}\n                          {Number(p.lateFee) > 0 && <p className="text-[11px] text-[#C2410C] font-bold">incl. late fee {RS}{inr(p.lateFee)}</p>}'],
], "Student rent page");

edit("src/pages/warden/RentTracker.jsx", [
  ['<td className="px-4 py-3 font-bold">{RS}{inr(p.amount)}</td>', '<td className="px-4 py-3 font-bold">{RS}{inr(p.amount)}{p.messFee > 0 && <span className="block text-[10px]" style={{ color: "#0B8A63" }}>+ mess {RS}{inr(p.messFee)}</span>}{/* HC-MS2 */}</td>'],
], "Rent Tracker");

const W = 'import MessLeaveWidget from "../../components/charts/MessLeaveWidget";\n';
edit("src/pages/warden/WardenDashboard.jsx", [
  ['import WardenBanner from "../../components/warden/WardenBanner";', W + 'import WardenBanner from "../../components/warden/WardenBanner"; // HC-MS2'],
  ["<SectionLabel>Hostel overview</SectionLabel>", "<MessLeaveWidget />\n\n            <SectionLabel>Hostel overview</SectionLabel>"],
], "Warden dashboard");
edit("src/pages/admin/AdminDashboard.jsx", [
  ['import Layout from "../../components/common/Layout";', W + 'import Layout from "../../components/common/Layout"; // HC-MS2'],
  ["<SectionLabel>Overview</SectionLabel>", "<SectionLabel>Overview</SectionLabel>"],
  ["<SectionLabel>Rent</SectionLabel>", "<MessLeaveWidget />\n\n            <SectionLabel>Rent</SectionLabel>"],
], "Admin dashboard");

const AD = `{/* HC-MS2 mess ad */}
      <section id="mess" className="lp-sec" style={{ background: "#0F1F1C", color: "#fff" }}>
        <div className="lp-w">
          <Reveal>
            <span className="lp-eyebrow" style={{ color: "#0F1F1C" }}>Hostel mess</span>
            <h2 className="lp-h lp-title">Home-style food, every single day.</h2>
            <p className="mt-4 text-lg" style={{ color: "#B9CBC3", maxWidth: 620 }}>Join the hostel mess in one tap. Fresh, hygienic meals, special menus on weekends and full feasts on festivals. Optional, so you pay only if you join.</p>
          </Reveal>
          <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[["Best quality food", "Fresh ingredients, cooked daily in a clean kitchen.", "#7DF9C1"], ["Weekend specials", "Paneer, biryani and sweets every weekend.", "#FFC93C"], ["Festival feasts", "Diwali, Holi, Eid and more, celebrated with a proper thali.", "#FF9A7A"], ["Join or leave any time", "Optional. The fee is added to your rent bill, by the day.", "#6CC4FF"]].map(([t, d, c], i) => (
              <Reveal key={t} delay={i * 90}>
                <div className="lp-card h-full rounded-3xl p-6" style={{ background: c, color: "#0F1F1C", border: "2px solid #fff", boxShadow: "5px 5px 0 #7DF9C1" }}>
                  <p className="text-xl font-extrabold lp-h">{t}</p><p className="mt-2 text-sm font-medium" style={{ opacity: 0.8 }}>{d}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section id="features" className="lp-sec">`;
edit("src/pages/HomePage.jsx", [['<section id="features" className="lp-sec">', AD]], "Landing mess ad");

const HP = `{/* HC-MS2 mess */}
        {hostel.mess && hostel.mess.enabled && (
          <section className="mt-14">
            <Head hand="food" title={(hostel.mess.name || "Hostel mess") + ""} />
            <div className="grid md:grid-cols-3 gap-5">
              <div className="bg-white rounded-2xl p-5 md:col-span-2" style={sticker}>
                {hostel.mess.description && <p className="text-[#0F1F1C]/75">{hostel.mess.description}</p>}
                <div className="mt-3 flex flex-wrap gap-2">{(hostel.mess.meals || []).map((m) => <span key={m} className="px-3 py-1 rounded-full text-sm font-bold bg-[#7DF9C1]" style={{ border: "2px solid " + INK }}>{m}</span>)}</div>
                {hostel.mess.menu && <p className="mt-4 text-sm whitespace-pre-line text-[#0F1F1C]/75">{hostel.mess.menu}</p>}
              </div>
              <div className="space-y-4">
                <div className="rounded-2xl p-5 bg-[#FFC93C]" style={sticker}><p className="text-sm font-bold">Monthly mess fee</p><p className="text-3xl font-extrabold" style={H}>{money(hostel.mess.monthlyFee)}</p></div>
                {hostel.mess.weekendSpecial && <div className="rounded-2xl p-5 bg-white" style={sticker}><p className="font-extrabold">Weekend special</p><p className="text-sm whitespace-pre-line mt-1">{hostel.mess.weekendSpecial}</p></div>}
                {hostel.mess.festivalSpecial && <div className="rounded-2xl p-5 bg-[#FF9A7A]" style={sticker}><p className="font-extrabold">Festival special</p><p className="text-sm whitespace-pre-line mt-1">{hostel.mess.festivalSpecial}</p></div>}
              </div>
            </div>
          </section>
        )}

        {/* ROOMS */}`;
edit("src/pages/HostelPage.jsx", [["{/* ROOMS */}", HP]], "Hostel page mess");
fs.writeFileSync(".ms2_touched.json", JSON.stringify(touched));
console.log("Badli files: " + touched.length);
