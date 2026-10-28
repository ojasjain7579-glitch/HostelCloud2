import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { Link } from "react-router-dom";
import MessBoard from "../hc/MessBoard";
import { FoodCss, Food } from "../hc/FoodArt";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function StudentMessCard() {
  const { token } = useAuth();
  const [d, setD] = useState(null);
  useEffect(() => { fetch(API + "/api/mess/my", { headers: { Authorization: "Bearer " + token }, cache: "no-store" }).then((r) => (r.ok ? r.json() : null)).then(setD).catch(() => {}); }, [token]);
  if (!d || !d.mess || !d.mess.enabled) return null;
  const m = d.mess, cur = d.current, joined = cur && ["active", "leave_pending"].includes(cur.status);
  return (
    <div className="relative overflow-hidden rounded-3xl p-6 text-white" style={{ background: "linear-gradient(135deg,#0F1F1C 0%,#2A1F10 60%,#4A3014 100%)", border: "3px solid #0F1F1C", boxShadow: "6px 6px 0 #FFC93C" }}>
      <FoodCss />
      <Food kind="bowl" size={80} className="fd-float hidden md:block" style={{ position: "absolute", right: 24, top: 14, "--r": "-8deg" }} />
      <Food kind="chai" size={60} className="fd-float hidden md:block" style={{ position: "absolute", right: 120, top: 24, "--r": "6deg", animationDelay: "-1.5s" }} />
      <p className="text-xs font-bold tracking-[0.2em] uppercase text-[#FFC93C]">{d.hostelName} mess</p>
      <h3 className="text-2xl md:text-3xl font-extrabold mt-1" style={{ fontFamily: "'Sora',sans-serif" }}>{m.name || "Hostel mess"}</h3>
      <p className="text-sm mt-1" style={{ color: "#D8CDB8" }}>{joined ? "You are in the mess." : "Optional. Join from the Mess page."} Fee {"\u20B9"}{Number(m.monthlyFee).toLocaleString("en-IN")} per month.</p>
      <MessBoard mess={m} dark title="This week's menu" />
      <Link to="/student/mess" className="inline-block mt-5 px-5 py-2.5 rounded-full font-extrabold text-sm text-[#0F1F1C] bg-[#FFC93C]" style={{ border: "2px solid #fff" }}>{joined ? "Open mess" : "Join mess"}</Link>
    </div>
  );
}
