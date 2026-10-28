import { MdApartment, MdMeetingRoom, MdCalendarToday, MdLocalCafe, MdBed, MdVpnKey } from "react-icons/md";

const INK = "#0F1F1C";

export default function StudentBanner({ name, hostelName, roomNumber, loading }) {
  const first = name ? String(name).split(" ")[0] : "";
  const now = new Date();
  const hr = now.getHours();
  const greet = hr < 12 ? "Good morning" : hr < 17 ? "Good afternoon" : "Good evening";
  const date = now.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" });
  const has = !!roomNumber;

  return (
    <>
      <style>{`
        @keyframes sbIn{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}
        @keyframes sbBg{0%{background-position:0% 50%}100%{background-position:200% 50%}}
        @keyframes sbFloat{0%,100%{transform:translateY(0) rotate(var(--r))}50%{transform:translateY(-12px) rotate(var(--r))}}
        @keyframes sbDoor{0%,15%{transform:scaleX(1)}40%,70%{transform:scaleX(.28)}95%,100%{transform:scaleX(1)}}
        @keyframes sbLight{0%,15%{opacity:0}40%,70%{opacity:1}95%,100%{opacity:0}}
        @keyframes sbShine{from{transform:translateX(-130%) skewX(-20deg)}to{transform:translateX(420%) skewX(-20deg)}}
        @keyframes sbPulse{0%,100%{box-shadow:0 0 0 0 rgba(15,138,95,.55)}50%{box-shadow:0 0 0 8px rgba(15,138,95,0)}}
        .sb-card{animation:sbIn .6s cubic-bezier(.2,.8,.2,1) both;background:linear-gradient(110deg,#7DF9C1,#FFE38A,#7DF9C1);background-size:200% 100%;animation:sbIn .6s cubic-bezier(.2,.8,.2,1) both,sbBg 12s linear infinite}
        .sb-l1{animation:sbIn .6s .12s cubic-bezier(.2,.8,.2,1) both}
        .sb-l2{animation:sbIn .6s .26s cubic-bezier(.2,.8,.2,1) both}
        .sb-l3{animation:sbIn .6s .4s cubic-bezier(.2,.8,.2,1) both}
        .sb-fl{animation:sbFloat 5s ease-in-out infinite}
        .sb-door{transform-box:fill-box;transform-origin:left center;animation:sbDoor 7s ease-in-out infinite}
        .sb-light{animation:sbLight 7s ease-in-out infinite}
        .sb-shine{animation:sbShine 5s ease-in-out 1s infinite}
        .sb-dot{animation:sbPulse 2s ease-out infinite}
        @media (prefers-reduced-motion: reduce){.sb-card,.sb-l1,.sb-l2,.sb-l3,.sb-fl,.sb-door,.sb-light,.sb-shine,.sb-dot{animation:none!important}}
      `}</style>
      <div className="sb-card relative overflow-hidden rounded-3xl" style={{ border: "3px solid " + INK, boxShadow: "6px 6px 0 " + INK, color: INK }}>
        <div className="sb-shine pointer-events-none absolute inset-y-0 left-0 w-1/5 bg-white/40" />
        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "radial-gradient(" + INK + " 1px, transparent 1px)", backgroundSize: "20px 20px" }} />
        <span className="sb-fl absolute right-56 top-6 text-4xl hidden md:block" style={{ "--r": "-10deg" }}><MdLocalCafe /></span>
        <span className="sb-fl absolute right-80 bottom-5 text-3xl hidden md:block" style={{ "--r": "8deg", animationDelay: "-2s" }}><MdBed /></span>
        <span className="sb-fl absolute right-44 bottom-8 text-3xl hidden md:block" style={{ "--r": "12deg", animationDelay: "-3.5s" }}><MdVpnKey /></span>

        <div className="relative flex items-center gap-6 flex-wrap p-6 md:p-8">
          <div className="flex-1 min-w-[240px]">
            <p className="sb-l1 text-3xl leading-none" style={{ fontFamily: "'Caveat',cursive", color: "#0F5C3F" }}>{greet}{first ? ", " + first : ""}</p>
            <h2 className="sb-l2 mt-1 text-3xl md:text-5xl font-extrabold leading-tight" style={{ fontFamily: "'Bricolage Grotesque','Source Sans 3',sans-serif", letterSpacing: "-0.02em" }}>
              {loading ? "Loading..." : hostelName || "Welcome to HostelCloud"}
            </h2>
            <div className="sb-l3 flex flex-wrap gap-2 mt-4">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold px-3 py-1.5 rounded-full text-white" style={{ background: INK }}><MdApartment /> Student</span>
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold px-3 py-1.5 rounded-full bg-white" style={{ border: "2px solid " + INK }}>
                <i className={(has ? "sb-dot " : "") + "w-2 h-2 rounded-full inline-block"} style={{ background: has ? "#0F8A5F" : "#FF6A3D" }} />
                {has ? "Room " + roomNumber : "No room yet"}
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full bg-white/70"><MdCalendarToday /> {date}</span>
            </div>
          </div>

          <div className="relative flex-shrink-0 mx-auto">
            <svg width="150" height="170" viewBox="0 0 150 170" aria-hidden="true">
              <rect x="14" y="10" width="122" height="150" rx="10" fill={INK} />
              <rect className="sb-light" x="22" y="18" width="106" height="134" rx="6" fill="#FFC93C" />
              <rect x="22" y="18" width="106" height="134" rx="6" fill="none" stroke="#7DF9C1" strokeWidth="2" />
              <g className="sb-door"><rect x="22" y="18" width="106" height="134" rx="6" fill="#16302B" stroke="#7DF9C1" strokeWidth="3" /><circle cx="112" cy="88" r="6" fill="#FFC93C" /><rect x="40" y="36" width="70" height="40" rx="4" fill="none" stroke="#7DF9C1" strokeOpacity=".5" strokeWidth="2" /></g>
              <rect x="44" y="0" width="62" height="22" rx="6" fill="#FF6A3D" stroke={INK} strokeWidth="3" />
              <text x="75" y="16" textAnchor="middle" fontSize="13" fontWeight="800" fill="#fff" fontFamily="'Bricolage Grotesque',sans-serif">{has ? roomNumber : "HOME"}</text>
            </svg>
          </div>
        </div>
      </div>
    </>
  );
}
