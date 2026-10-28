import { useState } from "react";
import { MdContentCopy, MdSchedule, MdDeleteSweep, MdSync } from "react-icons/md";
import { Food, MEAL_KIND } from "./FoodArt";
import { parseMenu } from "./MessBoard";
import { B } from "./HcKit";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const LONG = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const KEYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
const ORDER = ["Breakfast", "Lunch", "Snacks", "Dinner"];
const COL = { Breakfast: "#FFC93C", Lunch: "#7DF9C1", Snacks: "#FF9A7A", Dinner: "#9AD7FF" };
const DEFT = { Breakfast: ["07:30", "09:00"], Lunch: ["12:30", "14:00"], Snacks: ["17:00", "18:00"], Dinner: ["19:30", "21:00"] };

export default function MenuEditor({ value, onChange, meals, oldMenu }) {
  const [d, setD] = useState((new Date().getDay() + 6) % 7);
  const wm = value || {};
  const shown = ORDER.filter((m) => !meals || meals.length === 0 || meals.includes(m));
  const key = KEYS[d];
  const get = (k, m) => (wm[k] && wm[k][m]) || { items: [], start: "", end: "" };
  const put = (k, m, patch) => {
    const day = { ...(wm[k] || {}) };
    day[m] = { ...get(k, m), ...patch };
    onChange({ ...wm, [k]: day });
  };
  const filled = (k) => ORDER.some((m) => get(k, m).items.some((x) => String(x).trim()));

  const copyAll = () => {
    if (!window.confirm("Copy " + LONG[d] + "'s menu to all 7 days? This replaces the other days.")) return;
    const src = wm[key] || {};
    const n = {};
    KEYS.forEach((k) => { n[k] = JSON.parse(JSON.stringify(src)); });
    onChange(n);
  };
  const timesAll = () => {
    const n = { ...wm };
    KEYS.forEach((k) => {
      const day = { ...(n[k] || {}) };
      shown.forEach((m) => { const s = get(key, m); day[m] = { ...get(k, m), start: s.start, end: s.end }; });
      n[k] = day;
    });
    onChange(n);
  };
  const defaults = () => {
    const day = { ...(wm[key] || {}) };
    shown.forEach((m) => { const c = get(key, m); day[m] = { ...c, start: c.start || DEFT[m][0], end: c.end || DEFT[m][1] }; });
    onChange({ ...wm, [key]: day });
  };
  const clearDay = () => { if (window.confirm("Clear everything for " + LONG[d] + "?")) onChange({ ...wm, [key]: {} }); };
  const importOld = () => {
    const old = parseMenu(oldMenu);
    if (!Object.keys(old).length) { window.alert("No old text menu found to import."); return; }
    const n = { ...wm };
    Object.keys(old).forEach((i) => {
      const k = KEYS[i];
      const day = { ...(n[k] || {}) };
      old[i].forEach((x) => { if (ORDER.includes(x.meal)) day[x.meal] = { ...get(k, x.meal), items: x.items }; });
      n[k] = day;
    });
    onChange(n);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <p className="text-sm font-bold">Weekly menu with timings</p>
        {oldMenu && String(oldMenu).trim() && <button type="button" onClick={importOld} className="hk-btn px-3 py-1.5 rounded-full text-xs font-bold bg-white" style={{ border: "1.5px solid #D9E2DB" }}>Import old text menu</button>}
      </div>
      <div className="flex gap-1.5 flex-wrap">
        {DAYS.map((x, i) => (
          <button key={x} type="button" onClick={() => setD(i)} className="px-3.5 py-1.5 rounded-full text-xs font-extrabold" style={d === i ? { background: "#FFC93C", border: "2px solid #0F1F1C" } : { background: "#fff", border: "2px solid #0F1F1C" }}>
            {x}{filled(KEYS[i]) ? " \u2713" : ""}
          </button>
        ))}
      </div>
      <p className="text-sm font-extrabold">{LONG[d]}</p>
      <div className="grid sm:grid-cols-2 gap-3">
        {shown.map((m) => {
          const x = get(key, m);
          return (
            <div key={m} className="rounded-2xl p-3 bg-white space-y-2" style={{ border: "2px solid #0F1F1C", boxShadow: "3px 3px 0 " + COL[m] }}>
              <p className="font-extrabold text-sm flex items-center gap-2">{MEAL_KIND[m] && <Food kind={MEAL_KIND[m]} size={26} />}{m}</p>
              <div className="flex items-center gap-2">
                <input type="time" className="hk-inp" value={x.start || ""} onChange={(e) => put(key, m, { start: e.target.value })} />
                <span className="text-xs font-bold">to</span>
                <input type="time" className="hk-inp" value={x.end || ""} onChange={(e) => put(key, m, { end: e.target.value })} />
              </div>
              <textarea className="hk-inp" rows={4} placeholder={"One item per line\nPoha\nTea"} value={(x.items || []).join("\n")} onChange={(e) => put(key, m, { items: e.target.value.split("\n") })} />
            </div>
          );
        })}
      </div>
      <div className="flex gap-2 flex-wrap">
        <B c="#FFC93C" onClick={defaults}><MdSchedule /> Set default timings</B>
        <B c="#7DF9C1" onClick={timesAll}><MdSync /> Apply timings to all days</B>
        <B c="#9AD7FF" onClick={copyAll}><MdContentCopy /> Copy this day to all days</B>
        <B c="#FF9A7A" onClick={clearDay}><MdDeleteSweep /> Clear day</B>
      </div>
      <p className="text-xs" style={{ color: "#6B7B73" }}>Changes here are saved only when you press "Save mess settings".</p>
    </div>
  );
}
