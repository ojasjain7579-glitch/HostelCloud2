import { useState, useEffect } from "react";
import { MdWbSunny, MdCelebration, MdRestaurant, MdSchedule } from "react-icons/md";
import { Food, MEAL_KIND } from "./FoodArt";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const LONG = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const KEYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
const ORDER = ["Breakfast", "Lunch", "Snacks", "Dinner"];
const FULL = { mon: 0, monday: 0, tue: 1, tues: 1, tuesday: 1, wed: 2, wednesday: 2, thu: 3, thur: 3, thurs: 3, thursday: 3, fri: 4, friday: 4, sat: 5, saturday: 5, sun: 6, sunday: 6 };
const COL = { Breakfast: "#FFC93C", Lunch: "#7DF9C1", Snacks: "#FF9A7A", Dinner: "#9AD7FF", Menu: "#E3E9E4" };

// Old text format, kept as a fallback: "Mon: Breakfast - upma, tea | Lunch - dal, rice"
export const parseMenu = (text) => {
  const week = {};
  String(text || "").split("\n").map((l) => l.trim()).filter(Boolean).forEach((line) => {
    const i = line.indexOf(":");
    if (i < 1) return;
    const idx = FULL[line.slice(0, i).trim().toLowerCase()];
    if (idx === undefined) return;
    week[idx] = line.slice(i + 1).split("|").map((seg) => {
      const m = seg.match(/^\s*(Breakfast|Lunch|Snacks|Dinner)\s*[-:]\s*(.*)$/i);
      const meal = m ? m[1][0].toUpperCase() + m[1].slice(1).toLowerCase() : "Menu";
      return { meal, items: (m ? m[2] : seg).split(",").map((x) => x.trim()).filter(Boolean) };
    }).filter((x) => x.items.length);
  });
  return week;
};

const toMin = (t) => {
  if (!/^\d{2}:\d{2}$/.test(t || "")) return null;
  const p = t.split(":").map(Number);
  return p[0] * 60 + p[1];
};
const fmt12 = (t) => {
  const m = toMin(t);
  if (m === null) return "";
  const h = Math.floor(m / 60), mm = m % 60;
  return ((h % 12) || 12) + ":" + String(mm).padStart(2, "0") + " " + (h < 12 ? "AM" : "PM");
};

// Returns { 0..6: [{ meal, items, start, end }] }
export const buildWeek = (mess) => {
  const wm = (mess && mess.weeklyMenu) || {};
  const week = {};
  KEYS.forEach((k, i) => {
    const day = wm[k];
    if (!day) return;
    const arr = ORDER.filter((ml) => day[ml] && day[ml].items && day[ml].items.length).map((ml) => ({ meal: ml, items: day[ml].items, start: day[ml].start || "", end: day[ml].end || "" }));
    if (arr.length) week[i] = arr;
  });
  if (Object.keys(week).length) return week;
  const old = parseMenu(mess && mess.menu);
  Object.keys(old).forEach((i) => { old[i] = old[i].map((x) => ({ ...x, start: "", end: "" })); });
  return old;
};

