export const DAYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
export const DAY_LABEL = { monday: "Monday", tuesday: "Tuesday", wednesday: "Wednesday", thursday: "Thursday", friday: "Friday", saturday: "Saturday", sunday: "Sunday" };
export const MEALS = [
  ["breakfast", "Breakfast", "7:30 AM - 9:00 AM"],
  ["lunch", "Lunch", "12:30 PM - 2:00 PM"],
  ["snacks", "Evening snacks", "5:00 PM - 6:00 PM"],
  ["dinner", "Dinner", "8:00 PM - 9:30 PM"],
];
const p2 = (n) => String(n).padStart(2, "0");
export const ymd = (d) => d.getFullYear() + "-" + p2(d.getMonth() + 1) + "-" + p2(d.getDate());
export const dayKey = (d) => DAYS[(d.getDay() + 6) % 7];
export const emptyDay = () => ({ breakfast: "", lunch: "", snacks: "", dinner: "" });
export const normWeekly = (w) => { const o = {}; DAYS.forEach((k) => { o[k] = Object.assign(emptyDay(), (w && typeof w[k] === "object" && w[k]) || {}); }); return o; };
export const normTimings = (t) => { const o = {}; MEALS.forEach((m) => { o[m[0]] = (t && t[m[0]]) || m[2]; }); return o; };
export const items = (txt) => String(txt || "").split(/\r?\n|,/).map((s) => s.trim()).filter(Boolean);
export const specialOn = (menu, d) => ((menu && menu.specials) || []).find((s) => String(s.date).slice(0, 10) === ymd(d)) || null;
export const dayPlan = (menu, d) => {
  const sp = specialOn(menu, d);
  const base = ((menu && menu.weekly) || {})[dayKey(d)] || {};
  const tm = normTimings(menu && menu.timings);
  return { special: sp, meals: MEALS.map((m) => ({ key: m[0], label: m[1], time: tm[m[0]], text: (sp && sp[m[0]]) || base[m[0]] || "", fromSpecial: !!(sp && sp[m[0]]) })) };
};
export const weekDates = (from) => {
  const d = new Date(from);
  const k = (d.getDay() + 6) % 7;
  return Array.from({ length: 7 }, (_, i) => new Date(d.getFullYear(), d.getMonth(), d.getDate() - k + i));
};
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

// Opens a clean printable weekly calendar in a new window
export function printMenu(hostelName, menu) {
  const w = window.open("", "_blank");
  if (!w) { alert("Please allow pop-ups to print the menu"); return; }
  const days = weekDates(new Date());
  const tm = normTimings(menu && menu.timings);
  const head = days.map((d) => {
    const sp = specialOn(menu, d);
    return "<th>" + DAY_LABEL[dayKey(d)] + "<small>" + d.getDate() + " " + d.toLocaleString("en-IN", { month: "short" }) + "</small>" + (sp ? "<em>" + esc(sp.title || "Special day") + "</em>" : "") + "</th>";
  }).join("");
  const rows = MEALS.map((m) => "<tr><th class='m'>" + m[1] + "<small>" + esc(tm[m[0]]) + "</small></th>" + days.map((d) => {
    const x = dayPlan(menu, d).meals.find((y) => y.key === m[0]);
    const it = items(x.text);
    return "<td class='" + (x.fromSpecial ? "sp" : "") + "'>" + (it.length ? it.map(esc).join("<br>") : "<span class='no'>-</span>") + "</td>";
  }).join("") + "</tr>").join("");
  const css = "@page{size:A4 landscape;margin:12mm}body{font-family:Arial,Helvetica,sans-serif;color:#111;margin:0}h1{font-size:22px;margin:0 0 2px}p.s{margin:0 0 14px;color:#555;font-size:13px}table{width:100%;border-collapse:collapse;table-layout:fixed}th,td{border:1px solid #888;padding:8px 7px;font-size:12.5px;vertical-align:top;text-align:left}thead th{background:#0F3D2E;color:#fff}thead th small{display:block;font-weight:400;opacity:.85}thead th em{display:block;font-style:normal;font-size:11px;color:#FDE68A}th.m{background:#eef2eb;width:110px}th.m small{display:block;font-weight:400;color:#555;font-size:11px}td.sp{background:#FEF9C3}.no{color:#999}p.f{margin-top:12px;font-size:11px;color:#666}";
  const html = "<!doctype html><html><head><meta charset='utf-8'><title>Mess menu</title><style>" + css + "</style></head><body><h1>" + esc(hostelName || "Hostel") + " | Weekly mess menu</h1><p class='s'>Week of " + days[0].toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }) + "</p><table><thead><tr><th></th>" + head + "</tr></thead><tbody>" + rows + "</tbody></table><p class='f'>Printed from HostelCloud on " + new Date().toLocaleString("en-IN") + ". Shaded cells are special day menus.</p></body></html>";
  w.document.open(); w.document.write(html); w.document.close(); w.focus();
  setTimeout(() => { try { w.print(); } catch (e) {} }, 400);
}
