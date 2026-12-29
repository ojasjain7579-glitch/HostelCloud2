import { useState, useEffect, useCallback, useRef } from "react";
import { Link, useParams } from "react-router-dom";
import { BrandMark } from "../components/auth/AuthShell";
import HostelMomentsPublic from "../components/landing/HostelMomentsPublic";
import IconTile from "../components/ui/IconTile";
import { DAYS, DAY_LABEL, MEALS, dayKey, items, normTimings, weekDates, ymd } from "../utils/messMenu";
import {
  MdLocationOn, MdVerified, MdRestaurant, MdArrowForward, MdArrowBack, MdPhone, MdEmail, MdOpenInNew, MdClose, MdChevronLeft, MdChevronRight,
  MdCheckCircle, MdWifi, MdBolt, MdSecurity, MdSchedule, MdHotel, MdMeetingRoom,
} from "react-icons/md";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";
const TYPE = { boys: "Boys hostel", girls: "Girls hostel", coed: "Co-ed hostel" };
const TONE = { single: "blue", double: "", triple: "amber", four: "violet" };
const COLOR = { single: "#3B82F6", double: "#1FCB8D", triple: "#F59E0B", four: "#8B5CF6" };
const BEDS = { single: 1, double: 2, triple: 3, four: 4 };
const inr = (n) => "\u20B9" + Number(n || 0).toLocaleString("en-IN");
const rentText = (a, b) => (!a ? "Not set" : !b || a === b ? inr(a) : inr(a) + " to " + inr(b));
const cap = (s) => String(s).charAt(0).toUpperCase() + String(s).slice(1);
const lines = (v) => {
  if (v == null || v === "") return [];
  if (Array.isArray(v)) return v.reduce((a, x) => a.concat(lines(x)), []);
  if (typeof v === "object") return Object.keys(v).reduce((a, k) => { const inner = lines(v[k]); return inner.length ? a.concat([cap(k) + ": " + inner.join(", ")]) : a; }, []);
  return String(v).split(/\n+/).map((x) => x.trim()).filter(Boolean);
};
const facIcon = (n) => {
  const s = String(n || "").toLowerCase();
  if (s.includes("wifi")) return <MdWifi />;
  if (/power|backup|electric/.test(s)) return <MdBolt />;
  if (/cctv|secur/.test(s)) return <MdSecurity />;
  if (/food|mess|meal/.test(s)) return <MdRestaurant />;
  return <MdCheckCircle />;
};

