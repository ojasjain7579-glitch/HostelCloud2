import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { MdVerified, MdBolt } from "react-icons/md";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";
const INK = "#0F1F1C";

export default function WardenBanner() {
  const { user, token, updateUser } = useAuth();
  const [name, setName] = useState(user && user.hostelName ? user.hostelName : "");

  useEffect(() => {
    if (name || !token) return;
    fetch(`${API}/api/auth/me`, { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((me) => {
        if (me && me.hostelName) {
          setName(me.hostelName);
          updateUser({ hostelName: me.hostelName, hostel: me.hostel });
        }
      })
      .catch(() => {});
  }, [name, token]);

  const full = user && user.name ? user.name : "";
  const first = full.split(" ")[0];
  const initials = full.split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase() || "W";
  const now = new Date();
  const hr = now.getHours();
  const greet = hr < 12 ? "Good morning" : hr < 17 ? "Good afternoon" : "Good evening";
  const day = now.getDate();
  const mon = now.toLocaleDateString("en-IN", { month: "short" }).toUpperCase();
  const wk = now.toLocaleDateString("en-IN", { weekday: "long" });

  return (
    <>
      <style>{`
        @keyframes wbIn{0%{opacity:0;transform:translateY(14px)}100%{opacity:1;transform:none}}
        @keyframes wbSweep{0%{transform:translateX(-130%) skewX(-20deg)}55%,100%{transform:translateX(330%) skewX(-20deg)}}
        @keyframes wbRing{to{transform:rotate(360deg)}}
        @keyframes wbDrift{0%,100%{transform:translate(0,0)}50%{transform:translate(10px,-14px)}}
        @keyframes wbDot{0%,100%{box-shadow:0 0 0 0 rgba(125,249,193,.6)}50%{box-shadow:0 0 0 7px rgba(125,249,193,0)}}
        @keyframes wbBob{0%,100%{transform:translateY(0) rotate(4deg)}50%{transform:translateY(-6px) rotate(4deg)}}
        .wb-card{animation:wbIn .6s cubic-bezier(.2,.8,.2,1) both}
        .wb-l1{animation:wbIn .6s .12s cubic-bezier(.2,.8,.2,1) both}
        .wb-l2{animation:wbIn .6s .26s cubic-bezier(.2,.8,.2,1) both}
        .wb-l3{animation:wbIn .6s .4s cubic-bezier(.2,.8,.2,1) both}
        .wb-sweep{animation:wbSweep 5.5s ease-in-out 1s infinite}
        .wb-ring{animation:wbRing 14s linear infinite}
        .wb-drift{animation:wbDrift 7s ease-in-out infinite}
        .wb-dot{animation:wbDot 2s ease-out infinite}
        .wb-bob{animation:wbBob 4s ease-in-out infinite}
        @media (prefers-reduced-motion: reduce){.wb-card,.wb-l1,.wb-l2,.wb-l3,.wb-sweep,.wb-ring,.wb-drift,.wb-dot,.wb-bob{animation:none!important}}
      `}</style>

      <div className="wb-card relative overflow-hidden mb-6 text-white" style={{ background: "linear-gradient(115deg,#0F1F1C 0%,#16302B 55%,#1F4A3E 100%)", border: "3px solid " + INK, borderRadius: 24, boxShadow: "6px 6px 0 #7DF9C1", fontFamily: "'Source Sans 3','Source Sans Pro',system-ui,sans-serif" }}>
        <div className="wb-sweep pointer-events-none absolute inset-y-0 left-0 w-1/5 bg-white/10" />
        <div className="absolute inset-0 opacity-25" style={{ backgroundImage: "radial-gradient(rgba(125,249,193,.35) 1px, transparent 1px)", backgroundSize: "22px 22px" }} />
        <span className="wb-drift absolute right-44 top-6 w-3 h-3 rounded-full bg-[#FFC93C]/80" />
        <span className="wb-drift absolute right-64 bottom-6 w-2 h-2 rounded-full bg-[#7DF9C1]/90" style={{ animationDelay: "-2s" }} />
        <span className="wb-drift absolute right-80 top-10 w-4 h-4 rounded-full bg-white/10" style={{ animationDelay: "-4s" }} />

        <div className="relative flex items-center gap-5 flex-wrap p-6 md:p-7">
          <div className="relative w-[78px] h-[78px] flex-shrink-0">
            <div className="wb-ring absolute inset-0 rounded-full" style={{ border: "2px dashed #7DF9C1" }} />
            <div className="absolute inset-2 rounded-full flex items-center justify-center text-2xl font-extrabold" style={{ background: "#7DF9C1", color: INK, border: "2px solid " + INK }}>{initials}</div>
          </div>

          <div className="min-w-0 flex-1">
            <p className="wb-l1 text-2xl text-[#7DF9C1] leading-none" style={{ fontFamily: "'Caveat',cursive" }}>{greet}{first ? ", " + first : ""}</p>
            <h2 className="wb-l2 mt-1 text-3xl md:text-5xl font-extrabold leading-tight" style={{ fontFamily: "'Bricolage Grotesque','Source Sans 3',sans-serif", letterSpacing: "-0.02em" }}>{name || "Your hostel"}</h2>
            <div className="wb-l3 flex flex-wrap items-center gap-2 mt-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold px-3 py-1.5 rounded-full" style={{ background: "#7DF9C1", color: INK }}><MdVerified /> Hostel Warden</span>
              <span className="inline-flex items-center gap-2 text-xs font-bold px-3 py-1.5 rounded-full bg-white/10"><i className="wb-dot w-2 h-2 rounded-full inline-block bg-[#7DF9C1]" /> Active now</span>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full bg-white/10"><MdBolt className="text-[#FFC93C]" /> Live dashboard</span>
            </div>
          </div>

          <div className="wb-bob hidden sm:flex flex-col items-center flex-shrink-0 rounded-2xl overflow-hidden bg-[#FFC93C]" style={{ border: "3px solid " + INK, boxShadow: "4px 4px 0 " + INK, minWidth: 96, color: INK }}>
            <div className="w-full text-center text-[11px] font-extrabold tracking-widest py-1 text-white" style={{ background: INK }}>{mon}</div>
            <div className="text-4xl font-extrabold leading-none pt-2" style={{ fontFamily: "'Bricolage Grotesque',sans-serif" }}>{day}</div>
            <div className="text-xs font-bold pb-2 pt-1">{wk}</div>
          </div>
        </div>
      </div>
    </>
  );
}
