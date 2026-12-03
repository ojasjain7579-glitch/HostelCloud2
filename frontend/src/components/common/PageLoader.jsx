import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";

const SHOW_MS = 240;
const FADE_MS = 160;

const CSS = `
.pl-wrap{position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;background:radial-gradient(520px 300px at 50% 42%,rgba(31,203,141,.2),transparent 65%),#F4F7F2;transition:opacity .16s ease}
.pl-wrap.out{opacity:0;pointer-events:none}
.pl-top{position:absolute;top:0;left:0;height:3px;width:0;background:linear-gradient(90deg,#0F3D2E,#1FCB8D);animation:pl-top .24s ease-out both}
.pl-c{display:flex;flex-direction:column;align-items:center;gap:12px}
.pl-tile{width:60px;height:60px;border-radius:19px;background:#0F3D2E;display:flex;align-items:center;justify-content:center;box-shadow:0 18px 28px -14px rgba(15,61,46,.7);animation:pl-pop .22s cubic-bezier(.2,1.4,.4,1) both}
.pl-name{font:800 22px 'Sora','Manrope',system-ui,sans-serif;letter-spacing:-.03em;color:#14201C}
.pl-name span{color:#0B7A55}
@keyframes pl-top{to{width:100%}}
@keyframes pl-pop{from{opacity:0;transform:scale(.7)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.pl-top,.pl-tile{animation:none}.pl-top{width:100%}}
`;

export default function PageLoader() {
  const loc = useLocation();
  const [phase, setPhase] = useState("in");

  useEffect(() => {
    setPhase("in");
    const t1 = setTimeout(() => setPhase("out"), SHOW_MS);
    const t2 = setTimeout(() => setPhase("off"), SHOW_MS + FADE_MS);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [loc.pathname]);

  if (phase === "off") return null;

  return (
    <div className={"pl-wrap" + (phase === "out" ? " out" : "")} role="status" aria-label="Loading HostelCloud">
      <style>{CSS}</style>
      <i className="pl-top" />
      <div className="pl-c">
        <div className="pl-tile">
          <svg width="34" height="34" viewBox="8 8 28 28" fill="none" aria-hidden="true">
            <path d="M11 21.5 22 12l11 9.5V32a1 1 0 0 1-1 1H12a1 1 0 0 1-1-1V21.5Z" fill="#7DF9C1" />
            <circle cx="22" cy="23" r="3.2" fill="#0F3D2E" />
            <rect x="21" y="25" width="2" height="5" rx="1" fill="#0F3D2E" />
          </svg>
        </div>
        <p className="pl-name">Hostel<span>Cloud</span></p>
      </div>
    </div>
  );
}