function Num({ v, f }) {
  const [x, setX] = useState(0);
  const prev = useRef(0);
  useEffect(() => {
    let raf;
    const from = prev.current, end = Number(v) || 0, t0 = performance.now();
    const tick = (t) => {
      const p = Math.min(1, (t - t0) / 900);
      setX(from + (end - from) * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(tick); else prev.current = end;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [v]);
  return <>{f ? f(x) : Math.round(x).toLocaleString("en-IN")}</>;
}

function Ago({ at }) {
  const [, f] = useState(0);
  useEffect(() => { const t = setInterval(() => f((v) => v + 1), 1000); return () => clearInterval(t); }, []);
  const s = Math.max(0, Math.floor((Date.now() - at) / 1000));
  return <>{s < 5 ? "just now" : s < 60 ? s + "s ago" : Math.floor(s / 60) + "m ago"}</>;
}

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Sora:wght@600;700;800&family=Manrope:wght@400;500;600;700;800&display=swap');
html{scroll-behavior:smooth}
.hp{--ink:#14202E;--mute:#5F6B78;--navy:#0E1B2C;--navy2:#16283F;--cream:#F6F2EA;--line:#E7E0D2;--coral:#FF7A45;--amber:#FFB020;--teal:#0E9F8A;--mint:#6EE7C7;--gold:#FFC857;font-family:'Manrope','Segoe UI',system-ui,sans-serif;color:var(--ink);background:var(--cream);min-height:100vh}
.hp a{text-decoration:none;color:inherit}
.hp .hp-brand,.hp .hp-ab{color:#fff}
.hp .hp-ab.main{color:#2B1300}
.hp section[id]{scroll-margin-top:84px}
.rv{opacity:0;transform:translateY(28px);transition:opacity .7s ease,transform .7s cubic-bezier(.2,.8,.2,1);transition-delay:calc(var(--i,0)*80ms)}
.rv.in{opacity:1;transform:none}
.hp-nav{position:fixed;top:0;left:0;right:0;z-index:50;border-bottom:1px solid transparent;transition:background .3s,box-shadow .3s,backdrop-filter .3s,border-color .3s}
.hp-nav.solid{background:rgba(14,27,44,.92);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border-bottom-color:rgba(255,255,255,.08);box-shadow:0 10px 30px -18px rgba(14,27,44,.7)}
.hp-ni{max-width:1180px;margin:0 auto;padding:12px 20px;display:flex;align-items:center;gap:18px}
.hp-brand{display:inline-flex;align-items:center;gap:9px;font:800 20px 'Sora',sans-serif;letter-spacing:-.03em;color:#fff}
.hp-brand span{color:var(--gold)}
.hp-lk{display:flex;gap:4px;margin-left:auto}
.hp-lk a{padding:8px 13px;border-radius:99px;font-weight:700;font-size:14px;color:rgba(255,255,255,.85);transition:background .2s,color .2s}
.hp-lk a:hover{background:rgba(255,255,255,.12);color:#fff}
@media (max-width:860px){.hp-lk{display:none}.hp-ni{gap:10px}.hp-ni .sp{flex:1}}
.hp-ab{display:inline-flex;align-items:center;justify-content:center;height:40px;padding:0 18px;border-radius:99px;font:800 14px 'Manrope',sans-serif;border:1.5px solid rgba(255,255,255,.4);color:#fff;transition:transform .15s,background .2s}
.hp-ab:hover{transform:translateY(-2px);background:rgba(255,255,255,.1)}
.hp-ab.main{background:linear-gradient(135deg,#FF7A45,#FFB020);border-color:transparent;color:#2B1300}
.hp-hero{position:relative;overflow:hidden;min-height:min(90vh,760px);display:flex;align-items:flex-end;color:#fff;background:radial-gradient(700px 420px at 80% 0%,rgba(255,122,69,.35),transparent 60%),linear-gradient(135deg,#16283F,#0E1B2C)}
.hp-sl{position:absolute;inset:0;background-size:cover;background-position:center;opacity:0;transition:opacity 1.3s ease}
.hp-sl.on{opacity:1;animation:hp-kb 14s ease-out forwards}
@keyframes hp-kb{from{transform:scale(1.02)}to{transform:scale(1.13)}}
.hp-sh{position:absolute;inset:0;background:linear-gradient(180deg,rgba(14,27,44,.62) 0%,rgba(14,27,44,.18) 36%,rgba(14,27,44,.92) 100%),linear-gradient(90deg,rgba(14,27,44,.55),transparent 70%)}
.hp-hi{position:relative;z-index:2;width:100%;max-width:1180px;margin:0 auto;padding:130px 20px 130px}
.hp-bd{display:flex;gap:8px;flex-wrap:wrap}
.hp-bd span{display:inline-flex;align-items:center;gap:6px;font:800 12.5px 'Manrope',sans-serif;padding:6px 14px;border-radius:99px;background:rgba(255,255,255,.13);border:1px solid rgba(255,255,255,.28);backdrop-filter:blur(8px);animation:hp-up .7s backwards;animation-delay:calc(var(--i,0)*80ms + 200ms)}
.hp-bd span.v{background:rgba(110,231,199,.18);border-color:rgba(110,231,199,.55);color:var(--mint)}
.hp-bd span.g{background:rgba(255,200,87,.18);border-color:rgba(255,200,87,.55);color:#FFE2A3}
@keyframes hp-up{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:none}}
.hp-hi h1{font:800 clamp(38px,7vw,84px) 'Sora',sans-serif;letter-spacing:-.05em;line-height:1.02;margin-top:18px;max-width:900px;animation:hp-up .8s .3s backwards}
.hp-loc{display:flex;gap:8px;align-items:center;margin-top:14px;font-size:17px;color:rgba(255,255,255,.88);animation:hp-up .8s .42s backwards}
.hp-loc svg{color:var(--gold);font-size:22px;flex:none}
.hp-tg{margin-top:8px;font:800 22px 'Sora',sans-serif;letter-spacing:-.02em;color:#FFD98A;animation:hp-up .8s .5s backwards}
.hp-cta{display:flex;gap:12px;flex-wrap:wrap;margin-top:28px;animation:hp-up .8s .6s backwards}
.hp-b{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:54px;padding:0 28px;border-radius:99px;font:800 16px 'Manrope',sans-serif;transition:transform .15s,box-shadow .2s}
.hp-b:hover{transform:translateY(-3px)}
.hp-b.main{background:linear-gradient(135deg,#FF7A45,#FFB020);color:#2B1300;box-shadow:0 18px 34px -14px rgba(255,122,69,.65)}
.hp-b.ghost{background:rgba(255,255,255,.1);border:1.5px solid rgba(255,255,255,.45);color:#fff;backdrop-filter:blur(8px)}
.hp-dots{position:absolute;right:24px;bottom:96px;z-index:3;display:flex;gap:7px}
.hp-dots button{width:9px;height:9px;border-radius:50%;border:0;background:rgba(255,255,255,.4);cursor:pointer;padding:0;transition:width .3s,background .3s}
.hp-dots button.on{width:26px;border-radius:9px;background:var(--amber)}
.hp-st{position:relative;z-index:4;max-width:1180px;margin:-74px auto 0;padding:0 20px}
.hp-stc{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));background:#fff;border:1px solid var(--line);border-radius:26px;box-shadow:0 34px 60px -34px rgba(14,27,44,.6);overflow:hidden}
@media (max-width:760px){.hp-stc{grid-template-columns:repeat(2,minmax(0,1fr))}}
.hp-sc{position:relative;padding:22px 24px;border-left:1px solid var(--line)}
.hp-sc:first-child{border-left:0}
@media (max-width:760px){.hp-sc:nth-child(3){border-left:0}.hp-sc:nth-child(n+3){border-top:1px solid var(--line)}}
.hp-sc::before{content:"";position:absolute;left:0;top:0;height:4px;width:100%;background:var(--c)}
.hp-sc b{display:block;font:800 clamp(26px,3vw,38px) 'Sora',sans-serif;letter-spacing:-.04em;line-height:1.1}
.hp-sc span{font-size:13.5px;color:var(--mute);font-weight:700}
.hp-sc .lv{display:inline-flex;gap:6px;align-items:center}
.hp-sc .lv i{width:7px;height:7px;border-radius:50%;background:#22C55E;animation:hp-pl 1.8s infinite}
@keyframes hp-pl{0%{box-shadow:0 0 0 0 rgba(34,197,94,.6)}100%{box-shadow:0 0 0 9px rgba(34,197,94,0)}}
.hp-sec{max-width:1180px;margin:0 auto;padding:76px 20px 0}
.hp-k{font:800 12px 'Manrope',sans-serif;letter-spacing:.22em;text-transform:uppercase;color:#C9421F}
.hp-sec h2{font:800 clamp(28px,3.6vw,42px) 'Sora',sans-serif;letter-spacing:-.04em;line-height:1.1;margin-top:8px}
.hp-sub{color:var(--mute);margin-top:10px;max-width:620px;font-size:16px;line-height:1.6}
.hp-ov{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:22px;margin-top:26px}
@media (max-width:900px){.hp-ov{grid-template-columns:minmax(0,1fr)}}
.hp-card{background:#fff;border:1px solid var(--line);border-radius:24px;padding:24px;box-shadow:0 20px 36px -28px rgba(14,27,44,.45)}
.hp-card p{margin:0;font-size:16px;line-height:1.75;color:#3A4756}
.hp-card p+p{margin-top:12px}
.hp-card p.hp-k{color:#C9421F}
.hp-fc{display:flex;gap:8px;flex-wrap:wrap;margin-top:18px}
.hp-fc span,.hp-av-f span{display:inline-flex;align-items:center;gap:6px;font:700 13px 'Manrope',sans-serif;padding:7px 13px;border-radius:99px;background:#E6F3F0;color:#0B5F52}
.hp-fc svg,.hp-av-f svg{font-size:16px;color:var(--teal)}
.hp-gl{display:grid;gap:0}
.hp-gl div{display:flex;justify-content:space-between;gap:12px;padding:12px 0;border-top:1px dashed var(--line);font-size:15px}
.hp-gl div:first-child{border-top:0}
.hp-gl span{color:var(--mute);font-weight:700}
.hp-gl b{text-align:right}
.hp-two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:22px;margin-top:22px}
@media (max-width:760px){.hp-two{grid-template-columns:minmax(0,1fr)}}
.hp-li{list-style:none;margin:12px 0 0;padding:0;display:grid;gap:9px}
.hp-li li{display:flex;gap:10px;align-items:flex-start;font-size:15px;line-height:1.5;color:#2B3A4A}
.hp-li li::before{content:"";width:8px;height:8px;border-radius:50%;background:var(--c,#0E9F8A);margin-top:8px;flex:none}
.hp-lv{display:inline-flex;gap:8px;align-items:center;font:800 12px 'Manrope',sans-serif;letter-spacing:.1em;background:#E3F6EF;color:#0B6B52;padding:5px 13px;border-radius:99px}
.hp-lv i{width:8px;height:8px;border-radius:50%;background:#22C55E;animation:hp-pl 1.8s infinite}
.hp-hd{display:flex;justify-content:space-between;align-items:flex-end;gap:14px;flex-wrap:wrap}
.hp-avg{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:16px;margin-top:26px}
.hp-av{position:relative;overflow:hidden;background:#fff;border:1px solid var(--line);border-radius:26px;padding:22px;box-shadow:0 22px 38px -30px rgba(14,27,44,.5);transition:transform .25s cubic-bezier(.2,.8,.2,1),box-shadow .25s,border-color .25s}
.hp-av:hover{transform:translateY(-6px);border-color:rgba(255,122,69,.5);box-shadow:0 30px 46px -26px rgba(255,122,69,.45)}
.hp-av::before{content:"";position:absolute;left:0;right:0;top:0;height:5px;background:var(--c)}
.hp-av-h{display:flex;gap:12px;align-items:center}
.hp-av-h b{display:block;font:800 19px 'Sora',sans-serif;letter-spacing:-.03em}
.hp-av-h small{color:var(--mute);font-weight:700;font-size:12.5px}
.hp-av-n{margin-top:18px;display:flex;align-items:baseline;gap:10px}
.hp-av-n b{font:800 62px 'Sora',sans-serif;letter-spacing:-.06em;line-height:1;color:var(--c)}
.hp-av-n span{font-weight:700;color:var(--mute);font-size:14.5px}
.hp-av.full .hp-av-n b{color:#9AA3AE}
.hp-tag{display:inline-block;font:800 11px 'Manrope',sans-serif;letter-spacing:.08em;padding:4px 11px;border-radius:99px;background:#FFE4E6;color:#BE123C}
.hp-av-r{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:16px}
.hp-av-r div{background:var(--cream);border-radius:14px;padding:10px 12px}
.hp-av-r small{display:block;font:800 10.5px 'Manrope',sans-serif;letter-spacing:.1em;text-transform:uppercase;color:var(--mute)}
.hp-av-r b{display:block;font:800 20px 'Sora',sans-serif;letter-spacing:-.03em;margin-top:1px}
.hp-av-p{margin-top:16px;padding-top:14px;border-top:1px dashed var(--line);font-size:14px;color:var(--mute);font-weight:700}
.hp-av-p b{display:block;font:800 22px 'Sora',sans-serif;letter-spacing:-.03em;color:var(--ink);margin-top:2px}
.hp-av-f{display:flex;gap:6px;flex-wrap:wrap;margin-top:14px}
.hp-av-f span{padding:5px 10px;font-size:12px}
.hp-ms{margin-top:80px;background:radial-gradient(600px 300px at 85% 0%,rgba(255,122,69,.22),transparent 65%),linear-gradient(135deg,#0E1B2C 0%,#16283F 100%);color:#fff;padding:70px 20px;position:relative;overflow:hidden}
.hp-ms::before{content:"";position:absolute;inset:0;background-image:radial-gradient(rgba(255,255,255,.07) 1px,transparent 1px);background-size:24px 24px;-webkit-mask-image:linear-gradient(90deg,transparent,#000 70%);mask-image:linear-gradient(90deg,transparent,#000 70%)}
.hp-mi{position:relative;max-width:1180px;margin:0 auto}
.hp-ms .hp-k{color:var(--gold)}
.hp-ms .hp-sub{color:rgba(255,255,255,.75)}
.hp-mg{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.5fr);gap:22px;margin-top:28px;align-items:start}
@media (max-width:960px){.hp-mg{grid-template-columns:minmax(0,1fr)}}
.hp-mc{background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.15);border-radius:26px;padding:24px;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}
.hp-fee small{font:800 11.5px 'Manrope',sans-serif;letter-spacing:.16em;color:var(--gold)}
.hp-fee b{display:block;font:800 clamp(38px,4.6vw,54px) 'Sora',sans-serif;letter-spacing:-.05em;line-height:1.05;margin-top:4px}
.hp-fee span{color:rgba(255,255,255,.7);font-size:14px}
.hp-md{margin:16px 0 0;color:rgba(255,255,255,.85);font-size:15.5px;line-height:1.7}
.hp-ml{display:grid;gap:10px;margin-top:20px}
.hp-ml div{display:flex;gap:12px;align-items:center;background:rgba(255,255,255,.08);border-radius:14px;padding:10px 14px}
.hp-ml svg{font-size:20px;color:var(--gold)}
.hp-ml b{font-size:15px}
.hp-ml small{margin-left:auto;color:rgba(255,255,255,.7);font-weight:700;font-size:12.5px}
.hp-tabs{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:16px}
.hp-tabs button{border:1.5px solid rgba(255,255,255,.25);background:transparent;color:rgba(255,255,255,.85);font:800 13.5px 'Manrope',sans-serif;padding:8px 15px;border-radius:99px;cursor:pointer;transition:background .2s,transform .15s,border-color .2s}
.hp-tabs button:hover{transform:translateY(-2px);border-color:var(--amber)}
.hp-tabs button.on{background:linear-gradient(135deg,#FF7A45,#FFB020);border-color:transparent;color:#2B1300}
.hp-tabs button.td::after{content:" | today";font-weight:600;opacity:.8}
.hp-sp{display:inline-flex;gap:8px;align-items:center;font:800 12px 'Manrope',sans-serif;letter-spacing:.08em;background:rgba(255,200,87,.2);border:1px solid rgba(255,200,87,.55);color:#FFE2A3;padding:5px 14px;border-radius:99px;margin-bottom:14px}
.hp-mg2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
@media (max-width:560px){.hp-mg2{grid-template-columns:minmax(0,1fr)}}
.hp-mb{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14);border-radius:18px;padding:16px;animation:hp-up .5s backwards;animation-delay:calc(var(--i,0)*70ms)}
.hp-mb.sp{border-color:rgba(255,200,87,.6);background:rgba(255,200,87,.12)}
.hp-mb h4{display:flex;justify-content:space-between;align-items:baseline;gap:8px;font:800 16px 'Sora',sans-serif}
.hp-mb h4 small{font:700 12px 'Manrope',sans-serif;color:rgba(255,255,255,.65)}
.hp-mb ul{list-style:none;margin:10px 0 0;padding:0;display:grid;gap:6px}
.hp-mb li{font-size:14.5px;padding:6px 10px;background:rgba(255,255,255,.08);border-radius:9px}
.hp-mb .no{margin-top:10px;font-size:13.5px;color:rgba(255,255,255,.55)}
.hp-up{margin-top:18px;display:grid;gap:10px}
.hp-up div{display:grid;grid-template-columns:64px minmax(0,1fr);gap:12px;align-items:center;background:rgba(255,255,255,.07);border-radius:16px;padding:10px 14px}
.hp-up em{font-style:normal;text-align:center;background:rgba(255,200,87,.2);color:#FFE2A3;border-radius:12px;padding:6px 0;font:800 20px 'Sora',sans-serif;line-height:1.1}
.hp-up em small{display:block;font:800 10px 'Manrope',sans-serif;letter-spacing:.1em}
.hp-up b{display:block;font-size:15px}
.hp-up span{font-size:13px;color:rgba(255,255,255,.7)}
.hp-ph{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));grid-auto-rows:150px;gap:12px;margin-top:26px}
@media (max-width:760px){.hp-ph{grid-template-columns:repeat(2,minmax(0,1fr))}}
.hp-pi{position:relative;border:0;padding:0;border-radius:20px;overflow:hidden;cursor:pointer;background:#E3DCCB;box-shadow:0 18px 28px -22px rgba(14,27,44,.6);transition:box-shadow .3s}
.hp-pi:hover{box-shadow:0 22px 34px -20px rgba(255,122,69,.55)}
.hp-pi.p0{grid-column:span 2;grid-row:span 2}
.hp-pi img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .5s}
.hp-pi:hover img{transform:scale(1.07)}
.hp-ct{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:16px;margin-top:26px}
.hp-cc{display:flex;gap:14px;align-items:center;background:#fff;border:1px solid var(--line);border-radius:22px;padding:18px;box-shadow:0 20px 34px -28px rgba(14,27,44,.5);transition:transform .2s,border-color .2s}
a.hp-cc:hover{transform:translateY(-4px);border-color:rgba(255,122,69,.5)}
.hp-cc small{display:block;font:800 11px 'Manrope',sans-serif;letter-spacing:.12em;text-transform:uppercase;color:var(--mute)}
.hp-cc b{display:block;font:800 17px 'Sora',sans-serif;letter-spacing:-.02em;margin-top:2px;word-break:break-word}
.hp-band{max-width:1180px;margin:64px auto 0;padding:0 20px}
.hp-band>div{border-radius:30px;padding:38px 34px;background:radial-gradient(500px 240px at 90% 0%,rgba(255,122,69,.35),transparent 65%),linear-gradient(135deg,#0E1B2C,#16283F);color:#fff;display:flex;gap:20px;align-items:center;justify-content:space-between;flex-wrap:wrap}
.hp-band h3{font:800 clamp(24px,3vw,34px) 'Sora',sans-serif;letter-spacing:-.04em;max-width:560px}
.hp-band p{color:rgba(255,255,255,.78);margin-top:6px}
.hp-ft{max-width:1180px;margin:0 auto;padding:36px 20px 44px;display:flex;justify-content:space-between;gap:14px;flex-wrap:wrap;color:var(--mute);font-size:14px;font-weight:600}
.hp-eq{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.3fr);gap:22px;margin-top:26px;align-items:start}
@media (max-width:900px){.hp-eq{grid-template-columns:minmax(0,1fr)}}
.hp-eqi{background:radial-gradient(420px 220px at 90% 0%,rgba(255,122,69,.3),transparent 65%),linear-gradient(135deg,#0E1B2C,#16283F);color:#fff;border-radius:26px;padding:28px}
.hp-eqi h3{font:800 26px 'Sora',sans-serif;letter-spacing:-.03em}
.hp-eqi p{color:rgba(255,255,255,.78);margin-top:10px;line-height:1.65}
.hp-eqi ul{list-style:none;margin:18px 0 0;padding:0;display:grid;gap:10px}
.hp-eqi li{display:flex;gap:10px;align-items:flex-start;font-size:15px;color:rgba(255,255,255,.88)}
.hp-eqi li::before{content:"";width:8px;height:8px;border-radius:50%;background:#FFB020;margin-top:7px;flex:none}
.hp-fm{background:#fff;border:1px solid var(--line);border-radius:26px;padding:24px;display:grid;gap:14px;box-shadow:0 20px 36px -28px rgba(14,27,44,.45)}
.hp-fg{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
@media (max-width:640px){.hp-fg{grid-template-columns:minmax(0,1fr)}}
.hp-fm label{display:block;margin-bottom:6px;font:800 11px 'Manrope',sans-serif;letter-spacing:.12em;text-transform:uppercase;color:var(--mute)}
.hp-fm input,.hp-fm textarea{width:100%;border:1.5px solid var(--line);border-radius:14px;padding:12px 14px;font:600 15px 'Manrope',sans-serif;color:var(--ink);background:var(--cream);outline:none;transition:border-color .2s,background .2s}
.hp-fm input:focus,.hp-fm textarea:focus{border-color:#FF7A45;background:#fff}
.hp-seg{display:flex;gap:8px}
.hp-seg button{flex:1;height:46px;border-radius:14px;border:1.5px solid var(--line);background:#fff;font:800 14px 'Manrope',sans-serif;color:var(--ink);cursor:pointer;transition:all .2s}
.hp-seg button.on{background:linear-gradient(135deg,#FF7A45,#FFB020);border-color:transparent;color:#2B1300}
.hp-fmsg{margin:0;padding:12px 14px;border-radius:14px;font-weight:700;font-size:14px}
.hp-fmsg.ok{background:#E3F6EF;color:#0B6B52}
.hp-fmsg.bad{background:#FFE4E6;color:#BE123C}
.hp-lb{position:fixed;inset:0;z-index:100;background:rgba(6,12,20,.94);display:flex;align-items:center;justify-content:center;padding:20px}
.hp-lb img{max-width:min(94vw,1100px);max-height:82vh;border-radius:14px}
.hp-nv{position:absolute;top:50%;width:48px;height:48px;border-radius:50%;border:0;background:rgba(255,255,255,.15);color:#fff;font-size:28px;cursor:pointer;display:flex;align-items:center;justify-content:center}
.hp-nf{min-height:100vh;display:flex;align-items:center;justify-content:center;text-align:center;padding:30px;background:radial-gradient(55% 40% at 50% 0%,rgba(255,122,69,.3),transparent 62%),linear-gradient(135deg,#16283F,#0E1B2C);color:#fff}
.hp-nf h1{font:800 34px 'Sora',sans-serif;letter-spacing:-.04em;margin-top:14px}
.hp-nf p{color:rgba(255,255,255,.75);margin:8px 0 20px}
.hp-sk{height:100vh;background:linear-gradient(90deg,#ECE6D8 25%,#F6F2EA 50%,#ECE6D8 75%);background-size:200% 100%;animation:hp-sh 1.2s infinite}
@keyframes hp-sh{to{background-position:-200% 0}}
@media (prefers-reduced-motion:reduce){.rv{opacity:1;transform:none;transition:none}.hp-sl.on,.hp-bd span,.hp-hi h1,.hp-loc,.hp-tg,.hp-cta,.hp-mb,.hp-lv i,.hp-sc .lv i{animation:none}}
`;

export default function HostelPublicPro() {
  const params = useParams();
  const key = Object.values(params)[0];
  const [d, setD] = useState(null);
  const [state, setState] = useState("load");
  const [at, setAt] = useState(Date.now());
  const [slide, setSlide] = useState(0);
  const [day, setDay] = useState(dayKey(new Date()));
  const [lb, setLb] = useState(-1);
  const [solid, setSolid] = useState(false);
  const [enq, setEnq] = useState({ kind: "enquiry", name: "", phone: "", email: "", message: "", visitDate: "" });
  const [enqBusy, setEnqBusy] = useState(false);
  const [enqMsg, setEnqMsg] = useState(null);

  const load = useCallback(async () => {
    try {
      const r = await fetch(API + "/api/showcase/hostel/" + encodeURIComponent(key), { cache: "no-store" });
      if (r.status === 404) { setState("nf"); return; }
      const j = await r.json();
      if (!r.ok) throw new Error("bad");
      setD(j); setAt(Date.now()); setState("ok");
    } catch (e) { setState((s) => (s === "ok" ? s : "fail")); }
  }, [key]);

  useEffect(() => {
    load();
    const t = setInterval(() => { if (!document.hidden) load(); }, 20000);
    return () => clearInterval(t);
  }, [load]);

  useEffect(() => {
    const on = () => setSolid(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  const nImgs = d && d.hostel ? (d.hostel.images || []).length : 0;
  useEffect(() => {
    if (nImgs < 2) return undefined;
    const t = setInterval(() => setSlide((v) => (v + 1) % nImgs), 5500);
    return () => clearInterval(t);
  }, [nImgs]);

  useEffect(() => {
    if (d && d.hostel) document.title = d.hostel.name + " | HostelCloud";
    const els = document.querySelectorAll(".hp .rv:not(.in)");
    if (typeof IntersectionObserver === "undefined") { els.forEach((e) => e.classList.add("in")); return undefined; }
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.12 });
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [state]);

  if (state === "load") return <div className="hp-sk"><style>{CSS}</style></div>;
  if (state === "nf" || state === "fail" || !d) {
    return (
      <div className="hp"><style>{CSS}</style>
        <div className="hp-nf"><div>
          <BrandMark size={56} />
          <h1>{state === "nf" ? "This hostel is not available" : "Could not load this hostel"}</h1>
          <p>{state === "nf" ? "It may have been unpublished or the link is wrong." : "Please check your connection and try again."}</p>
          <Link to="/" className="hp-b main">Back to HostelCloud</Link>
        </div></div>
      </div>
    );
  }

  const h = d.hostel, av = d.availability, ms = d.mess, mn = d.menu;
  const tot = av.totals;
  const imgs = (h.images || []).map((x) => API + "/" + x);
  const place = [h.locality, h.city].filter(Boolean).join(", ");
  const addr = [h.address, h.locality, h.city, h.state, h.pincode].filter(Boolean).join(", ");
  const signup = "/register?hostel=" + h._id;

  const week = weekDates(new Date());
  const tm = normTimings(mn.timings);
  const dDate = week[Math.max(0, DAYS.indexOf(day))];
  const sp = (mn.specials || []).find((s) => String(s.date).slice(0, 10) === ymd(dDate)) || null;
  const base = (mn.weekly || {})[day] || {};
  let meals = MEALS.map((m) => ({ key: m[0], label: m[1], time: tm[m[0]], list: items((sp && sp[m[0]]) || base[m[0]]), special: !!(sp && sp[m[0]]) }));
  if (meals.every((m) => !m.list.length)) {
    const o = ms.weeklyMenu || {};
    const raw = o[day] != null ? o[day] : o[cap(day)] != null ? o[cap(day)] : o[day.slice(0, 3)];
    const lo = lines(raw);
    if (lo.length) meals = [{ key: "all", label: "Menu of the day", time: "", list: lo, special: false }];
  }
  const hasMenu = meals.some((m) => m.list.length);
  const todayKey = dayKey(new Date());
  const messMeals = (ms.meals && ms.meals.length ? ms.meals : MEALS.map((m) => m[1]));
  const messText = ms.description || "Home style meals cooked fresh every day and served at fixed times. Join the mess after you move in and the monthly fee is added to your rent bill, so there is nothing extra to remember.";
  const spUp = (mn.specials || []).slice(0, 4);
  const wkEnd = lines(ms.weekendSpecial), festival = lines(ms.festivalSpecial);
  const step = (n) => setLb((i) => (i + n + imgs.length) % imgs.length);
  const sendEnq = async (ev) => {
    ev.preventDefault();
    setEnqBusy(true); setEnqMsg(null);
    try {
      const r = await fetch(API + "/api/enquiries", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...enq, hostelId: h._id }) });
      const j = await r.json().catch(() => ({}));
      if (r.ok) { setEnqMsg({ ok: true, text: j.message || "Sent." }); setEnq({ kind: enq.kind, name: "", phone: "", email: "", message: "", visitDate: "" }); }
      else setEnqMsg({ ok: false, text: j.message || "Could not send. Please try again." });
    } catch (err) { setEnqMsg({ ok: false, text: "Network error. Please try again." }); }
    setEnqBusy(false);
  };

  return (
    <div className="hp">
      <style>{CSS}</style>

      <header className={"hp-nav" + (solid ? " solid" : "")}>
        <div className="hp-ni">
          <Link to="/" className="hp-brand" aria-label="Back to HostelCloud"><MdArrowBack /><BrandMark size={30} />Hostel<span>Cloud</span></Link>
          <nav className="hp-lk">
            <a href="#overview">Overview</a><a href="#availability">Availability</a><a href="#mess">Mess</a><a href="#gallery">Gallery</a><a href="#enquire">Enquire</a><a href="#contact">Contact</a>
          </nav>
          <span className="sp" />
          <Link to="/login" className="hp-ab">Log in</Link>
          <Link to={signup} className="hp-ab main">Sign up</Link>
        </div>
      </header>

      <section className="hp-hero">
        {imgs.map((u, i) => <div key={u} className={"hp-sl" + (i === slide ? " on" : "")} style={{ backgroundImage: "url(" + u + ")" }} />)}
        <div className="hp-sh" />
        <div className="hp-hi">
          <div className="hp-bd">
            <span style={{ "--i": 0 }}>{TYPE[h.type] || "Hostel"}</span>
            {place && <span style={{ "--i": 1 }}><MdLocationOn /> {place}</span>}
            <span className="v" style={{ "--i": 2 }}><MdVerified /> Verified by HostelCloud</span>
            {ms.enabled && <span className="g" style={{ "--i": 3 }}><MdRestaurant /> Mess available</span>}
          </div>
          <h1>{h.name}</h1>
          {addr && <p className="hp-loc"><MdLocationOn />{addr}</p>}
          {h.tagline && <p className="hp-tg">{h.tagline}</p>}
          <div className="hp-cta">
            <Link to={signup} className="hp-b main">Sign up for this hostel <MdArrowForward /></Link>
            <a href="#availability" className="hp-b ghost">See availability</a>
          </div>
        </div>
        {imgs.length > 1 && <div className="hp-dots">{imgs.map((u, i) => <button key={u} type="button" className={i === slide ? "on" : ""} onClick={() => setSlide(i)} aria-label={"Photo " + (i + 1)} />)}</div>}
      </section>

      <div className="hp-st">
        <div className="hp-stc">
          <div className="hp-sc" style={{ "--c": "#1FCB8D" }}><b><Num v={tot.rooms} /></b><span>Rooms</span></div>
          <div className="hp-sc" style={{ "--c": "#F5C451" }}><b><Num v={tot.freeBeds} /></b><span className="lv"><i />Free beds now</span></div>
          <div className="hp-sc" style={{ "--c": "#3B82F6" }}><b>{tot.minRent ? <Num v={tot.minRent} f={(v) => inr(Math.round(v))} /> : "-"}</b><span>Rent from</span></div>
          <div className="hp-sc" style={{ "--c": "#8B5CF6" }}><b>{tot.maxRent ? <Num v={tot.maxRent} f={(v) => inr(Math.round(v))} /> : "-"}</b><span>Rent up to</span></div>
        </div>
      </div>

      <section id="overview" className="hp-sec">
        <p className="hp-k rv">About</p>
        <h2 className="rv">Life at {h.name}</h2>
        <div className="hp-ov">
          <div className="hp-card rv">
            {h.description ? <p>{h.description}</p> : <p>{h.name} is a verified student hostel{place ? " in " + place : ""}.</p>}
            {h.about && <p>{h.about}</p>}
            {h.features.length > 0 && <div className="hp-fc">{h.features.map((f) => <span key={f}>{facIcon(f)}{f}</span>)}</div>}
          </div>
          <div className="hp-card rv" style={{ "--i": 1 }}>
            <p className="hp-k" style={{ marginBottom: 6 }}>At a glance</p>
            <div className="hp-gl">
              <div><span>Type</span><b>{TYPE[h.type] || "Hostel"}</b></div>
              {place && <div><span>Area</span><b>{place}</b></div>}
              {h.pincode && <div><span>Pincode</span><b>{h.pincode}</b></div>}
              <div><span>Floors</span><b>{tot.floors || "-"}</b></div>
              <div><span>Total beds</span><b>{tot.totalBeds}</b></div>
              <div><span>Mess</span><b>{ms.enabled ? "Available" : "Not available"}</b></div>
            </div>
          </div>
        </div>
        {(h.rules.length > 0 || h.activities.length > 0) && (
          <div className="hp-two">
            {h.rules.length > 0 && <div className="hp-card rv"><p className="hp-k">House rules</p><ul className="hp-li" style={{ "--c": "#F59E0B" }}>{h.rules.map((x) => <li key={x}>{x}</li>)}</ul></div>}
            {h.activities.length > 0 && <div className="hp-card rv" style={{ "--i": 1 }}><p className="hp-k">Activities</p><ul className="hp-li" style={{ "--c": "#8B5CF6" }}>{h.activities.map((x) => <li key={x}>{x}</li>)}</ul></div>}
          </div>
        )}
      </section>

      <section id="availability" className="hp-sec">
        <div className="hp-hd">
          <div>
            <p className="hp-k rv">Availability</p>
            <h2 className="rv">Rooms available right now</h2>
            <p className="hp-sub rv">These numbers update on their own. Sign up and your warden will allot you a room.</p>
          </div>
          <span className="hp-lv rv"><i />LIVE | updated <Ago at={at} /></span>
        </div>
        {av.types.length === 0 ? (
          <div className="hp-card rv" style={{ marginTop: 26 }}><p>Rooms for this hostel will be listed here soon.</p></div>
        ) : (
          <div className="hp-avg">
            {av.types.map((t, i) => (
              <div key={t.type} className={"hp-av rv" + (t.availableRooms === 0 ? " full" : "")} style={{ "--c": COLOR[t.type] || "#1FCB8D", "--i": i }}>
                <div className="hp-av-h"><IconTile icon={BEDS[t.type] > 1 ? <MdMeetingRoom /> : <MdHotel />} tone={TONE[t.type] || ""} size={44} /><div><b>{t.label}</b><small>{BEDS[t.type] || "?"} bed{BEDS[t.type] > 1 ? "s" : ""} in a room</small></div></div>
                <div className="hp-av-n">
                  <b><Num v={t.availableRooms} /></b>
                  <span>{t.availableRooms === 0 ? "No room free" : "room" + (t.availableRooms > 1 ? "s" : "") + " available"}</span>
                </div>
                {t.availableRooms === 0 && <span className="hp-tag">FULL RIGHT NOW</span>}
                <div className="hp-av-r"><div><small>Free beds</small><b>{t.freeBeds}</b></div><div><small>Rooms in all</small><b>{t.rooms}</b></div></div>
                <div className="hp-av-p">Rent per month<b>{rentText(t.minRent, t.maxRent)}</b></div>
                {t.facilities.length > 0 && <div className="hp-av-f">{t.facilities.map((f) => <span key={f}>{facIcon(f)}{f}</span>)}</div>}
              </div>
            ))}
          </div>
        )}
      </section>

      <section id="mess" className="hp-ms">
        <div className="hp-mi">
          <p className="hp-k">Mess</p>
          <h2 style={{ font: "800 clamp(28px,3.6vw,42px) 'Sora',sans-serif", letterSpacing: "-.04em", marginTop: 8 }}>{ms.enabled ? (ms.name || "Hostel mess") : "Food at this hostel"}</h2>
          {!ms.enabled ? (
            <p className="hp-sub">This hostel does not run a mess right now. Students arrange their own meals.</p>
          ) : (
            <div className="hp-mg">
              <div className="hp-mc">
                <div className="hp-fee"><small>MONTHLY MESS FEE</small><b>{ms.monthlyFee ? <Num v={ms.monthlyFee} f={(v) => inr(Math.round(v))} /> : "Ask the warden"}</b><span>Added to your monthly bill, no separate payment</span></div>
                <p className="hp-md">{messText}</p>
                <div className="hp-ml">
                  {messMeals.map((m) => {
                    const mk = MEALS.find((x) => x[1].toLowerCase().indexOf(String(m).toLowerCase().slice(0, 5)) === 0 || String(m).toLowerCase() === x[0]);
                    return <div key={m}><MdRestaurant /><b>{m}</b>{mk && <small><MdSchedule style={{ verticalAlign: "-3px" }} /> {tm[mk[0]]}</small>}</div>;
                  })}
                </div>
                {(wkEnd.length > 0 || festival.length > 0) && (
                  <div className="hp-ml">
                    {wkEnd.length > 0 && <div><MdCheckCircle /><b>Weekend special</b><small>{wkEnd.join(", ")}</small></div>}
                    {festival.length > 0 && <div><MdCheckCircle /><b>Festival special</b><small>{festival.join(", ")}</small></div>}
                  </div>
                )}
                <Link to={signup} className="hp-b main" style={{ marginTop: 20, height: 48, width: "100%" }}>Sign up to join the mess</Link>
              </div>

              <div className="hp-mc">
                <div className="hp-tabs">{DAYS.map((k) => <button type="button" key={k} className={(k === day ? "on" : "") + (k === todayKey ? " td" : "")} onClick={() => setDay(k)}>{DAY_LABEL[k].slice(0, 3)}</button>)}</div>
                <p style={{ font: "800 20px 'Sora',sans-serif", letterSpacing: "-.03em", marginBottom: 12 }}>{DAY_LABEL[day]}{k0(day, todayKey)}</p>
                {sp && <span className="hp-sp">SPECIAL DAY{sp.title ? ": " + sp.title.toUpperCase() : ""}</span>}
                {!hasMenu ? (
                  <p className="hp-md" style={{ margin: 0 }}>The warden will share the menu for {DAY_LABEL[day]} soon. Check back here, it updates on its own.</p>
                ) : (
                  <div className="hp-mg2">
                    {meals.map((m, i) => (
                      <div className={"hp-mb" + (m.special ? " sp" : "")} key={m.key + day} style={{ "--i": i }}>
                        <h4>{m.label}{m.time ? <small>{m.time}</small> : null}</h4>
                        {m.list.length ? <ul>{m.list.map((x, k) => <li key={k}>{x}</li>)}</ul> : <p className="no">Not added yet</p>}
                      </div>
                    ))}
                  </div>
                )}
                {spUp.length > 0 && (
                  <div className="hp-up">
                    {spUp.map((s) => {
                      const dt = new Date(String(s.date).slice(0, 10) + "T12:00:00");
                      return (
                        <div key={s._id || s.date}>
                          <em>{dt.getDate()}<small>{dt.toLocaleString("en-IN", { month: "short" }).toUpperCase()}</small></em>
                          <div><b>{s.title || "Special day"}</b><span>{MEALS.filter((x) => items(s[x[0]]).length).map((x) => x[1] + ": " + items(s[x[0]]).join(", ")).join(" | ") || "Menu will be shared soon"}</span></div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      <section id="gallery" className="hp-sec">
        <p className="hp-k rv">Gallery</p>
        <h2 className="rv">See the place</h2>
        {imgs.length === 0 ? <p className="hp-sub rv">Photos will be added soon.</p> : (
          <div className="hp-ph">{imgs.slice(0, 9).map((u, i) => <button key={u} type="button" className={"hp-pi rv" + (i === 0 ? " p0" : "")} style={{ "--i": i % 4 }} onClick={() => setLb(i)}><img src={u} alt={h.name} loading="lazy" /></button>)}</div>
        )}
      </section>
      <HostelMomentsPublic />

      <section id="contact" className="hp-sec" style={{ paddingTop: 20 }}>
        <p className="hp-k rv">Contact</p>
        <h2 className="rv">Talk to the hostel</h2>
        <div className="hp-ct">
          {h.contactPhone && <a href={"tel:" + h.contactPhone} className="hp-cc rv"><IconTile icon={<MdPhone />} tone="green" size={48} /><div><small>Call</small><b>{h.contactPhone}</b></div></a>}
          {h.contactEmail && <a href={"mailto:" + h.contactEmail} className="hp-cc rv" style={{ "--i": 1 }}><IconTile icon={<MdEmail />} tone="blue" size={48} /><div><small>Email</small><b>{h.contactEmail}</b></div></a>}
          {addr && <div className="hp-cc rv" style={{ "--i": 2 }}><IconTile icon={<MdLocationOn />} tone="rose" size={48} /><div><small>Address</small><b style={{ fontSize: 15 }}>{addr}</b></div></div>}
          {h.mapLink && <a href={h.mapLink} target="_blank" rel="noreferrer" className="hp-cc rv" style={{ "--i": 3 }}><IconTile icon={<MdOpenInNew />} tone="amber" size={48} /><div><small>Directions</small><b>Open in Maps</b></div></a>}
        </div>
      </section>

      <section id="enquire" className="hp-sec">
        <p className="hp-k rv">Enquire</p>
        <h2 className="rv">Have a question or want to visit?</h2>
        <div className="hp-eq">
          <div className="hp-eqi rv">
            <h3>Talk to {h.name}</h3>
            <p>Send your details and the hostel will call you back. No account needed.</p>
            <ul>
              <li>Ask about rooms, rent or the mess</li>
              <li>Book a visit and see the hostel in person</li>
              <li>Your number is shared only with this hostel</li>
            </ul>
          </div>
          <form className="hp-fm rv" onSubmit={sendEnq} style={{ "--i": 1 }}>
            <div className="hp-seg">
              <button type="button" className={enq.kind === "enquiry" ? "on" : ""} onClick={() => setEnq({ ...enq, kind: "enquiry" })}>Ask a question</button>
              <button type="button" className={enq.kind === "visit" ? "on" : ""} onClick={() => setEnq({ ...enq, kind: "visit" })}>Book a visit</button>
            </div>
            <div className="hp-fg">
              <div><label>Your name</label><input required maxLength={80} placeholder="e.g. Rahul Sharma" value={enq.name} onChange={(e) => setEnq({ ...enq, name: e.target.value })} /></div>
              <div><label>Mobile number</label><input required inputMode="numeric" maxLength={10} placeholder="10 digit mobile" value={enq.phone} onChange={(e) => setEnq({ ...enq, phone: e.target.value.replace(/\D/g, "").slice(0, 10) })} /></div>
            </div>
            <div className="hp-fg">
              <div><label>Email (optional)</label><input type="email" maxLength={120} placeholder="you@example.com" value={enq.email} onChange={(e) => setEnq({ ...enq, email: e.target.value })} /></div>
              {enq.kind === "visit" && <div><label>Visit date</label><input required type="date" min={new Date().toISOString().slice(0, 10)} value={enq.visitDate} onChange={(e) => setEnq({ ...enq, visitDate: e.target.value })} /></div>}
            </div>
            <div><label>Message (optional)</label><textarea rows={3} maxLength={500} placeholder="Anything you want to know" value={enq.message} onChange={(e) => setEnq({ ...enq, message: e.target.value })} /></div>
            {enqMsg && <p className={"hp-fmsg " + (enqMsg.ok ? "ok" : "bad")}>{enqMsg.text}</p>}
            <button type="submit" disabled={enqBusy} className="hp-b main" style={{ width: "100%", opacity: enqBusy ? 0.6 : 1 }}>{enqBusy ? "Sending..." : enq.kind === "visit" ? "Request a visit" : "Send enquiry"}</button>
          </form>
        </div>
      </section>

      <div className="hp-band">
        <div className="rv">
          <div><h3>Ready to stay at {h.name}?</h3><p>Create your free account, pick this hostel and send your room request.</p></div>
          <div className="hp-cta" style={{ margin: 0, animation: "none" }}>
            <Link to={signup} className="hp-b main">Sign up for this hostel <MdArrowForward /></Link>
            <Link to="/login" className="hp-b ghost">I already have an account</Link>
          </div>
        </div>
      </div>

      <footer className="hp-ft"><span>HostelCloud | Verified hostel platform</span><Link to="/">Back to all hostels</Link></footer>

      {lb >= 0 && imgs.length > 0 && (
        <div className="hp-lb" onClick={() => setLb(-1)}>
          <button type="button" className="hp-nv" style={{ right: 18, top: 18 }} onClick={() => setLb(-1)} aria-label="Close"><MdClose /></button>
          {imgs.length > 1 && <button type="button" className="hp-nv" style={{ left: 18 }} onClick={(e) => { e.stopPropagation(); step(-1); }} aria-label="Previous"><MdChevronLeft /></button>}
          <img src={imgs[lb]} alt={h.name} onClick={(e) => e.stopPropagation()} />
          {imgs.length > 1 && <button type="button" className="hp-nv" style={{ right: 18 }} onClick={(e) => { e.stopPropagation(); step(1); }} aria-label="Next"><MdChevronRight /></button>}
        </div>
      )}
    </div>
  );
}

function k0(a, b) { return a === b ? " (today)" : ""; }