export default function MessBoard({ mess, dark = false, title = "Daily menu" }) {
  const week = buildWeek(mess);
  const today = (new Date().getDay() + 6) % 7;
  const [d, setD] = useState(today);
  const minsNow = () => { const n = new Date(); return n.getHours() * 60 + n.getMinutes(); };
  const [now, setNow] = useState(minsNow);
  useEffect(() => { const t = setInterval(() => setNow(minsNow()), 30000); return () => clearInterval(t); }, []);
  const has = Object.keys(week).length > 0;
  const txt = dark ? "#fff" : "#0F1F1C";
  const muted = dark ? "#D8CDB8" : "#6B7B73";

  const status = (m) => {
    if (d !== today) return "";
    const s = toMin(m.start), e = toMin(m.end);
    if (s === null || e === null) return "";
    if (now >= s && now < e) return "now";
    if (now < s) return "next";
    return "done";
  };

  return (
    <div className="relative mt-8">
      <style>{"@keyframes mbIn{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}.mb-in{animation:mbIn .4s cubic-bezier(.2,.8,.2,1) both}@keyframes mbPulse{0%,100%{box-shadow:0 0 0 0 rgba(31,200,120,.55)}50%{box-shadow:0 0 0 6px rgba(31,200,120,0)}}.mb-pulse{animation:mbPulse 1.8s infinite}@media (prefers-reduced-motion: reduce){.mb-in,.mb-pulse{animation:none}}"}</style>
      <div className="flex items-center justify-between flex-wrap gap-3 mb-4">
        <p className="font-extrabold text-xl flex items-center gap-2" style={{ color: txt, fontFamily: "'Sora',sans-serif" }}>
          <MdRestaurant /> {title}
        </p>
        <div className="flex gap-1.5 flex-wrap">
          {DAYS.map((x, i) => (
            <button key={x} onClick={() => setD(i)} className="px-3.5 py-1.5 rounded-full text-xs font-extrabold transition-transform hover:-translate-y-0.5" style={d === i ? { background: "#FFC93C", color: "#0F1F1C", border: "2px solid #0F1F1C" } : { background: dark ? "rgba(255,255,255,.1)" : "#fff", color: txt, border: "2px solid " + (dark ? "rgba(255,255,255,.25)" : "#0F1F1C") }}>
              {x}{i === today ? " \u2022" : ""}
            </button>
          ))}
        </div>
      </div>
      <p className="text-sm font-bold mb-3" style={{ color: muted }}>
        {LONG[d]}{d === today ? " (today)" : ""}
      </p>
      {!has ? (
        <p className="text-sm py-6" style={{ color: muted }}>The warden has not published the menu yet.</p>
      ) : !week[d] ? (
        <p className="text-sm py-6" style={{ color: muted }}>No menu added for {LONG[d]}.</p>
      ) : (
        <div key={d} className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {week[d].map((m, i) => {
            const st = status(m);
            const c = COL[m.meal] || "#E3E9E4";
            return (
              <div key={m.meal + i} className="mb-in rounded-3xl p-4 text-[#0F1F1C] bg-white relative overflow-hidden" style={{ border: "3px solid #0F1F1C", boxShadow: "4px 4px 0 " + c, opacity: st === "done" ? 0.6 : 1, animationDelay: i * 60 + "ms" }}>
                <div className="h-1.5 -mx-4 -mt-4 mb-3" style={{ background: c }} />
                <div className="flex items-center justify-between gap-2">
                  <p className="font-extrabold flex items-center gap-2" style={{ fontFamily: "'Sora',sans-serif" }}>
                    {MEAL_KIND[m.meal] && <Food kind={MEAL_KIND[m.meal]} size={30} />}{m.meal}
                  </p>
                  {st === "now" && <span className="mb-pulse text-[10px] font-extrabold px-2 py-1 rounded-full" style={{ background: "#1FC878", color: "#fff" }}>Serving now</span>}
                  {st === "next" && <span className="text-[10px] font-extrabold px-2 py-1 rounded-full" style={{ background: "#FFF3CC", border: "1.5px solid #0F1F1C" }}>Upcoming</span>}
                  {st === "done" && <span className="text-[10px] font-extrabold px-2 py-1 rounded-full" style={{ background: "#E3E9E4" }}>Over</span>}
                </div>
                <p className="text-xs font-bold mt-1.5 flex items-center gap-1" style={{ color: "#6B7B73" }}>
                  <MdSchedule /> {m.start && m.end ? fmt12(m.start) + " - " + fmt12(m.end) : "Time not set"}
                </p>
                <ul className="mt-3 space-y-1.5">
                  {m.items.map((it) => (
                    <li key={it} className="text-sm font-semibold flex items-center gap-2">
                      <i className="w-2 h-2 rounded-full inline-block" style={{ background: c, border: "1px solid #0F1F1C" }} />{it}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      )}
      {mess && (mess.weekendSpecial || mess.festivalSpecial) && (
        <div className="mt-5 grid sm:grid-cols-2 gap-4">
          {mess.weekendSpecial && (
            <div className="rounded-3xl p-5 text-[#0F1F1C] bg-[#FFC93C]" style={{ border: "3px solid #0F1F1C" }}>
              <p className="font-extrabold flex items-center gap-1.5"><MdWbSunny /> Weekend special</p>
              <p className="text-sm font-semibold whitespace-pre-line mt-1">{mess.weekendSpecial}</p>
            </div>
          )}
          {mess.festivalSpecial && (
            <div className="rounded-3xl p-5 text-[#0F1F1C] bg-[#FF9A7A]" style={{ border: "3px solid #0F1F1C" }}>
              <p className="font-extrabold flex items-center gap-1.5"><MdCelebration /> Festival special</p>
              <p className="text-sm font-semibold whitespace-pre-line mt-1">{mess.festivalSpecial}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
