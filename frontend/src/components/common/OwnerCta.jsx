import { useState } from "react";
import { Link } from "react-router-dom";
import { BrandMark } from "../auth/AuthShell";
import { MdArrowForward, MdApartment, MdExpandMore } from "react-icons/md";

const CSS = `
.oc{position:fixed;right:22px;bottom:22px;z-index:60;font-family:'Manrope','Segoe UI',system-ui,sans-serif}
.oc-card{width:min(350px,calc(100vw - 32px));background:#fff;border:1px solid #DDE5DA;border-radius:24px;box-shadow:0 30px 60px -24px rgba(15,31,28,.55);color:#14201C;overflow:hidden;animation:oc-in .5s cubic-bezier(.2,1.2,.4,1) both}
@keyframes oc-in{from{opacity:0;transform:translateY(26px) scale(.96)}to{opacity:1;transform:none}}
@keyframes oc-ring{0%{opacity:.8;transform:scale(1)}100%{opacity:0;transform:scale(1.16)}}
.oc-top{display:flex;align-items:center;justify-content:space-between;padding:10px 14px;background:linear-gradient(135deg,#0F3D2E,#17604A);color:#7DF9C1;font-size:11px;font-weight:800;letter-spacing:.16em;text-transform:uppercase}
.oc-min{background:rgba(255,255,255,.12);border:0;color:#fff;width:26px;height:26px;border-radius:50%;font-size:20px;cursor:pointer;display:flex;align-items:center;justify-content:center}
.oc-min:hover{background:rgba(255,255,255,.22)}
.oc-b{padding:16px 16px 14px}
.oc-r{display:flex;gap:12px;align-items:center}
.oc-t{font:800 18px 'Sora','Manrope',sans-serif;letter-spacing:-.02em;line-height:1.2}
.oc-p{font-size:13.5px;color:#5B6E65;margin-top:8px;line-height:1.5}
.oc-main{display:flex;align-items:center;justify-content:center;gap:8px;height:46px;margin-top:13px;border-radius:14px;background:#0F3D2E;color:#fff;font-weight:800;font-size:14.5px;text-decoration:none;transition:transform .15s,background .2s}
.oc-main:hover{background:#145440;transform:translateY(-2px)}
.oc-l{display:flex;justify-content:space-between;gap:8px;margin-top:11px;font-size:13px;font-weight:700}
.oc-l a{color:#0B7A55;text-decoration:none}
.oc-l a:hover{text-decoration:underline}
.oc-pill{position:relative;display:flex;align-items:center;gap:10px;height:54px;padding:0 20px 0 14px;border-radius:99px;border:0;background:#0F3D2E;color:#fff;font:800 15px 'Manrope',sans-serif;cursor:pointer;box-shadow:0 22px 40px -16px rgba(15,61,46,.8);animation:oc-in .4s both}
.oc-pill::after{content:"";position:absolute;inset:-4px;border-radius:99px;border:2px solid rgba(31,203,141,.55);animation:oc-ring 2.4s ease-out infinite}
.oc-pill svg{font-size:22px;color:#7DF9C1}
@media (prefers-reduced-motion:reduce){.oc-card,.oc-pill,.oc-pill::after{animation:none}}
`;

export default function OwnerCta() {
  const [min, setMin] = useState(false);
  return (
    <div className="oc" role="complementary" aria-label="For hostel owners">
      <style>{CSS}</style>
      {min ? (
        <button className="oc-pill" onClick={() => setMin(false)} aria-label="Open hostel owner options"><MdApartment /> List your hostel</button>
      ) : (
        <div className="oc-card">
          <div className="oc-top"><span>For hostel owners</span><button className="oc-min" onClick={() => setMin(true)} aria-label="Minimise"><MdExpandMore /></button></div>
          <div className="oc-b">
            <div className="oc-r"><BrandMark size={42} /><p className="oc-t">Own a hostel? List it on HostelCloud</p></div>
            <p className="oc-p">Reach students, appoint wardens and manage rooms, rent and complaints from one dashboard.</p>
            <Link to="/owners" className="oc-main">Explore for owners <MdArrowForward /></Link>
            <div className="oc-l"><Link to="/list-your-hostel">List your hostel</Link><Link to="/login">Owner login</Link><Link to="/application-status">Track</Link></div>
          </div>
        </div>
      )}
    </div>
  );
}
