import { useState, useEffect, useLayoutEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { MdChevronLeft, MdChevronRight, MdSearch } from "react-icons/md";
import Sidebar from "../common/Sidebar";
import Navbar from "../common/Navbar";

export const C = { mint: "#1FCB8D", sun: "#F5B400", coral: "#FF6B3D", sky: "#3B9BFF", violet: "#8B6CFF", pink: "#F0529C" };
const TX = { "#1FCB8D": "#0B7A55", "#F5B400": "#8A6100", "#FF6B3D": "#C2410C", "#3B9BFF": "#1565C0", "#8B6CFF": "#5B3FD1", "#F0529C": "#B3266E" };
export const tx = (c) => TX[c] || c;
const rs = "\u20B9";
export const inr = (n) => rs + Number(n || 0).toLocaleString("en-IN");
export const short = (n) => {
  const v = Number(n || 0);
  if (v >= 10000000) return rs + (v / 10000000).toFixed(1) + "Cr";
  if (v >= 100000) return rs + (v / 100000).toFixed(1) + "L";
  if (v >= 1000) return rs + (v / 1000).toFixed(1) + "K";
  return rs + Math.round(v);
};
export const fmtD = (d) => (d ? new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "-");
export const nice = (s) => String(s).replace(/[-_]/g, " ").replace(/^./, (c) => c.toUpperCase());
export const done = (s) => /resolv|closed|done|complete/i.test(String(s));
export const scol = (s) => (done(s) ? C.mint : /progress|process|assign/i.test(s) ? C.sky : /reject|dismiss/i.test(s) ? "#8A9A92" : C.sun);
export const ago = (d) => {
  const s = Math.floor((Date.now() - new Date(d).getTime()) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return Math.floor(s / 60) + "m ago";
  if (s < 86400) return Math.floor(s / 3600) + "h ago";
  if (s < 86400 * 30) return Math.floor(s / 86400) + "d ago";
  return new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
};
const niceCeil = (v) => {
  const p = Math.pow(10, Math.floor(Math.log10(v)));
  const n = v / p;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p;
};

export function useCount(to, ms) {
  const [v, setV] = useState(0);
  useEffect(() => {
    let raf;
    const end = Number(to) || 0;
    const t0 = performance.now();
    const tick = (t) => {
      const p = Math.min(1, (t - t0) / (ms || 900));
      setV(end * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to, ms]);
  return v;
}
export function useIn(delay) {
  const [m, setM] = useState(false);
  useEffect(() => { const t = setTimeout(() => setM(true), delay || 80); return () => clearTimeout(t); }, [delay]);
  return m;
}
export function useBox() {
  const ref = useRef(null);
  const [w, setW] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    setW(Math.floor(el.getBoundingClientRect().width));
    if (typeof ResizeObserver === "undefined") return undefined;
    const ro = new ResizeObserver((e) => { if (e[0]) setW(Math.floor(e[0].contentRect.width)); });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, w];
}

const FONT = "@import url('https://fonts.googleapis.com/css2?family=Sora:wght@600;700;800&family=Caveat:wght@600;700&family=Manrope:wght@400;500;600;700;800&display=swap');";
const CSS = `
.hz{--card:#FFFFFF;--line:#E3E8DF;--ink:#14201C;--mute:#5B6E65;--track:#E8EDE5;--grid:rgba(20,32,28,.09);--dot:#FFFFFF;--link:#0B7A55;--soft:#F1F5EE;--sh:0 1px 2px rgba(20,32,28,.05),0 14px 30px -20px rgba(20,32,28,.22);font-family:'Manrope','Segoe UI',system-ui,sans-serif;font-size:15px;color:var(--ink);line-height:1.5}
.hz-dark{--card:#0F1D19;--line:rgba(255,255,255,.1);--ink:#F2FBF7;--mute:#A9C1B6;--track:rgba(255,255,255,.1);--grid:rgba(255,255,255,.1);--dot:#0F1D19;--link:#7DF9C1;--soft:rgba(255,255,255,.07);color:var(--ink)}
.hz *{box-sizing:border-box}
.hz a{text-decoration:none}
.hz-title,.hz-h,.hz-kv,.hz-hname,.hz-facts b{font-family:'Sora','Manrope',sans-serif}
.hz-app{position:fixed;inset:0;display:flex;background:radial-gradient(900px 420px at 85% -10%,rgba(31,203,141,.16),transparent 60%),radial-gradient(700px 360px at 0% 100%,rgba(59,155,255,.09),transparent 60%),#F4F6F1}
.hz-side{flex:none}
@media (min-width:1024px){.hz-side{width:18rem}}
.hz-col{flex:1;min-width:0;display:flex;flex-direction:column}
.hz-scroll{flex:1;min-height:0;overflow-y:auto;overflow-x:hidden}
.hz-in{width:100%;max-width:1280px;margin:0 auto;padding:24px 24px 64px;display:grid;grid-template-columns:minmax(0,1fr);gap:18px;animation:hz-in .4s both}
.hz-in>*{min-width:0}
@keyframes hz-in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
@keyframes hz-up{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
@keyframes hz-pulse{0%{box-shadow:0 0 0 0 rgba(31,203,141,.6)}100%{box-shadow:0 0 0 10px rgba(31,203,141,0)}}
@keyframes hz-sh{to{background-position:-200% 0}}
@keyframes hz-bed{from{opacity:0;transform:scale(.3)}to{opacity:1;transform:none}}
@keyframes hz-pop{from{transform:scale(.5) rotate(-10deg);opacity:0}to{transform:none;opacity:1}}

.hz-head{display:flex;justify-content:space-between;align-items:flex-end;gap:14px;flex-wrap:wrap}
.hz-kick{font-size:12px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#0B7A55}
.hz-title{font-size:clamp(26px,3.2vw,36px);font-weight:800;letter-spacing:-.025em;line-height:1.1;margin-top:3px;color:#14201C}
.hz-psub{color:#5B6E65;margin-top:5px;font-size:15px}
.hz-acts{display:flex;gap:8px;flex-wrap:wrap}
.hz-btn{display:inline-flex;align-items:center;gap:7px;font:700 14px 'Manrope',sans-serif;padding:10px 17px;border-radius:99px;border:1px solid var(--line);background:#fff;color:#14201C;cursor:pointer;transition:transform .15s,box-shadow .2s,background .2s}
.hz-btn:hover{transform:translateY(-2px);box-shadow:0 10px 20px -12px rgba(20,32,28,.35)}
.hz-btn.main{background:#0F1F1C;color:#fff;border-color:#0F1F1C}
.hz-btn:disabled{opacity:.5;cursor:not-allowed;transform:none;box-shadow:none}

.hz-card{background:var(--card);border:1px solid var(--line);border-radius:22px;padding:20px;box-shadow:var(--sh);color:var(--ink);animation:hz-up .5s both;animation-delay:calc(var(--i,0) * 60ms);transition:transform .2s,box-shadow .2s,border-color .2s}
.hz-card:hover{transform:translateY(-2px);box-shadow:0 22px 40px -26px rgba(20,32,28,.4)}
.hz-card.hz-dark{background:linear-gradient(160deg,#10231d,#0a1512);border-color:rgba(125,249,193,.2);box-shadow:0 26px 46px -28px rgba(0,0,0,.6)}
.hz-ct{display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap;margin-bottom:12px}
.hz-h{font-size:18px;font-weight:800;letter-spacing:-.01em;color:var(--ink)}
.hz-sub{font-size:13.5px;color:var(--mute);margin-top:2px}
.hz-empty{color:var(--mute);font-size:14.5px;padding:18px 0;text-align:center}
.hz-err{background:#FFEDEA;border:1px solid #F7C4BA;color:#B5381C;padding:14px 16px;border-radius:14px;font-weight:500}
.hz-sk{height:120px;border-radius:22px;background:linear-gradient(90deg,#ebeee6 25%,#f6f8f2 50%,#ebeee6 75%);background-size:200% 100%;animation:hz-sh 1.2s infinite}

.hz-kpis{display:grid;gap:14px}
.hz-k5{grid-template-columns:repeat(5,minmax(0,1fr))}
.hz-k4{grid-template-columns:repeat(4,minmax(0,1fr))}
@media (max-width:1300px){.hz-k5{grid-template-columns:repeat(3,minmax(0,1fr))}.hz-k4{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:900px){.hz-k5{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:560px){.hz-k5,.hz-k4{grid-template-columns:minmax(0,1fr)}}
.hz-kpi{padding:17px}
.hz-kl{display:flex;align-items:center;gap:9px;font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--mute)}
.hz-kl em{width:32px;height:32px;border-radius:11px;display:inline-flex;align-items:center;justify-content:center;font-size:18px;font-style:normal}
.hz-kv{font-size:32px;font-weight:800;letter-spacing:-.03em;line-height:1.1;margin-top:11px;color:var(--ink)}
.hz-ks{font-size:13.5px;color:var(--mute);margin-top:3px}
.hz-spark{width:100%;height:34px;margin-top:8px;display:block}
.hz-spark0{height:34px;margin-top:8px;border-bottom:1px dashed var(--line)}
.hz-bar{height:7px;border-radius:99px;background:var(--track);margin-top:12px;overflow:hidden}
.hz-bar i{display:block;height:100%;border-radius:99px;transition:width 1.1s cubic-bezier(.2,.8,.2,1)}

.hz-r83,.hz-r75,.hz-r3,.hz-r2{display:grid;gap:18px}
.hz-r83{grid-template-columns:minmax(0,2fr) minmax(0,1fr)}
.hz-r75{grid-template-columns:minmax(0,1.5fr) minmax(0,1fr)}
.hz-r3{grid-template-columns:repeat(3,minmax(0,1fr))}
.hz-r2{grid-template-columns:repeat(2,minmax(0,1fr))}
.hz-r83>*,.hz-r75>*,.hz-r3>*,.hz-r2>*{min-width:0}
@media (max-width:1350px){.hz-r3{grid-template-columns:repeat(2,minmax(0,1fr))}.hz-r3>*:last-child:nth-child(odd){grid-column:span 2}}
@media (max-width:1100px){.hz-r83,.hz-r75{grid-template-columns:minmax(0,1fr)}}
@media (max-width:1000px){.hz-r2{grid-template-columns:minmax(0,1fr)}}
@media (max-width:900px){.hz-r3{grid-template-columns:minmax(0,1fr)}.hz-r3>*:last-child:nth-child(odd){grid-column:auto}}

.hz-seg{display:inline-flex;background:var(--soft);border:1px solid var(--line);border-radius:99px;padding:3px;gap:2px;flex-wrap:wrap}
.hz-seg button{display:inline-flex;align-items:center;gap:6px;border:0;background:transparent;color:var(--mute);font:700 13.5px 'Manrope',sans-serif;padding:7px 14px;border-radius:99px;cursor:pointer;transition:all .2s}
.hz-seg button.on{background:#0F1F1C;color:#fff}
.hz-dark .hz-seg button.on{background:#7DF9C1;color:#06130F}
.hz-ctl{display:flex;gap:8px;flex-wrap:wrap}
.hz-search{position:relative;flex:1;min-width:220px}
.hz-search svg{position:absolute;left:14px;top:13px;font-size:20px;color:#6f8379}
.hz-field{width:100%;background:#fff;border:1.5px solid var(--line);border-radius:14px;padding:11px 14px 11px 44px;color:#14201C;font:500 15px 'Manrope',sans-serif;outline:none;transition:border-color .2s,box-shadow .2s}
.hz-field::placeholder{color:#8DA097}
.hz-field:focus{border-color:#1FCB8D;box-shadow:0 0 0 4px rgba(31,203,141,.18)}
.hz-pager{display:flex;justify-content:center;align-items:center;gap:14px;margin-top:16px}
.hz-badge{display:inline-block;font-size:12.5px;font-weight:700;padding:3px 11px;border-radius:99px;white-space:nowrap}
.hz-tw{overflow-x:auto}
.hz-tbl{width:100%;border-collapse:collapse;min-width:640px}
.hz-tbl th{padding:10px 12px;text-align:left;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--mute);font-weight:700;white-space:nowrap;border-bottom:1px solid var(--line)}
.hz-tbl td{padding:13px 12px;font-size:14.5px;border-bottom:1px solid var(--line)}
.hz-tbl tr:hover td{background:var(--soft)}
.hz-tbl small{color:var(--mute);font-weight:500}

@keyframes hz-bob{0%,100%{transform:translateY(0) rotate(10deg)}50%{transform:translateY(-6px) rotate(-6deg)}}
@keyframes hz-line{from{width:0}to{width:64px}}
@keyframes hz-wig{0%,100%{transform:rotate(0)}30%{transform:rotate(-14deg) scale(1.12)}65%{transform:rotate(10deg)}}
.hz-kpi{position:relative;overflow:hidden}
.hz-stk2{position:absolute;right:12px;top:10px;font-size:28px;animation:hz-bob 3.8s ease-in-out infinite;filter:drop-shadow(0 6px 6px rgba(20,32,28,.18));pointer-events:none}
.hz-kpi:hover .hz-kl em{animation:hz-wig .6s ease}
.hz-stk{display:inline-block;margin-left:12px;font-size:.8em;animation:hz-bob 3.4s ease-in-out infinite;vertical-align:middle}
.hz-title::after{content:"";display:block;width:64px;height:6px;border-radius:9px;background:linear-gradient(90deg,#1FCB8D,#F5B400,#FF6B3D);margin-top:9px;animation:hz-line .9s .2s both}
.hz-card:hover{transform:translateY(-3px) rotate(-.3deg)}
.hz-ch{position:relative;width:100%}
.hz-tip{position:absolute;pointer-events:none;transform:translateX(-50%);background:#0B1613;color:#fff;border:1px solid rgba(125,249,193,.45);border-radius:12px;padding:8px 12px;font-size:13px;white-space:nowrap;box-shadow:0 14px 28px rgba(0,0,0,.35);z-index:3}
.hz-tip small{display:block;color:#A9C1B6;font-size:12px}
.hz-tip b{font-size:16px}
.hz-delta{display:inline-block;font-size:12px;font-weight:800;padding:2px 8px;border-radius:99px;margin-left:8px}
.hz-leg{display:grid;gap:4px;flex:1;min-width:150px}
.hz-leg div{display:flex;justify-content:space-between;gap:8px;font-size:14.5px;padding:6px 10px;border-radius:10px;cursor:pointer;transition:background .2s}
.hz-leg div:hover,.hz-leg div.on{background:var(--soft)}
.hz-leg span{display:inline-flex;align-items:center;gap:8px}
.hz-leg i{width:10px;height:10px;border-radius:3px;display:inline-block}
.hz-row{margin-top:13px}
.hz-row .t{display:flex;justify-content:space-between;font-size:14.5px;font-weight:600;gap:10px}
.hz-row .bar{height:9px;border-radius:99px;background:var(--track);margin-top:6px;overflow:hidden}
.hz-row .bar i{display:block;height:100%;border-radius:99px;transition:width 1.1s cubic-bezier(.2,.8,.2,1)}

.hz-hero{position:relative;overflow:hidden;border-radius:26px;padding:22px 24px;color:#fff;border:1px solid rgba(125,249,193,.25);background-color:#0c1d19;background-size:cover;background-position:center;box-shadow:0 30px 56px -34px rgba(0,0,0,.7);animation:hz-up .5s both}
.hz-hero::before{content:"";position:absolute;inset:0;background:radial-gradient(420px 220px at 95% -20%,rgba(125,249,193,.32),transparent 70%)}
.hz-hrow,.hz-facts{position:relative;z-index:1}
.hz-hrow{display:flex;gap:16px;align-items:center;flex-wrap:wrap}
.hz-logo{width:66px;height:66px;border-radius:21px;background:linear-gradient(135deg,#7DF9C1,#1FCB8D);color:#06130F;display:flex;align-items:center;justify-content:center;font:800 30px 'Sora',sans-serif;box-shadow:0 0 0 6px rgba(125,249,193,.18);animation:hz-pop .7s cubic-bezier(.2,1.5,.4,1) both;flex:none}
.hz-hi{font-size:14px;color:rgba(255,255,255,.8);font-weight:600}
.hz-hname{font-size:clamp(24px,3.4vw,36px);font-weight:800;letter-spacing:-.03em;line-height:1.1}
.hz-tags{display:flex;gap:7px;flex-wrap:wrap;margin-top:10px}
.hz-tag{display:inline-flex;align-items:center;gap:6px;font-size:12.5px;font-weight:700;padding:5px 12px;border-radius:99px;background:var(--soft);border:1px solid var(--line);color:var(--ink)}
.hz-hero .hz-tag{background:rgba(255,255,255,.12);border-color:rgba(255,255,255,.18);color:#fff}
.hz-hero .hz-tag.ok{background:rgba(125,249,193,.18);border-color:rgba(125,249,193,.45);color:#7DF9C1}
.hz-hero .hz-btn{background:rgba(255,255,255,.12);color:#fff;border-color:rgba(255,255,255,.2)}
.hz-hero .hz-btn.main{background:#7DF9C1;color:#06130F;border-color:#7DF9C1}
.hz-live{display:inline-block;width:8px;height:8px;border-radius:99px;background:#1FCB8D;animation:hz-pulse 1.6s infinite}
.hz-facts{display:flex;gap:30px;flex-wrap:wrap;margin-top:16px;padding-top:14px;border-top:1px solid rgba(255,255,255,.16)}
.hz-facts b{display:block;font-size:24px;font-weight:800;letter-spacing:-.02em}
.hz-facts span{font-size:12.5px;font-weight:600;color:rgba(255,255,255,.75)}
.hz-chips{display:flex;gap:8px;overflow-x:auto;padding-bottom:3px}
.hz-chip{flex:none;display:inline-flex;align-items:center;gap:9px;padding:9px 16px;border-radius:99px;border:1px solid var(--line);background:#fff;font-size:14px;font-weight:600;color:#14201C;transition:transform .15s,box-shadow .2s;box-shadow:var(--sh)}
.hz-chip:hover{transform:translateY(-2px)}
.hz-chip i{width:8px;height:8px;border-radius:99px;display:inline-block;flex:none}
.hz-more{display:inline-flex;gap:6px;align-items:center;font-size:14px;font-weight:700;color:var(--link);margin-top:12px}
.hz-bf{display:flex;align-items:center;justify-content:center;gap:10px;margin-top:18px;padding-top:18px;border-top:1px dashed var(--line);color:var(--mute);font-size:13px;font-weight:600;text-align:center;flex-wrap:wrap}
.hz-bf b{font:800 15px 'Sora',sans-serif;color:var(--ink);letter-spacing:-.02em}
.hz-bf i{font-style:normal;color:var(--link)}

.hz-bedinfo{font-size:13.5px;color:var(--mute);min-height:20px;margin-bottom:8px}
.hz-bedinfo b{color:var(--ink)}
.hz-floor{display:grid;grid-template-columns:30px minmax(0,1fr) 44px;gap:8px;align-items:center;padding:7px 8px;border-radius:14px;cursor:pointer;border:1px solid transparent;transition:background .2s,border-color .2s}
.hz-floor:hover,.hz-floor.on{background:var(--soft);border-color:var(--line)}
.hz-fl{font-size:12.5px;font-weight:700;color:var(--mute)}
.hz-fp{font-size:13.5px;text-align:right}
.hz-beds{display:flex;flex-wrap:wrap;gap:4px;align-items:center}
.hz-beds i{width:14px;height:14px;border-radius:4px;background:var(--track);border:1px solid var(--line);animation:hz-bed .4s both}
.hz-beds i.f{background:linear-gradient(135deg,#4EE3A8,#1FCB8D);border-color:transparent;box-shadow:0 0 8px rgba(31,203,141,.4)}
.hz-beds em{font-size:12px;color:var(--mute);font-style:normal;margin-left:4px}
.hz-key{display:flex;gap:16px;margin-top:10px;font-size:12.5px;color:var(--mute)}
.hz-key span{display:inline-flex;align-items:center;gap:6px}
.hz-key i{width:11px;height:11px;border-radius:3px;display:inline-block}
.hz-mbar{display:flex;height:14px;border-radius:99px;overflow:hidden;background:var(--track);gap:3px}
.hz-mbar i{display:block;height:100%;transition:width 1.1s cubic-bezier(.2,.8,.2,1),opacity .2s;cursor:pointer}
.hz-ml{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:12px}
.hz-ml div{display:flex;gap:7px;align-items:flex-start;cursor:pointer;transition:opacity .2s}
.hz-ml span{width:9px;height:9px;border-radius:3px;margin-top:6px;flex:none}
.hz-ml small{display:block;font-size:12.5px;color:var(--mute)}
.hz-ml b{font-size:15px}
.hz-feed{position:relative}
.hz-feed::before{content:"";position:absolute;left:15px;top:6px;bottom:6px;width:1px;background:linear-gradient(180deg,rgba(31,203,141,.5),transparent)}
.hz-it{display:flex;gap:12px;align-items:flex-start;padding:7px 0;position:relative;animation:hz-up .5s both;animation-delay:calc(var(--i,0) * 55ms)}
.hz-ic{width:30px;height:30px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:16px;flex:none;position:relative;z-index:1}
.hz-it b{display:block;font-size:14.5px;font-weight:600}
.hz-it small{font-size:13px;color:var(--mute)}
.hz-tm{margin-left:auto;font-size:12.5px;font-weight:600;color:var(--mute);flex:none;padding-top:3px}
@media (prefers-reduced-motion:reduce){.hz-in,.hz-card,.hz-hero,.hz-logo,.hz-beds i,.hz-it,.hz-live,.hz-sk{animation:none!important}.hz-card:hover{transform:none}}
`;

export function BrandFoot() {
  const role = typeof document !== "undefined" ? document.documentElement.getAttribute("data-role") : "";
  const label = { admin: "Super Admin", warden: "Warden", student: "Student", hosteladmin: "Hostel Admin" }[role] || "";
  return (
    <div className="hz-bf">
      <svg width="28" height="28" viewBox="0 0 44 44" fill="none" aria-hidden="true">
        <rect width="44" height="44" rx="13" style={{ fill: "var(--dk,#0F3D2E)" }} />
        <path d="M11 21.5 22 12l11 9.5V32a1 1 0 0 1-1 1H12a1 1 0 0 1-1-1V21.5Z" style={{ fill: "var(--acl,#7DF9C1)" }} />
        <circle cx="22" cy="23" r="3.2" style={{ fill: "var(--dk,#0F3D2E)" }} />
        <rect x="21" y="25" width="2" height="5" rx="1" style={{ fill: "var(--dk,#0F3D2E)" }} />
      </svg>
      <span><b>Hostel<i>Cloud</i></b> | Verified hostel platform{label ? " | " + label + " workspace" : ""}</span>
    </div>
  );
}

export function HzShell({ title, children }) {
  const [open, setOpen] = useState(false);
  const loc = useLocation();
  useLayoutEffect(() => {
    try { const u = JSON.parse(localStorage.getItem("user") || "null"); if (u && u.role) document.documentElement.setAttribute("data-role", u.role); } catch (e) {}
  }, [loc.pathname]);
  return (
    <div className="hz hz-app">
      <style>{FONT}</style><style>{CSS}</style>
      <div className="hz-side"><Sidebar open={open} setOpen={setOpen} /></div>
      <div className="hz-col">
        <Navbar title={title} onMenuClick={() => setOpen(true)} />
        <div className="hz-scroll"><div className="hz-in" key={loc.pathname}>{children}</div></div>
      </div>
    </div>
  );
}

export function Head({ kicker, title, sub, children, em }) {
  return (
    <div className="hz-head">
      <div><p className="hz-kick">{kicker}</p><h1 className="hz-title">{title}</h1>{sub && <p className="hz-psub">{sub}</p>}</div>
      {children && <div className="hz-acts">{children}</div>}
    </div>
  );
}

export function Card({ title, sub, right, children, i = 0, style, dark = false }) {
  return (
    <div className={"hz-card" + (dark ? " hz-dark" : "")} style={Object.assign({ "--i": i }, style)}>
      {(title || right) && (
        <div className="hz-ct"><div>{title && <p className="hz-h">{title}</p>}{sub && <p className="hz-sub">{sub}</p>}</div>{right}</div>
      )}
      {children}
    </div>
  );
}

const STK = { Students: "\u{1F393}", Occupancy: "\u{1F6CF}\uFE0F", Collected: "\u{1F4B0}", Dues: "\u23F3", "Open complaints": "\u{1F4EE}", "Collection rate": "\u{1F3AF}", Pending: "\u231B", Overdue: "\u{1F6A8}", Total: "\u{1F4EC}", Resolved: "\u2705", Open: "\u{1F195}", "Resolution rate": "\u{1F3AF}", "With a room": "\u{1F511}", "Waiting for room": "\u{1FA91}", "Joined this month": "\u{1F389}" };
export function Num({ v, f }) { const x = useCount(v); return <>{f ? f(x) : Math.round(x).toLocaleString("en-IN")}</>; }

export function Kpi({ icon, label, value, f, sub, color, i = 0, extra, stk }) {
  return (
    <div className="hz-card hz-kpi" style={{ "--i": i }}>
      <div className="hz-kl"><em style={{ background: color + "26", color: tx(color) }}>{icon}</em>{label}</div>
      <div className="hz-kv"><Num v={value} f={f} /></div>
      <div className="hz-ks">{sub}</div>
      {extra}
    </div>
  );
}

export function Meter({ pct, color }) {
  const on = useIn(250);
  return <div className="hz-bar"><i style={{ width: on ? Math.max(0, Math.min(100, pct)) + "%" : "0%", background: color }} /></div>;
}

export function Spark({ data, color }) {
  const on = useIn(250);
  const id = useRef("s" + Math.random().toString(36).slice(2)).current;
  const vals = (data || []).map((d) => d.total || 0);
  const max = Math.max.apply(null, vals.concat([0]));
  if (vals.length < 2 || max === 0) return <div className="hz-spark0" />;
  const w = 120, h = 34;
  const pts = vals.map((v, i) => [(i * (w - 4)) / (vals.length - 1) + 2, h - 4 - (v / max) * (h - 8)]);
  const line = "M" + pts.map((p) => p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" L");
  const area = line + " L" + (w - 2) + " " + h + " L2 " + h + " Z";
  return (
    <svg className="hz-spark" viewBox={"0 0 " + w + " " + h} preserveAspectRatio="none">
      <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={color} stopOpacity=".4" /><stop offset="100%" stopColor={color} stopOpacity="0" /></linearGradient></defs>
      <path d={area} fill={"url(#" + id + ")"} style={{ opacity: on ? 1 : 0, transition: "opacity 1s ease .3s" }} />
      <path d={line} fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" pathLength="1" strokeDasharray="1" strokeDashoffset={on ? 0 : 1} style={{ transition: "stroke-dashoffset 1.3s cubic-bezier(.2,.8,.2,1)" }} />
    </svg>
  );
}

export function Trend({ data, color, fmt, mode, height }) {
  const [ref, w] = useBox();
  const on = useIn(120);
  const [hv, setHv] = useState(-1);
  const gid = useRef("t" + Math.random().toString(36).slice(2)).current;
  const rows = data || [];
  const n = rows.length;
  const W = Math.max(280, w || 640), H = height || 250;
  const L = 50, R = 14, T = 16, B = 30;
  const max = rows.reduce((a, d) => Math.max(a, d.total || 0), 0);
  const empty = !n || max === 0;
  const top = niceCeil(max || 1);
  const inner = W - L - R;
  const px = (i) => (mode === "bars" ? L + ((i + 0.5) * inner) / n : L + (n > 1 ? (i * inner) / (n - 1) : inner / 2));
  const py = (v) => H - B - ((v || 0) / top) * (H - T - B);
  const pts = rows.map((d, i) => [px(i), py(d.total)]);
  let line = "";
  pts.forEach((p, i) => {
    if (i === 0) line = "M" + p[0].toFixed(1) + " " + p[1].toFixed(1);
    else { const q = pts[i - 1]; const cx = (q[0] + p[0]) / 2; line += " C" + cx.toFixed(1) + " " + q[1].toFixed(1) + " " + cx.toFixed(1) + " " + p[1].toFixed(1) + " " + p[0].toFixed(1) + " " + p[1].toFixed(1); }
  });
  const area = pts.length ? line + " L" + pts[pts.length - 1][0].toFixed(1) + " " + (H - B) + " L" + pts[0][0].toFixed(1) + " " + (H - B) + " Z" : "";
  const bw = n ? Math.min(56, (inner / n) * 0.52) : 0;
  const move = (e) => {
    if (empty) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - r.left;
    let best = 0, bd = 1e9;
    pts.forEach((p, i) => { const d = Math.abs(p[0] - x); if (d < bd) { bd = d; best = i; } });
    setHv(best);
  };
  const hp = hv >= 0 && pts[hv] ? pts[hv] : null;
  const prev = hv > 0 ? rows[hv - 1].total : 0;
  const delta = hv > 0 && prev > 0 ? Math.round(((rows[hv].total - prev) * 100) / prev) : null;
  const lbl = { fill: "var(--mute)" };
  return (
    <div className="hz-ch" ref={ref} style={{ height: H, cursor: empty ? "default" : "crosshair" }} onMouseMove={move} onMouseLeave={() => setHv(-1)}>
      {w > 0 && (
        <svg width={W} height={H} style={{ display: "block", overflow: "visible" }}>
          <defs><linearGradient id={gid} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={color} stopOpacity=".38" /><stop offset="100%" stopColor={color} stopOpacity="0" /></linearGradient></defs>
          {[0, 1, 2, 3, 4].map((i) => {
            const y = T + (i * (H - T - B)) / 4;
            return (<g key={i}><line x1={L} x2={W - R} y1={y} y2={y} style={{ stroke: "var(--grid)" }} /><text x={L - 8} y={y + 4} textAnchor="end" fontSize="12" style={lbl}>{fmt(top - (i * top) / 4)}</text></g>);
          })}
          {empty ? (
            <line x1={L} x2={W - R} y1={H - B} y2={H - B} strokeDasharray="5 6" opacity=".7" style={{ stroke: "var(--mute)" }} />
          ) : mode === "bars" ? (
            <g>
              {rows.map((d, i) => (
                <rect key={i} x={px(i) - bw / 2} y={py(d.total)} width={bw} height={Math.max(2, H - B - py(d.total))} rx="9" fill={color} opacity={hv >= 0 && hv !== i ? 0.35 : 1}
                  style={{ transformBox: "fill-box", transformOrigin: "bottom", transform: on ? "scaleY(1)" : "scaleY(0)", transition: "transform .9s cubic-bezier(.2,.8,.2,1) " + i * 80 + "ms, opacity .2s" }} />
              ))}
            </g>
          ) : (
            <g>
              <path d={area} fill={"url(#" + gid + ")"} style={{ opacity: on ? 1 : 0, transition: "opacity 1.2s ease .3s" }} />
              <path d={line} fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" pathLength="1" strokeDasharray="1" strokeDashoffset={on ? 0 : 1} style={{ transition: "stroke-dashoffset 1.4s cubic-bezier(.2,.8,.2,1)" }} />
              {hp && <line x1={hp[0]} x2={hp[0]} y1={T - 6} y2={H - B} stroke={color} strokeDasharray="4 4" opacity=".6" />}
              {pts.map((p, i) => (<circle key={i} cx={p[0]} cy={p[1]} r={hv === i ? 7 : 4.5} stroke={color} strokeWidth="3" style={{ fill: "var(--dot)", opacity: on ? 1 : 0, transition: "opacity .5s ease " + (0.6 + i * 0.12) + "s, r .15s" }} />))}
            </g>
          )}
          {rows.map((d, i) => (<text key={i} x={px(i)} y={H - 8} textAnchor="middle" fontSize="12" style={lbl}>{d.label}</text>))}
        </svg>
      )}
      {empty && <div className="hz-empty" style={{ position: "absolute", left: 0, right: 0, top: "36%", pointerEvents: "none" }}>No activity yet. This chart fills in as data comes in.</div>}
      {hp && !empty && (
        <div className="hz-tip" style={{ left: Math.min(Math.max(hp[0], 70), W - 70), top: Math.max(0, hp[1] - 72) }}>
          <small>{rows[hv].label}</small>
          <b>{fmt(rows[hv].total)}</b>
          {delta !== null && <span className="hz-delta" style={{ background: (delta >= 0 ? C.mint : C.coral) + "33", color: delta >= 0 ? "#7DF9C1" : "#FFB59E" }}>{delta >= 0 ? "+" : ""}{delta}%</span>}
        </div>
      )}
    </div>
  );
}

export function Ring({ value, size, color, label, sub }) {
  const on = useIn(200);
  const id = useRef("r" + Math.random().toString(36).slice(2)).current;
  const th = Math.max(8, size / 11), r = (size - th) / 2, c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(100, value || 0));
  return (
    <div style={{ position: "relative", width: size, height: size, flex: "none" }}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor={color} /><stop offset="100%" stopColor="#4EE3A8" /></linearGradient></defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={th} style={{ stroke: "var(--track)" }} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={"url(#" + id + ")"} strokeWidth={th} strokeLinecap="round" strokeDasharray={(on ? (v / 100) * c : 0) + " " + c} style={{ transition: "stroke-dasharray 1.3s cubic-bezier(.2,.8,.2,1)" }} />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center" }}>
        <span style={{ fontWeight: 800, fontSize: size / 3.3, letterSpacing: "-.03em", fontFamily: "'Sora','Manrope',sans-serif" }}>{label}</span>
        {sub && <span style={{ fontSize: 12.5, color: "var(--mute)" }}>{sub}</span>}
      </div>
    </div>
  );
}

export function Donut({ parts, center, sub, size = 150, stack = false, fmt = short }) {
  const on = useIn(150);
  const [h, setH] = useState(-1);
  const th = 16, r = (size - th - 8) / 2, c = 2 * Math.PI * r;
  const total = parts.reduce((a, p) => a + p.value, 0);
  let off = 0;
  const hp = h >= 0 ? parts[h] : null;
  return (
    <div style={{ display: "flex", gap: 16, alignItems: "center", flexDirection: stack ? "column" : "row", flexWrap: "wrap", justifyContent: "center" }}>
      <div style={{ position: "relative", width: size, height: size, flex: "none" }}>
        <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={th} style={{ stroke: "var(--track)" }} />
          {total > 0 && parts.map((p, i) => {
            const len = (p.value / total) * c;
            const el = (<circle key={i} cx={size / 2} cy={size / 2} r={r} fill="none" stroke={p.color} strokeWidth={h === i ? th + 5 : th} strokeDasharray={(on ? Math.max(0, len - 3) : 0) + " " + c} strokeDashoffset={-off} onMouseEnter={() => setH(i)} onMouseLeave={() => setH(-1)} style={{ transition: "stroke-dasharray 1s cubic-bezier(.2,.8,.2,1) " + i * 140 + "ms, stroke-width .2s", cursor: "pointer", opacity: h >= 0 && h !== i ? 0.4 : 1 }} />);
            off += len;
            return el;
          })}
        </svg>
        <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", pointerEvents: "none" }}>
          <b style={{ fontSize: size / 6.5, letterSpacing: "-.02em", fontFamily: "'Sora','Manrope',sans-serif" }}>{hp ? Math.round((hp.value * 100) / (total || 1)) + "%" : center}</b>
          <span style={{ fontSize: 12.5, color: "var(--mute)" }}>{hp ? hp.label : sub}</span>
        </div>
      </div>
      <div className="hz-leg" style={stack ? { width: "100%" } : undefined}>
        {parts.map((p, i) => (
          <div key={p.label} className={h === i ? "on" : ""} onMouseEnter={() => setH(i)} onMouseLeave={() => setH(-1)}>
            <span><i style={{ background: p.color }} />{p.label}</span><b>{fmt(p.value)}</b>
          </div>
        ))}
      </div>
    </div>
  );
}

export function Rows({ items }) {
  const on = useIn(200);
  const max = Math.max.apply(null, items.map((x) => x.value).concat([1]));
  return (
    <div>
      {items.map((x) => (
        <div className="hz-row" key={x.label}>
          <div className="t"><span>{x.label}</span><b>{x.text}</b></div>
          <div className="bar"><i style={{ width: on ? Math.min(100, (x.value / (x.max || max)) * 100) + "%" : "0%", background: x.color }} /></div>
        </div>
      ))}
    </div>
  );
}

export function Seg({ value, onChange, items }) {
  return (
    <div className="hz-seg">
      {items.map((it) => (<button key={it[0]} type="button" className={value === it[0] ? "on" : ""} onClick={() => onChange(it[0])}>{it[2]}{it[1]}</button>))}
    </div>
  );
}

export function SearchBox({ value, onChange, placeholder }) {
  return (
    <div className="hz-search"><MdSearch /><input className="hz-field" placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} /></div>
  );
}

export function Pager({ page, pages, setPage }) {
  if (pages <= 1) return null;
  return (
    <div className="hz-pager">
      <button type="button" className="hz-btn" disabled={page <= 1} onClick={() => setPage(page - 1)}><MdChevronLeft /> Prev</button>
      <b>Page {page} of {pages}</b>
      <button type="button" className="hz-btn" disabled={page >= pages} onClick={() => setPage(page + 1)}>Next <MdChevronRight /></button>
    </div>
  );
}

export function Badge({ color, children }) {
  return <span className="hz-badge" style={{ background: color + "2A", color: tx(color) }}>{children}</span>;
}

export function downloadCsv(name, head, rows) {
  const text = [head].concat(rows).map((r) => r.map((v) => '"' + String(v == null ? "" : v).replace(/"/g, '""') + '"').join(",")).join("\n");
  const url = URL.createObjectURL(new Blob([text], { type: "text/csv" }));
  const a = document.createElement("a");
  a.href = url; a.download = name; a.click();
  URL.revokeObjectURL(url);
}
