import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { MdArrowBack, MdArrowForward, MdVerifiedUser, MdLock, MdApartment, MdSchool, MdSupervisorAccount, MdCheckCircle, MdReceiptLong, MdBuild } from "react-icons/md";

const AUD2 = [
  { icon: <MdSchool />, t: "Students", d: "Walk the hostel map, book a room, pay rent and ask for leave from your phone.", chips: ["Room map", "Rent and receipts", "Mess menu"] },
  { icon: <MdSupervisorAccount />, t: "Wardens", d: "Allotments, requests, visitors, mess and complaints on one desk.", chips: ["Bed map", "Requests", "Notices"] },
  { icon: <MdApartment />, t: "Hostel owners", d: "List your hostel, appoint wardens and watch rent and occupancy live.", chips: ["List hostel", "Wardens", "Reports"] },
];
const DOORS = [];
{
  const ST = ["free", "part", "full", "free", "part", "full", "part", "free", "free", "full", "free", "part", "free", "full", "part"];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) { const k = r * 5 + c; DOORS.push({ x: 96 + c * 36, y: 70 + r * 38, s: ST[k], d: ((k * 0.9) % 7).toFixed(1) + "s" }); }
}

const AUD = [
  { em: "\u{1F393}", t: "Students", d: "Find a room, pay rent, raise complaints and see everything from your phone.", chips: ["Book rooms", "Pay rent", "Complaints"] },
  { em: "\u{1F9D1}\u200D\u{1F4BC}", t: "Wardens", d: "Run the hostel day to day: allotments, visitors, notices and leave in one desk.", chips: ["Allotment", "Visitors", "Notices"] },
  { em: "\u{1F3E2}", t: "Hostel owners", d: "List your hostel, appoint wardens and watch rent and occupancy in one place.", chips: ["List hostel", "Wardens", "Reports"] },
];

