import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { MdMeetingRoom, MdReceiptLong, MdReport, MdGroups, MdArrowBack, MdFormatQuote } from "react-icons/md";

const QUOTES = [
  { text: "Your room, your rules, your people, all in one app.", tag: "Live your hostel life" },
  { text: "Pay rent in seconds and keep every receipt safe.", tag: "Rent made easy" },
  { text: "Raise a complaint once. Track it until it is fixed.", tag: "Heard, every time" },
  { text: "Your family visits, approved before they arrive.", tag: "Visitors, sorted" },
];

const FEATURES = [
  { icon: <MdMeetingRoom />, label: "Book rooms online", color: "bg-[#7DF9C1] text-[#0F1F1C]" },
  { icon: <MdReceiptLong />, label: "Pay rent, get slips", color: "bg-[#FFC93C] text-[#0F1F1C]" },
  { icon: <MdReport />, label: "Track complaints", color: "bg-[#FF6A3D] text-white" },
  { icon: <MdGroups />, label: "Approve visitors", color: "bg-white text-[#0F1F1C]" },
];

const CSS = `
@keyframes hcA-rise { from { opacity: 0; transform: translateY(18px); } to { opacity: 1; transform: translateY(0); } }
@keyframes hcA-float { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-8px); } }
@keyframes hcA-quote { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
@keyframes hcA-blob { 0%,100% { transform: translate(0,0) scale(1); } 50% { transform: translate(24px,-20px) scale(1.12); } }
@keyframes hcA-shake { 0%,100% { transform: translateX(0); } 20% { transform: translateX(-7px); } 40% { transform: translateX(7px); } 60% { transform: translateX(-4px); } 80% { transform: translateX(4px); } }
@keyframes hcA-shine { from { transform: translateX(-120%) skewX(-20deg); } to { transform: translateX(260%) skewX(-20deg); } }
.hcA-rise { animation: hcA-rise .6s cubic-bezier(.16,1,.3,1) both; }
.hcA-float { animation: hcA-float 4s ease-in-out infinite; }
.hcA-quote { animation: hcA-quote .6s ease both; }
.hcA-blob { animation: hcA-blob 9s ease-in-out infinite; }
.hcA-shake { animation: hcA-shake .45s ease; }
.hcA-btn { position: relative; overflow: hidden; }
.hcA-btn::after { content: ""; position: absolute; top: 0; bottom: 0; width: 40%; background: rgba(255,255,255,.18); transform: translateX(-120%) skewX(-20deg); }
.hcA-btn:hover::after { animation: hcA-shine .8s ease; }
@media (prefers-reduced-motion: reduce) { .hcA-rise,.hcA-float,.hcA-quote,.hcA-blob,.hcA-shake { animation: none !important; } }
`;

export const BrandMark = ({ size = 44 }) => (
  <svg width={size} height={size} viewBox="0 0 44 44" fill="none" aria-hidden="true">
    <rect width="44" height="44" rx="13" fill="#7DF9C1" />
    <path d="M11 21.5 22 12l11 9.5V32a1 1 0 0 1-1 1H12a1 1 0 0 1-1-1V21.5Z" fill="#0F1F1C" />
    <circle cx="22" cy="23" r="3.2" fill="#7DF9C1" />
    <rect x="21" y="25" width="2" height="5" rx="1" fill="#7DF9C1" />
  </svg>
);

export const Field = ({ label, icon, right, ...props }) => (
  <label className="block">
    <span className="block text-sm font-bold text-[#0F1F1C] mb-1.5">{label}</span>
    <span className="relative flex items-center group">
      <span className="absolute left-4 text-xl text-gray-400 group-focus-within:text-[#0F5C3F] transition-colors">{icon}</span>
      <input
        {...props}
        className="w-full bg-white border border-gray-200 rounded-2xl py-3.5 pl-12 pr-12 text-sm text-[#0F1F1C] placeholder-gray-400 outline-none transition-all focus:border-[#0F1F1C] focus:ring-4 focus:ring-[#7DF9C1]/50"
      />
      {right && <span className="absolute right-3 flex items-center">{right}</span>}
    </span>
  </label>
);

