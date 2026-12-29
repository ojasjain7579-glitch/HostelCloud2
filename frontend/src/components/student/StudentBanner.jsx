import { Link } from "react-router-dom";
import { MdSearch, MdMeetingRoom, MdPayment, MdRestaurant } from "react-icons/md";

const CSS = `
@keyframes sb5-in{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}
@keyframes sb5-cl{from{transform:translateX(-90px)}to{transform:translateX(420px)}}
@keyframes sb5-tw{0%,100%{opacity:.25}50%{opacity:1}}
@keyframes sb5-gl{0%,100%{opacity:.35}50%{opacity:1}}
@keyframes sb5-sh{to{background-position:-200% 0}}
.sb5{position:relative;overflow:hidden;isolation:isolate;display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);align-items:center;gap:18px;border-radius:26px;padding:30px 32px;color:#fff;background:var(--sky);box-shadow:0 34px 60px -36px rgba(10,24,52,.9);animation:sb5-in .6s backwards}
@media (max-width:900px){.sb5{grid-template-columns:minmax(0,1fr);padding:24px 22px}.sb5-r{display:none}}
.sb5::before{content:"";position:absolute;inset:0;z-index:-1;background-image:radial-gradient(rgba(255,255,255,.1) 1px,transparent 1px);background-size:24px 24px;-webkit-mask-image:linear-gradient(90deg,transparent,#000 65%);mask-image:linear-gradient(90deg,transparent,#000 65%)}
.sb5-crumb{display:inline-flex;gap:8px;align-items:center;font:700 12.5px 'Manrope',sans-serif;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.28);padding:5px 14px;border-radius:99px;max-width:100%}
.sb5-crumb b{opacity:.55}
.sb5 h1{font:800 clamp(28px,3.8vw,46px) 'Sora',sans-serif;letter-spacing:-.04em;line-height:1.08;margin-top:14px}
.sb5-p{margin-top:8px;color:rgba(255,255,255,.85);max-width:470px;font-size:15.5px;line-height:1.55}
.sb5-ac{display:flex;gap:10px;flex-wrap:wrap;margin-top:22px}
.sb5-b{display:inline-flex;align-items:center;gap:8px;height:46px;padding:0 20px;border-radius:14px;font:800 14px 'Manrope',sans-serif;color:#fff;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.3);transition:transform .15s,background .2s}
.sb5-b:hover{transform:translateY(-3px);background:rgba(255,255,255,.22)}
.sb5-b.main{background:#fff;color:#0B2A63;border-color:#fff}
.sb5-b svg{font-size:19px}
.sb5-r{position:relative}
.sb5-r svg{display:block;width:100%;height:auto;max-height:290px}
.sb5-cl{animation:sb5-cl 38s linear infinite}
.sb5-tw{animation:sb5-tw 3s ease-in-out infinite}
.sb5-gl{animation:sb5-gl 2.2s ease-in-out infinite}
.sb5-tag{position:absolute;right:6%;top:4%;background:#fff;color:#0B2A63;font:800 12.5px 'Manrope',sans-serif;padding:6px 13px;border-radius:99px;box-shadow:0 14px 22px -12px rgba(0,0,0,.6)}
.sb5-sk{height:16px;border-radius:8px;background:linear-gradient(90deg,rgba(255,255,255,.14) 25%,rgba(255,255,255,.28) 50%,rgba(255,255,255,.14) 75%);background-size:200% 100%;animation:sb5-sh 1.2s infinite;margin-top:12px}
@media (prefers-reduced-motion:reduce){.sb5,.sb5-cl,.sb5-tw,.sb5-gl{animation:none}}
`;

const SKY = {
  morning: "linear-gradient(135deg,#1D4ED8 0%,#3B82F6 58%,#F59E0B 135%)",
  day: "linear-gradient(135deg,#0F4C9C 0%,#2563EB 60%,#38BDF8 135%)",
  evening: "linear-gradient(135deg,#312E81 0%,#6D28D9 55%,#F97316 138%)",
  night: "linear-gradient(135deg,#050B1F 0%,#0F2A5C 60%,#1D4ED8 145%)",
};