const CSS = `
.hcA-root{min-height:100vh;display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);background:#F3F6F1;font-family:'Manrope','Segoe UI',system-ui,sans-serif;color:#14201C}
@media (max-width:1023px){.hcA-root{grid-template-columns:minmax(0,1fr)}.hcA-side{display:none}}
@keyframes hcA-rise{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}
@keyframes hcA-float{0%,100%{transform:translateY(0) rotate(-1.5deg)}50%{transform:translateY(-9px) rotate(1.5deg)}}
@keyframes hcA-blob{0%,100%{transform:translate(0,0) scale(1)}50%{transform:translate(24px,-20px) scale(1.12)}}
@keyframes hcA-win{0%,30%{fill:#1C4034}38%,78%{fill:#FFD66B}86%,100%{fill:#1C4034}}
@keyframes hcA-swap{from{opacity:0;transform:translateX(14px)}to{opacity:1;transform:none}}
@keyframes hcA-shake{0%,100%{transform:translateX(0)}20%{transform:translateX(-7px)}40%{transform:translateX(7px)}60%{transform:translateX(-4px)}80%{transform:translateX(4px)}}
@keyframes hcA-shine{from{transform:translateX(-120%) skewX(-20deg)}to{transform:translateX(260%) skewX(-20deg)}}
.hcA-rise{animation:hcA-rise .6s cubic-bezier(.16,1,.3,1) both}
.hcA-shake{animation:hcA-shake .45s ease}
.hcA-btn{position:relative;overflow:hidden}
.hcA-btn::after{content:"";position:absolute;top:0;bottom:0;width:40%;background:rgba(255,255,255,.18);transform:translateX(-120%) skewX(-20deg)}
.hcA-btn:hover::after{animation:hcA-shine .8s ease}

.hcA-side{position:sticky;top:0;align-self:start;height:100vh;overflow:hidden;display:flex;flex-direction:column;padding:34px 44px 26px;color:#fff;background:linear-gradient(165deg,#0B1814 0%,#0F2A22 55%,#124536 120%)}
.hcA-side::before{content:"";position:absolute;inset:0;background-image:radial-gradient(rgba(125,249,193,.18) 1px,transparent 1px);background-size:26px 26px;opacity:.35;pointer-events:none}
.hcA-side>*:not(.hcA-bl){position:relative;z-index:1}
.hcA-bl{position:absolute;border-radius:50%;filter:blur(44px);pointer-events:none;animation:hcA-blob 10s ease-in-out infinite}
.hcA-bl.a{width:340px;height:340px;right:-90px;top:-90px;background:rgba(31,203,141,.35)}
.hcA-bl.b{width:260px;height:260px;left:-70px;bottom:40px;background:rgba(255,201,60,.16);animation-delay:-5s}
.hcA-brand{display:inline-flex;align-items:center;gap:11px;width:fit-content;text-decoration:none;color:#fff}
.hcA-bn{font:800 25px 'Sora','Manrope',sans-serif;letter-spacing:-.03em}
.hcA-bn span{color:#7DF9C1}
.hcA-mid{margin-top:clamp(16px,4vh,40px)}
.hcA-h{font:800 clamp(30px,3.2vw,44px) 'Sora','Manrope',sans-serif;letter-spacing:-.04em;line-height:1.06}
.hcA-h span{color:#7DF9C1}
.hcA-sub{margin-top:10px;color:rgba(255,255,255,.72);max-width:430px;font-size:15px}
.hcA-aud{display:grid;gap:10px;margin-top:20px}
.hcA-ac{display:flex;gap:14px;align-items:flex-start;padding:12px 15px;border-radius:18px;border:1px solid rgba(255,255,255,.1);background:rgba(255,255,255,.04);cursor:pointer;opacity:.62;transition:opacity .25s,background .25s,border-color .25s,transform .25s}
.hcA-ac:hover{opacity:.9}
.hcA-ac.on{opacity:1;background:rgba(125,249,193,.13);border-color:rgba(125,249,193,.5);transform:translateX(6px)}
.hcA-ae{width:42px;height:42px;border-radius:14px;background:rgba(255,255,255,.1);display:flex;align-items:center;justify-content:center;font-size:22px;flex:none}
.hcA-ac.on .hcA-ae{background:#7DF9C1}
.hcA-at{font:800 16px 'Sora','Manrope',sans-serif;line-height:1.3}
.hcA-ad{font-size:13.5px;color:rgba(255,255,255,.75);margin-top:2px;line-height:1.45}
.hcA-ch{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}
.hcA-ch i{font-style:normal;font-size:12px;font-weight:700;padding:3px 10px;border-radius:99px;background:rgba(255,255,255,.1)}
.hcA-ac.on .hcA-ad,.hcA-ac.on .hcA-ch{animation:hcA-swap .4s both}
.hcA-scene{position:relative;flex:1 1 0;min-height:0;margin-top:12px}
.hcA-scene svg{position:absolute;inset:0;width:100%;height:100%}
.hcA-w{animation:hcA-win 5s infinite}
.hcA-fc{position:absolute;background:#fff;color:#14201C;border-radius:14px;padding:7px 12px;font:800 12.5px 'Manrope',sans-serif;box-shadow:0 14px 24px -12px rgba(0,0,0,.6);animation:hcA-float 5s ease-in-out infinite;white-space:nowrap}
.hcA-fc.c1{left:2%;top:4%}
.hcA-fc.c2{right:2%;top:32%;animation-delay:-1.6s}
.hcA-fc.c3{left:18%;bottom:4%;animation-delay:-3.2s}
.hcA-trust{display:flex;gap:18px;flex-wrap:wrap;margin-top:10px;font-size:12.5px;color:rgba(255,255,255,.62);font-weight:600}
.hcA-trust span{display:inline-flex;gap:6px;align-items:center}
.hcA-trust svg{color:#7DF9C1;font-size:16px}
@media (max-height:800px){.hcA-ch,.hcA-sub{display:none}}
@media (max-height:660px){.hcA-scene,.hcA-ad{display:none}}

.hcA-ac{opacity:.82;align-items:center;position:relative;overflow:hidden}
.hcA-ac.on{opacity:1;transform:translateX(4px);box-shadow:0 18px 28px -20px rgba(0,0,0,.7)}
.hcA-ae{width:46px;height:46px;border-radius:14px;font-size:24px;color:#fff;background:linear-gradient(145deg,rgba(255,255,255,.2),rgba(255,255,255,.06));box-shadow:inset 0 1px 0 rgba(255,255,255,.3)}
.hcA-ac.on .hcA-ae{background:linear-gradient(145deg,#7DF9C1,#1FCB8D);color:#06251A}
.hcA-ad{display:block!important}
.hcA-ch{margin-top:7px}
.hcA-ac:not(.on) .hcA-ch{display:none}
.hcA-pr{position:absolute;left:0;bottom:0;height:3px;width:100%;background:#7DF9C1;transform-origin:left;animation:hcA-prog 3.6s linear both}
@keyframes hcA-prog{from{transform:scaleX(0)}to{transform:scaleX(1)}}
.hcA-fc svg{color:#0B7A55;font-size:16px;vertical-align:-3px;margin-right:6px}
.hcA-dr{transform-box:fill-box;transform-origin:left center;animation:hcA-open 7s ease-in-out infinite;animation-delay:var(--d)}
.hcA-dr.free{fill:#34D399}
.hcA-dr.part{fill:#FBBF24}
.hcA-dr.full{fill:#FB7185}
@keyframes hcA-open{0%,10%,100%{transform:scaleX(1)}4%{transform:scaleX(.22)}}
.hcA-main{min-height:100vh;display:flex;align-items:center;justify-content:center;padding:30px 22px;background:radial-gradient(520px 300px at 100% 0%,rgba(31,203,141,.13),transparent 65%),#F3F6F1}
.hcA-wrap{width:100%;max-width:460px}
.hcA-bar{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:16px;flex-wrap:wrap}
.hcA-mob{display:none;align-items:center;gap:9px;text-decoration:none;font:800 20px 'Sora',sans-serif;color:#14201C;letter-spacing:-.03em}
.hcA-mob span{color:#0B7A55}
@media (max-width:1023px){.hcA-mob{display:inline-flex}}
.hcA-back{display:inline-flex;align-items:center;gap:6px;color:#6f8379;font-weight:700;font-size:14px;text-decoration:none}
.hcA-back:hover{color:#14201C}
.hcA-owner{display:inline-flex;align-items:center;gap:7px;font-size:13px;color:#33463d;text-decoration:none;background:#fff;border:1px solid #DDE5DA;border-radius:99px;padding:6px 8px 6px 13px;font-weight:600;transition:transform .15s,box-shadow .2s}
.hcA-owner b{color:#fff;background:#0F3D2E;border-radius:99px;padding:3px 10px;display:inline-flex;align-items:center;gap:4px}
.hcA-owner:hover{transform:translateY(-2px);box-shadow:0 10px 18px -12px rgba(20,32,28,.5)}
.hcA-card{position:relative;overflow:hidden;background:#fff;border:1px solid #E3E9DF;border-radius:28px;padding:32px 28px 28px;box-shadow:0 30px 56px -30px rgba(20,32,28,.4)}
.hcA-card::before{content:"";position:absolute;left:0;right:0;top:0;height:5px;background:linear-gradient(90deg,#0F3D2E,#1FCB8D,#F5B400)}
.hcA-title{font:800 clamp(28px,3vw,36px) 'Sora','Manrope',sans-serif;letter-spacing:-.035em;line-height:1.1;color:#14201C}
.hcA-st{color:#5B6E65;margin:8px 0 22px;font-size:15px}
.hcA-foot2{margin-top:22px;padding-top:18px;border-top:1px dashed #DDE5DA;text-align:center;font-size:14px;color:#5B6E65}
.hcA-cta{display:flex;align-items:center;justify-content:center;gap:8px;height:46px;border-radius:14px;border:1.5px solid #D5DED1;background:#fff;color:#14201C;font-weight:800;font-size:14px;text-decoration:none;transition:transform .15s,box-shadow .2s,border-color .2s}
.hcA-cta:hover{transform:translateY(-2px);border-color:#0F3D2E;box-shadow:0 10px 18px -12px rgba(20,32,28,.5)}
.hcA-cta.main{background:#0F3D2E;color:#fff;border-color:#0F3D2E}
@media (prefers-reduced-motion:reduce){.hcA-bl,.hcA-w,.hcA-fc,.hcA-rise,.hcA-ac.on .hcA-ad,.hcA-ac.on .hcA-ch{animation:none!important}}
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
  const [a, setA] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setA((v) => (v + 1) % AUD.length), 3600);
    return () => clearInterval(t);
  }, []);
  const wins = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) wins.push([124 + c * 30, 58 + r * 40, (r * 4 + c) * 0.45]);

  return (
    <div className="hcA-root">
      <style>{CSS}</style>

      <aside className="hcA-side">
        <i className="hcA-bl a" /><i className="hcA-bl b" />
        <Link to="/" className="hcA-brand"><BrandMark /><span className="hcA-bn">Hostel<span>Cloud</span></span></Link>

        <div className="hcA-mid">
          <h2 className="hcA-h">One platform for <span>every hostel.</span></h2>
          <p className="hcA-sub">Built for the three people who make a hostel work.</p>
          <div className="hcA-aud">
            {AUD2.map((x, i) => (
              <div key={x.t} className={"hcA-ac" + (i === a ? " on" : "")} onMouseEnter={() => setA(i)} onClick={() => setA(i)}>
                <span className="hcA-ae">{x.icon}</span>
                <div>
                  <p className="hcA-at">{x.t}</p>
                  <p className="hcA-ad">{x.d}</p>
                  <div className="hcA-ch">{x.chips.map((c) => <i key={c}>{c}</i>)}</div>
                </div>
                {i === a && <i className="hcA-pr" key={"p" + a} />}
              </div>
            ))}
          </div>
        </div>

        <div className="hcA-scene" aria-hidden="true">
          <svg viewBox="0 0 360 210" preserveAspectRatio="xMidYMax meet">
            <defs>
              <linearGradient id="hcaG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="rgba(125,249,193,.28)" /><stop offset="1" stopColor="rgba(125,249,193,0)" /></linearGradient>
              <linearGradient id="hcaB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#14382C" /><stop offset="1" stopColor="#0E2A21" /></linearGradient>
            </defs>
            <rect x="0" y="186" width="360" height="24" fill="url(#hcaG)" />
            <polygon points="70,64 180,22 290,64" fill="#0F2A22" stroke="#7DF9C1" strokeOpacity=".5" />
            <rect x="80" y="62" width="200" height="124" rx="6" fill="url(#hcaB)" stroke="#7DF9C1" strokeOpacity=".4" />
            {[0, 1, 2].map((r) => <line key={r} x1="80" x2="280" y1={106 + r * 38 - 36 + 38} y2={106 + r * 38 - 36 + 38} stroke="rgba(125,249,193,.14)" />)}
            {DOORS.map((d, i) => (
              <g key={i}>
                <path d={"M" + d.x + " " + (d.y + 30) + " V" + (d.y + 10) + " a12 12 0 0 1 24 0 V" + (d.y + 30) + " Z"} fill="#08150F" />
                <path className={"hcA-dr " + d.s} style={{ "--d": d.d }} d={"M" + d.x + " " + (d.y + 30) + " V" + (d.y + 10) + " a12 12 0 0 1 24 0 V" + (d.y + 30) + " Z"} />
              </g>
            ))}
            <rect x="166" y="156" width="28" height="30" rx="4" fill="#0A1B14" stroke="#7DF9C1" strokeOpacity=".5" />
          </svg>
          <span className="hcA-fc c1"><MdCheckCircle />Room booked</span>
          <span className="hcA-fc c2"><MdReceiptLong />Rent paid {"\u20B9"}6,000</span>
          <span className="hcA-fc c3"><MdBuild />Complaint solved</span>
        </div>

        <div className="hcA-trust">
          <span><MdVerifiedUser /> Verified hostels</span>
          <span><MdLock /> Secure login</span>
          <span><MdApartment /> Built for hostels</span>
        </div>
      </aside>

      <main className="hcA-main">
        <div className="hcA-wrap hcA-rise">
          <div className="hcA-bar">
            <Link to="/" className="hcA-mob"><BrandMark size={32} />Hostel<span>Cloud</span></Link>
            <Link to="/" className="hcA-back"><MdArrowBack /> Home</Link>
            <Link to="/owners" className="hcA-owner">{"\u{1F3E2}"} Hostel owner? <b>List your hostel <MdArrowForward /></b></Link>
          </div>
          <div className="hcA-card">
            <h1 className="hcA-title">{title}</h1>
            <p className="hcA-st">{subtitle}</p>
            {children}
            {footer && <div className="hcA-foot2">{footer}</div>}
          </div>
        </div>
      </main>
    </div>
  );
};

export default AuthShell;