const AuthShell = ({ title, subtitle, children, footer }) => {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((v) => (v + 1) % QUOTES.length), 4500);
    return () => clearInterval(t);
  }, []);
  const q = QUOTES[i];

  return (
    <div className="min-h-screen grid lg:grid-cols-[1.05fr_1fr] bg-[#F5F7F2]">
      <style>{CSS}</style>

      {/* Brand panel */}
      <aside className="hidden lg:flex relative flex-col justify-between bg-[#0F1F1C] text-white p-12 overflow-hidden">
        <div className="hcA-blob absolute -top-24 -right-24 w-96 h-96 rounded-full bg-[#7DF9C1]/10" />
        <div className="hcA-blob absolute bottom-10 -left-20 w-72 h-72 rounded-full bg-[#FFC93C]/10" style={{ animationDelay: "-4s" }} />
        <div
          className="absolute inset-0 opacity-30"
          style={{ backgroundImage: "radial-gradient(rgba(125,249,193,.25) 1px, transparent 1px)", backgroundSize: "26px 26px" }}
        />

        <Link to="/" className="relative z-10 inline-flex items-center gap-3 w-fit">
          <BrandMark />
          <span className="text-2xl font-extrabold tracking-tight">Hostel<span className="text-[#7DF9C1]">Cloud</span></span>
        </Link>

        <div className="relative z-10 max-w-lg">
          <h2 className="text-5xl font-extrabold leading-[1.05] tracking-tight hcA-rise">
            Hostel life,<br />
            <span className="text-[#7DF9C1]">without the chaos.</span>
          </h2>

          <div key={i} className="hcA-quote mt-8 bg-white/5 border border-white/10 backdrop-blur rounded-3xl p-6">
            <MdFormatQuote className="text-4xl text-[#FFC93C]" />
            <p className="text-xl font-semibold leading-snug -mt-1">{q.text}</p>
            <p className="text-sm text-[#7DF9C1] font-bold mt-3">{q.tag}</p>
          </div>
          <div className="flex gap-1.5 mt-4">
            {QUOTES.map((_, n) => (
              <span key={n} className={`h-1.5 rounded-full transition-all duration-500 ${n === i ? "w-8 bg-[#7DF9C1]" : "w-1.5 bg-white/25"}`} />
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3 mt-8">
            {FEATURES.map((f, n) => (
              <div
                key={f.label}
                className="hcA-float flex items-center gap-3 bg-white/5 border border-white/10 rounded-2xl p-3"
                style={{ animationDelay: `${n * -0.9}s` }}
              >
                <span className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl ${f.color}`}>{f.icon}</span>
                <span className="text-sm font-semibold">{f.label}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="relative z-10 text-sm text-white/40">Rooms, rent, complaints and visitors. One simple app for every hostel.</p>
      </aside>

      {/* Form side */}
      <main className="flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md hcA-rise">
          <div className="lg:hidden flex items-center justify-between mb-8">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <BrandMark size={38} />
              <span className="text-xl font-extrabold tracking-tight text-[#0F1F1C]">Hostel<span className="text-[#0F8A5F]">Cloud</span></span>
            </Link>
          </div>

          <Link to="/" className="hidden lg:inline-flex items-center gap-1.5 text-sm font-semibold text-gray-400 hover:text-[#0F1F1C] transition-colors mb-6">
            <MdArrowBack /> Back to home
          </Link>

          <h1 className="text-4xl font-extrabold tracking-tight text-[#0F1F1C]">{title}</h1>
          <p className="text-gray-500 mt-2 mb-8">{subtitle}</p>

          {children}

          <div className="mt-8 text-center text-sm text-gray-500">{footer}</div>
        </div>
      </main>
    </div>
  );
};

export default AuthShell;
