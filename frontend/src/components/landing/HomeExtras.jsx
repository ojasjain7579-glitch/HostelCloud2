import { useEffect, useRef, useState } from "react";
import {
  MdMeetingRoom, MdReceiptLong, MdRestaurant, MdEventAvailable, MdExitToApp, MdGroups, MdReport,
  MdWbSunny, MdFastfood, MdBedtime,
} from "react-icons/md";

const SECTIONS = [["top", "Home"], ["map", "Map"], ["features", "Features"], ["how", "How it works"], ["hostels", "Hostels"], ["join", "Join"]];

export const ScrollDock = () => {
  const [cur, setCur] = useState("top");
  const [pct, setPct] = useState(0);
  useEffect(() => {
    const on = () => {
      let c = "top";
      SECTIONS.forEach((s) => {
        const el = document.getElementById(s[0]);
        if (el && el.getBoundingClientRect().top < window.innerHeight * 0.4) c = s[0];
      });
      setCur(c);
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      setPct(max > 0 ? (h.scrollTop / max) * 100 : 0);
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
    };
  }, []);
  const go = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const C = 2 * Math.PI * 24;
  return (
    <>
      <nav className="dk" aria-label="Page sections">
        {SECTIONS.map((s) => (
          <button key={s[0]} type="button" className={"dk-dot" + (cur === s[0] ? " on" : "")} onClick={() => go(s[0])} aria-label={s[1]}>
            <span className="dk-lab">{s[1]}</span>
          </button>
        ))}
      </nav>
      <button type="button" className={"dk-top" + (pct > 8 ? " show" : "")} onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} aria-label="Back to top">
        <svg viewBox="0 0 56 56" className="dk-ring" aria-hidden="true">
          <circle cx="28" cy="28" r="24" fill="none" stroke="rgba(15,31,28,.15)" strokeWidth="3" />
          <circle cx="28" cy="28" r="24" fill="none" stroke="#0F8A5F" strokeWidth="3" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C - (C * pct) / 100} transform="rotate(-90 28 28)" />
        </svg>
        <svg viewBox="0 0 24 24" className="dk-arr" aria-hidden="true"><path d="M7 14l5-5 5 5z" fill="currentColor" /></svg>
      </button>
    </>
  );
};

const READ = "Book a room, pay your rent, raise a complaint, invite your family, join the mess and get your gate pass. All from one app, all from your phone.";
const CHIPS = [[MdMeetingRoom, "Rooms"], [MdReceiptLong, "Rent"], [MdRestaurant, "Mess"], [MdEventAvailable, "Leave"], [MdExitToApp, "Gate pass"], [MdGroups, "Visitors"], [MdReport, "Complaints"]];

export const Tagline = () => {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  const [p, setP] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold: 0.2 });
    io.observe(el);
    const on = () => {
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      setP(Math.max(0, Math.min(1, (vh * 0.85 - r.top) / (vh * 0.9))));
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
    };
  }, []);
  const words = READ.split(" ");
  return (
    <section ref={ref} className={"tg-sec" + (seen ? " tg-in" : "")}>
      <div className="tg-wrap">
        <h2 className="tg-h">
          <span className="tg-line"><span className="tg-word">Hostels, Simplified.</span></span>
          <span className="tg-line"><span className="tg-word tg-g">Life, Amplified.</span></span>
        </h2>
        <p className="tg-read">
          {words.map((w, i) => <span key={i} className={i / words.length < p * 1.15 ? "on" : ""}>{w} </span>)}
        </p>
        <div className="tg-chips">
          {CHIPS.map((c, i) => {
            const Ic = c[0];
            return <span key={c[1]} className="tg-chip" style={{ animationDelay: i * -0.55 + "s" }}><Ic /> {c[1]}</span>;
          })}
        </div>
      </div>
    </section>
  );
};

const MEALS = [
  { k: "Breakfast", t: "7:30 AM", i: MdWbSunny, c: "#FBBF24", items: ["Poha", "Tea or milk"] },
  { k: "Lunch", t: "12:30 PM", i: MdRestaurant, c: "#22D3EE", items: ["Dal", "Rice", "Roti"] },
  { k: "Snacks", t: "5:00 PM", i: MdFastfood, c: "#F472B6", items: ["Samosa", "Chai"] },
  { k: "Dinner", t: "8:00 PM", i: MdBedtime, c: "#A78BFA", items: ["Mix veg", "Dal", "Roti"] },
];

export const MessPeek = () => (
  <div className="mp">
    <div className="mp-grid">
      {MEALS.map((m, i) => {
        const Ic = m.i;
        return (
          <div key={m.k} className="mp-card" style={{ "--c": m.c, animationDelay: i * 90 + "ms" }}>
            <span className="mp-ico"><Ic /></span>
            <div><b>{m.k}</b><small>{m.t}</small><p>{m.items.join(", ")}</p></div>
          </div>
        );
      })}
    </div>
    <p className="mp-note">Sample menu. Every hostel's warden sets its own menu and timings.</p>
  </div>
);