export default function StudentBanner({ name, hostelName, roomNumber, loading }) {
  const h = new Date().getHours();
  const part = h >= 5 && h < 12 ? "morning" : h >= 12 && h < 17 ? "day" : h >= 17 && h < 19 ? "evening" : "night";
  const night = part === "night";
  const greet = h < 5 ? "Good night" : h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : h < 21 ? "Good evening" : "Good night";
  const first = String(name || "").split(" ")[0] || "there";
  const rn = String(roomNumber || "");
  const fl = rn ? Math.min(4, Math.max(1, parseInt(rn.charAt(0), 10) || 1)) : 0;
  const col = rn ? ((parseInt(rn.slice(-1), 10) || 1) - 1) % 5 : -1;
  const rows = [0, 1, 2, 3], cols = [0, 1, 2, 3, 4];

  return (
    <section className="sb5" style={{ "--sky": SKY[part] }}>
      <style>{CSS}</style>
      <div>
        <span className="sb5-crumb">Student <b>/</b> {hostelName || "HostelCloud"}</span>
        {loading ? (<><div className="sb5-sk" style={{ width: "70%", height: 36 }} /><div className="sb5-sk" style={{ width: "55%" }} /></>) : (
          <>
            <h1>{greet}, {first}</h1>
            <p className="sb5-p">{rn ? "Room " + rn + " is yours. Rent, mess, complaints and leave are all one tap away." : "You have not picked a room yet. Walk the hostel map floor by floor and ask for one."}</p>
          </>
        )}
        <div className="sb5-ac">
          {rn ? <Link to="/student/my-room" className="sb5-b main"><MdMeetingRoom /> My room</Link> : <Link to="/student/rooms" className="sb5-b main"><MdSearch /> Browse rooms</Link>}
          <Link to="/student/rent-payment" className="sb5-b"><MdPayment /> Pay rent</Link>
          <Link to="/student/mess" className="sb5-b"><MdRestaurant /> Today's mess</Link>
        </div>
      </div>

      <div className="sb5-r" aria-hidden="true">
        {rn && <span className="sb5-tag">Your room {rn}</span>}
        <svg viewBox="0 0 360 250">
          {night ? (
            <g>
              {[[30, 30], [90, 18], [150, 44], [230, 20], [320, 36], [60, 70], [270, 66]].map((s, i) => <circle key={i} className="sb5-tw" cx={s[0]} cy={s[1]} r="1.8" fill="#fff" style={{ animationDelay: i * 0.4 + "s" }} />)}
              <circle cx="300" cy="46" r="17" fill="#E5E7EB" /><circle cx="308" cy="41" r="15" fill="#0F2A5C" opacity=".9" />
            </g>
          ) : (
            <g><circle cx="300" cy="46" r="26" fill="#FDE68A" opacity=".35" /><circle cx="300" cy="46" r="16" fill="#FDE68A" /></g>
          )}
          <g className="sb5-cl" opacity={night ? 0.22 : 0.85}>
            <rect x="0" y="62" width="70" height="16" rx="8" fill="#fff" /><rect x="14" y="52" width="38" height="16" rx="8" fill="#fff" />
            <rect x="-170" y="108" width="56" height="13" rx="7" fill="#fff" />
          </g>
          <rect x="52" y="40" width="256" height="184" rx="10" fill="#0B1B3A" stroke="rgba(255,255,255,.22)" strokeWidth="1.5" />
          <rect x="44" y="34" width="272" height="10" rx="5" fill="#13306B" />
          {rows.map((r) => cols.map((c) => {
            if (r === 3 && c === 2) return null;
            const me = fl > 0 && r === 4 - fl && c === col;
            const lit = (r * 5 + c * 3 + 1) % 3 !== 0;
            const x = 84 + c * 40, y = 52 + r * 42;
            return (
              <g key={r + "-" + c}>
                {me && <rect className="sb5-gl" x={x - 5} y={y - 5} width="38" height="36" rx="8" fill="none" stroke="#7DD3FC" strokeWidth="2.5" />}
                <rect x={x} y={y} width="28" height="26" rx="5" fill={me ? "#7DD3FC" : lit ? "#FDE68A" : "#1E3A6B"} opacity={me ? 1 : lit ? 0.9 : 1} />
              </g>
            );
          }))}
          <path d="M162 224 V198 a18 18 0 0 1 36 0 V224 Z" fill="#7DD3FC" opacity=".9" />
          <rect x="20" y="224" width="320" height="8" rx="4" fill="rgba(255,255,255,.2)" />
        </svg>
      </div>
    </section>
  );
}
