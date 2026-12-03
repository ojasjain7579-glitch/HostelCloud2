import { MdRestaurant as FxMess, MdExitToApp as FxLeave } from "react-icons/md";
﻿import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import HostelsSection from "../components/landing/HostelsSection";
import "./homeExtra.css";
import "./homeV3.css";
import TopBrand from "../components/landing/TopBrand";
import HostelMap from "../components/landing/HostelMap";
import { Tagline, ScrollDock, MessPeek } from "../components/landing/HomeExtras";
import { CtHouse, CtBed, CtKey, CtChai, BrandOrbit } from "../components/landing/HomeArt";
import {
  MdMeetingRoom, MdReceiptLong, MdReport, MdGroups, MdVerifiedUser, MdPersonAdd, MdMarkEmailRead,
  MdCheckCircle, MdArrowForward, MdWifi, MdSecurity, MdLocalCafe, MdRestaurant, MdBedtime,
  MdSmartphone, MdMenu, MdClose, MdLocationOn, MdApartment, MdBed, MdRestaurantMenu, MdEventAvailable, MdExitToApp, MdWbSunny, MdFastfood, MdCelebration,
} from "react-icons/md";
const LpPin = (p) => <svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" {...p}><circle cx="12" cy="12" r="4" /></svg>;
const LpUp = (p) => <svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" {...p}><path d="M7 14l5-5 5 5z" /></svg>;
const LpApt = MdApartment;
const LpRoom = MdMeetingRoom;
const LpBed = MdBed;
const LpOk = MdCheckCircle;

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";
const INK = "#0F1F1C";
const stk = (o) => ({ border: "2px solid " + INK, boxShadow: o + "px " + o + "px 0 " + INK });

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Manrope:wght@600;700;800&family=Outfit:wght@600;700;800&family=Playfair+Display:ital,wght@0,600;0,700;0,800;1,500;1,600;1,700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Inter:ital,wght@0,400;0,500;0,600;0,700;1,600&display=swap');
html{scroll-behavior:smooth}
.lp{font-family:'Inter',system-ui,sans-serif;color:${INK};background:#F5F7F2;overflow-x:hidden}
.lp .hcH-body{font-family:'Inter',sans-serif!important}
.lp .lp-h,.lp .hcH-d,.lp [style*="Bricolage"]{font-family:'Manrope',sans-serif!important;letter-spacing:-.035em}
.lp .lp-a,.lp .hcH-h,.lp [style*="Caveat"]{font-family:'Inter',serif!important;font-style:italic;font-weight:600;letter-spacing:0}
.lp-w{max-width:1200px;margin:0 auto;padding:0 24px}
.lp-sec{padding:112px 0}
.lp-eyebrow{display:inline-block;font-size:12px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;padding:6px 14px;border-radius:999px;background:#fff;border:2px solid ${INK};margin-bottom:18px}
.lp-title{font-size:clamp(32px,4.6vw,56px);font-weight:800;line-height:1.04;max-width:760px}
.rv{opacity:0;transform:translateY(30px);transition:opacity .8s cubic-bezier(.16,1,.3,1),transform .8s cubic-bezier(.16,1,.3,1)}
.rv.in{opacity:1;transform:none}
@keyframes lpWord{from{opacity:0;transform:translateY(100%) rotateX(-70deg)}to{opacity:1;transform:none}}
@keyframes lpStk{0%{opacity:0;transform:translateY(26px) scale(.6) rotate(var(--r))}6%{opacity:1;transform:scale(1.07) rotate(var(--r))}9%,86%{opacity:1;transform:scale(1) rotate(var(--r))}95%,100%{opacity:0;transform:translateY(-12px) rotate(var(--r))}}
@keyframes lpStar{0%,100%{opacity:.25}50%{opacity:1}}
@keyframes lpBlob{0%,100%{transform:translate(0,0) scale(1)}50%{transform:translate(30px,-24px) scale(1.14)}}
@keyframes lpDash{to{stroke-dashoffset:-60}}
@keyframes lpPulse{0%{box-shadow:0 0 0 0 rgba(125,249,193,.6)}100%{box-shadow:0 0 0 16px rgba(125,249,193,0)}}
@keyframes lpMarq{from{transform:translateX(0)}to{transform:translateX(-50%)}}
@keyframes lpProg{from{width:0}to{width:100%}}
@keyframes lpPop{from{opacity:0;transform:scale(.97) translateY(10px)}to{opacity:1;transform:none}}
@keyframes lpBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}
@keyframes lpPing{0%{transform:scale(1);opacity:.8}100%{transform:scale(1.9);opacity:0}}
.lp-bob{animation:lpBob 3s ease-in-out infinite}
.lp-ping{animation:lpPing 2s ease-out infinite}
.lp-dots{background-image:radial-gradient(rgba(15,31,28,.35) 1.2px,transparent 1.2px);background-size:18px 18px}
@keyframes lpBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}
@keyframes lpPing{0%{transform:scale(1);opacity:.8}100%{transform:scale(1.9);opacity:0}}
@keyframes lpTravel{0%{left:var(--x1);top:var(--y1);opacity:0}10%{opacity:1}90%{opacity:1}100%{left:var(--x2);top:var(--y2);opacity:0}}
@keyframes lpShine{from{transform:translateX(-120%) skewX(-18deg)}to{transform:translateX(420%) skewX(-18deg)}}
.lp-bob{animation:lpBob 3s ease-in-out infinite}
.lp-ping{animation:lpPing 2s ease-out infinite}
.lp-travel{animation:lpTravel 3.2s ease-in-out infinite}
.lp-shine{animation:lpShine 2.8s ease-in-out infinite}
.lp-glare{background:radial-gradient(circle at var(--gx,50%) var(--gy,50%),rgba(255,255,255,.5),transparent 55%);opacity:0;transition:opacity .25s}
.lp-tilt:hover .lp-glare{opacity:1}
.lp-dots{background-image:radial-gradient(rgba(15,31,28,.35) 1.2px,transparent 1.2px);background-size:18px 18px}
.lp-mapgrid{background-image:linear-gradient(rgba(125,249,193,.10) 1px,transparent 1px),linear-gradient(90deg,rgba(125,249,193,.10) 1px,transparent 1px);background-size:36px 36px}
@media(prefers-reduced-motion:reduce){.lp-bob,.lp-ping,.lp-travel,.lp-shine{animation:none!important}}
.lp-word{animation:lpWord .55s cubic-bezier(.2,.8,.2,1) both}
.lp-stk{animation:lpStk 14s ease-in-out infinite both;animation-delay:calc(var(--i)*2s)}
.lp-star{animation:lpStar 2.6s ease-in-out infinite}
.lp-blob{animation:lpBlob 10s ease-in-out infinite}
.lp-dash{animation:lpDash 2s linear infinite}
.lp-pulse{animation:lpPulse 2s ease-out infinite}
.lp-marq{display:flex;width:max-content;animation:lpMarq 34s linear infinite}
.lp-prog{animation:lpProg 2.8s linear both}
.lp-pop{animation:lpPop .2s ease both}
.lp-card{transition:transform .3s cubic-bezier(.2,.8,.2,1),box-shadow .3s}
.lp-card:hover{transform:translate(-3px,-5px) rotate(-1.2deg);box-shadow:8px 8px 0 ${INK}!important}
@media(max-width:768px){.lp-sec{padding:72px 0}}
@media(prefers-reduced-motion:reduce){.lp-bob,.lp-ping{animation:none!important}.lp *{animation:none!important;transition:none!important}.rv{opacity:1;transform:none}.lp-stk{opacity:1}}


@keyframes hxRise{from{opacity:0;transform:translateY(26px)}to{opacity:1;transform:none}}
@keyframes hxUp{from{transform:translateY(112%) rotate(4deg)}to{transform:none}}
@keyframes hxRot{0%{opacity:0;transform:translateY(40%) scale(.96);filter:blur(10px)}100%{opacity:1;transform:none;filter:blur(0)}}
@keyframes hxGrad{0%,100%{background-position:0% 50%}50%{background-position:100% 50%}}
@keyframes hxMarq{from{transform:translateX(0)}to{transform:translateX(-50%)}}
@keyframes hxPing{0%{transform:scale(1);opacity:.8}100%{transform:scale(2.6);opacity:0}}
@keyframes hxShine{0%{transform:translateX(-130%) skewX(-18deg)}60%,100%{transform:translateX(330%) skewX(-18deg)}}
@keyframes hxTwinkle{0%,100%{opacity:.22}50%{opacity:1}}
@keyframes hxDrift{0%,100%{transform:translate(0,0) scale(1)}50%{transform:translate(40px,-30px) scale(1.12)}}
@keyframes hxLine{from{width:0}to{width:44px}}
.hx-body{font-family:'Plus Jakarta Sans',system-ui,sans-serif}
.hx-disp,.lp .hx-disp{font-family:'Playfair Display',Georgia,serif!important;font-weight:700!important;letter-spacing:-.02em!important;line-height:1.02!important;font-size:clamp(38px,5.4vw,70px)}
.hx-mask{display:inline-block;overflow:hidden;vertical-align:top;padding-bottom:.12em;margin-bottom:-.12em}
.hx-up{display:inline-block;animation:hxUp .9s cubic-bezier(.16,1,.3,1) both}
.hx-rot{display:inline-block;font-style:italic;font-weight:600;padding:0 .05em .12em 0;background:linear-gradient(100deg,#7DF9C1,#FFC93C,#FF8A66,#7DF9C1);background-size:260% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:hxRot .8s cubic-bezier(.16,1,.3,1) both,hxGrad 7s ease-in-out infinite}
.hx-rise{animation:hxRise .9s cubic-bezier(.16,1,.3,1) both}
.hx-pill{display:inline-flex;align-items:center;gap:10px;padding:7px 16px 7px 12px;border-radius:999px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.18);backdrop-filter:blur(8px);color:#fff;font-size:13px;font-weight:600;letter-spacing:.02em}
.hx-over{display:flex;align-items:center;gap:12px;font-size:12px;font-weight:700;letter-spacing:.24em;text-transform:uppercase;color:#FFC93C}
.hx-dash{display:inline-block;height:2px;width:44px;background:linear-gradient(90deg,#FFC93C,transparent);animation:hxLine 1s .3s cubic-bezier(.16,1,.3,1) both}
.hx-btn{position:relative;overflow:hidden;transition:transform .2s ease,box-shadow .2s ease}
.hx-btn:hover{transform:translate(2px,2px)}
.hx-shine{position:absolute;top:0;bottom:0;left:0;width:35%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.6),transparent);animation:hxShine 3.6s ease-in-out infinite}
.hx-marq{overflow:hidden;-webkit-mask-image:linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent);mask-image:linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent)}
.hx-track{display:flex;gap:10px;width:max-content;animation:hxMarq 26s linear infinite}
.hx-marq:hover .hx-track{animation-play-state:paused}
.hx-bg{position:absolute;inset:0;z-index:-10;overflow:hidden;pointer-events:none}
.hx-photo{position:absolute;inset:0;background:url('/hero-bg.jpg') center/cover no-repeat;opacity:.3;filter:saturate(.85)}
.hx-shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(15,31,28,.8) 0%,rgba(15,31,28,.35) 45%,rgba(15,31,28,.75) 100%)}
.hx-mesh{position:absolute;inset:0;background:radial-gradient(60% 55% at 12% 18%,rgba(125,249,193,.16),transparent 70%),radial-gradient(50% 50% at 88% 12%,rgba(167,139,250,.2),transparent 70%),radial-gradient(55% 50% at 70% 95%,rgba(255,201,60,.14),transparent 70%)}
.hx-grid{position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.045) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.045) 1px,transparent 1px);background-size:56px 56px;-webkit-mask-image:radial-gradient(ellipse at 50% 30%,#000 10%,transparent 72%);mask-image:radial-gradient(ellipse at 50% 30%,#000 10%,transparent 72%)}
.hx-orb{position:absolute;border-radius:50%;filter:blur(60px);animation:hxDrift 14s ease-in-out infinite}
.hx-star{position:absolute;border-radius:50%;background:#fff;animation:hxTwinkle 3s ease-in-out infinite}
.hx-layer{position:absolute;left:-3%;bottom:0;width:106%;transition:transform .5s cubic-bezier(.2,.8,.2,1);will-change:transform}
.hx-layer svg{display:block;width:100%;height:auto}
.hx-win{animation:hxTwinkle 4s ease-in-out infinite}
.hx-vig{position:absolute;inset:0;background:radial-gradient(120% 90% at 50% 40%,transparent 55%,rgba(5,12,10,.65) 100%)}
@media (prefers-reduced-motion:reduce){.hx-rise,.hx-up,.hx-rot,.hx-track,.hx-shine,.hx-orb,.hx-star,.hx-win,.hx-dash{animation:none!important}}
@keyframes hx3Rise{from{opacity:0;transform:translateY(26px)}to{opacity:1;transform:none}}
@keyframes hx3Up{from{transform:translateY(112%) rotate(4deg)}to{transform:none}}
@keyframes hx3Grad{0%,100%{background-position:0% 50%}50%{background-position:100% 50%}}
@keyframes hx3Marq{from{transform:translateX(0)}to{transform:translateX(-50%)}}
@keyframes hx3Ping{0%{transform:scale(1);opacity:.8}100%{transform:scale(2.8);opacity:0}}
@keyframes hx3Shine{0%{transform:translateX(-130%) skewX(-18deg)}60%,100%{transform:translateX(330%) skewX(-18deg)}}
@keyframes hx3Twinkle{0%,100%{opacity:.22}50%{opacity:1}}
@keyframes hx3Drift{0%,100%{transform:translate(0,0) scale(1)}50%{transform:translate(40px,-30px) scale(1.12)}}
@keyframes hx3Aurora{0%,100%{transform:translate(0,0) rotate(0deg)}50%{transform:translate(3%,-4%) rotate(6deg)}}
@keyframes nxDrop{from{opacity:0;transform:translateY(-44px) scale(.96)}to{opacity:1;transform:none}}
@keyframes nxFlow{0%{background-position:0 0,0% 50%}100%{background-position:0 0,300% 50%}}
@keyframes nxPulse{0%{box-shadow:0 8px 24px -6px rgba(139,92,246,.7),0 0 0 0 rgba(139,92,246,.55)}100%{box-shadow:0 8px 24px -6px rgba(139,92,246,.7),0 0 0 14px rgba(139,92,246,0)}}
.hx3-body{font-family:'Inter',system-ui,sans-serif}
.lp .hx3-disp,.hx3-disp{font-family:'Outfit','Inter',system-ui,sans-serif!important;font-weight:800!important;letter-spacing:-.035em!important;line-height:1.02!important;font-size:clamp(40px,5.4vw,72px)}
.hx3-mask{display:inline-block;overflow:hidden;vertical-align:top;padding-bottom:.14em;margin-bottom:-.14em}
.hx3-up{display:inline-block;animation:hx3Up .9s cubic-bezier(.16,1,.3,1) both}
.hx3-g{background:linear-gradient(100deg,#22D3EE,#3B82F6 28%,#A855F7 62%,#F472B6 85%,#22D3EE);background-size:260% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:hx3Up .9s cubic-bezier(.16,1,.3,1) both,hx3Grad 6s ease-in-out infinite}
.hx3-rise{animation:hx3Rise .9s cubic-bezier(.16,1,.3,1) both}
.hx3-pill{display:inline-flex;align-items:center;gap:10px;padding:8px 18px 8px 12px;border-radius:999px;color:#fff;font-size:13px;font-weight:600;letter-spacing:.02em;border:1px solid transparent;background:linear-gradient(rgba(10,14,36,.88),rgba(10,14,36,.88)) padding-box,linear-gradient(100deg,#22D3EE,#8B5CF6,#F472B6,#22D3EE) border-box;background-size:auto,300% 100%;animation:hx3Grad 6s linear infinite}
.hx3-dot{position:relative;width:9px;height:9px;border-radius:50%;background:#22D3EE}
.hx3-dot::after{content:"";position:absolute;inset:0;border-radius:50%;background:#22D3EE;animation:hx3Ping 1.8s ease-out infinite}
.hx3-btn{position:relative;overflow:hidden;display:inline-flex;align-items:center;gap:10px;border-radius:999px;padding:16px 32px;font-weight:800;transition:transform .25s cubic-bezier(.2,.8,.2,1),box-shadow .25s,background .25s,border-color .25s,color .25s}
.hx3-btn-p{color:#fff;background:linear-gradient(120deg,#3B82F6,#8B5CF6 55%,#EC4899);box-shadow:0 14px 34px -10px rgba(139,92,246,.85)}
.hx3-btn-p:hover{transform:translateY(-3px) scale(1.03);box-shadow:0 20px 44px -10px rgba(236,72,153,.7)}
.hx3-arr{transition:transform .25s}
.hx3-btn-p:hover .hx3-arr{transform:translateX(5px)}
.hx3-btn-g{color:#fff;border:1.5px solid rgba(255,255,255,.28);background:rgba(255,255,255,.05);backdrop-filter:blur(8px)}
.hx3-btn-g:hover{transform:translateY(-3px);border-color:#22D3EE;color:#22D3EE;background:rgba(34,211,238,.08)}
.hx3-shine{position:absolute;top:0;bottom:0;left:0;width:35%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.55),transparent);animation:hx3Shine 3.4s ease-in-out infinite}
.hx3-marq{overflow:hidden;-webkit-mask-image:linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent);mask-image:linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent)}
.hx3-track{display:flex;gap:10px;width:max-content;animation:hx3Marq 26s linear infinite}
.hx3-marq:hover .hx3-track{animation-play-state:paused}
.hx3-prog{position:fixed;top:0;left:0;right:0;height:3px;z-index:70;transform-origin:0 50%;transform:scaleX(0);background:linear-gradient(90deg,#22D3EE,#3B82F6,#A855F7,#F472B6);box-shadow:0 0 12px rgba(139,92,246,.8)}
.hx3-bg{position:absolute;inset:0;z-index:-10;overflow:hidden;pointer-events:none;background:#070A1A}
.hx3-photo{position:absolute;inset:0;background:url('/hero-bg.jpg') center/cover no-repeat;opacity:.28;mix-blend-mode:luminosity}
.hx3-aur{position:absolute;inset:-20%;background:radial-gradient(45% 40% at 18% 22%,rgba(34,211,238,.34),transparent 70%),radial-gradient(42% 40% at 82% 18%,rgba(139,92,246,.42),transparent 70%),radial-gradient(45% 42% at 68% 88%,rgba(236,72,153,.34),transparent 70%),radial-gradient(38% 38% at 8% 90%,rgba(59,130,246,.34),transparent 70%);animation:hx3Aurora 16s ease-in-out infinite}
.hx3-grid{position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.05) 1px,transparent 1px);background-size:56px 56px;-webkit-mask-image:radial-gradient(ellipse at 50% 30%,#000 10%,transparent 72%);mask-image:radial-gradient(ellipse at 50% 30%,#000 10%,transparent 72%)}
.hx3-orb{position:absolute;border-radius:50%;filter:blur(70px);animation:hx3Drift 14s ease-in-out infinite}
.hx3-star{position:absolute;border-radius:50%;background:#fff;animation:hx3Twinkle 3s ease-in-out infinite}
.hx3-layer{position:absolute;left:-3%;bottom:0;width:106%;transition:transform .5s cubic-bezier(.2,.8,.2,1);will-change:transform}
.hx3-layer svg{display:block;width:100%;height:auto}
.hx3-win{animation:hx3Twinkle 4s ease-in-out infinite}
.hx3-vig{position:absolute;inset:0;background:radial-gradient(120% 90% at 50% 40%,transparent 55%,rgba(3,5,18,.72) 100%)}
.hx3-sec>[class*="blob"],.hx3-sec>[class*="inset-0"],.hx3-sec>div[class*="absolute"][class*="rounded-full"]{display:none!important}
.lp header{animation:nxDrop .9s cubic-bezier(.16,1,.3,1) backwards;transition:transform .35s ease}
.lp header.nx-scrolled{transform:translateY(-4px)}
.lp header>div,.lp header>nav{border:2px solid transparent!important;background:linear-gradient(#fff,#fff) padding-box,linear-gradient(100deg,#22D3EE,#3B82F6,#8B5CF6,#EC4899,#22D3EE) border-box!important;background-size:auto,300% 100%!important;animation:nxFlow 7s linear infinite;box-shadow:0 12px 40px -14px rgba(99,102,241,.55)!important;transition:box-shadow .3s}
.lp header.nx-scrolled>div,.lp header.nx-scrolled>nav{box-shadow:0 20px 54px -14px rgba(59,130,246,.75)!important}
.lp header a[href^="#"]{position:relative;transition:background .25s,color .25s,transform .25s}
.lp header a[href^="#"]:hover{background:linear-gradient(100deg,rgba(34,211,238,.18),rgba(139,92,246,.2),rgba(236,72,153,.18))!important;color:#4338CA!important;transform:translateY(-2px)}
.lp header a[href^="#"]::after{content:"";position:absolute;left:50%;bottom:3px;width:0;height:2px;border-radius:2px;background:linear-gradient(90deg,#22D3EE,#8B5CF6,#EC4899);transform:translateX(-50%);transition:width .3s}
.lp header a[href^="#"]:hover::after{width:58%}
.lp header a[href="/login"]{transition:background .25s,color .25s,transform .25s}
.lp header a[href="/login"]:hover{background:rgba(99,102,241,.12)!important;color:#4338CA!important;transform:translateY(-2px)}
.lp header a[href="/register"],.lp header a[href$="/dashboard"]{position:relative;overflow:hidden;background:linear-gradient(120deg,#3B82F6,#8B5CF6 55%,#EC4899)!important;color:#fff!important;border:0!important;animation:nxPulse 2.4s ease-out infinite;transition:transform .25s}
.lp header a[href="/register"]:hover,.lp header a[href$="/dashboard"]:hover{transform:translateY(-2px) scale(1.05)}
.lp header a[href="/register"]::before,.lp header a[href$="/dashboard"]::before{content:"";position:absolute;top:0;bottom:0;left:0;width:40%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.55),transparent);transform:translateX(-140%) skewX(-18deg);animation:hx3Shine 3.2s ease-in-out infinite}
@media (prefers-reduced-motion:reduce){.hx3-rise,.hx3-up,.hx3-g,.hx3-pill,.hx3-track,.hx3-shine,.hx3-orb,.hx3-star,.hx3-win,.hx3-aur,.hx3-dot::after,.lp header,.lp header>div,.lp header>nav,.lp header a{animation:none!important}}
@keyframes hx4Spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
@keyframes hx4Shoot{0%{transform:translate(0,0) rotate(-28deg);opacity:0}4%{opacity:1}16%{transform:translate(-380px,200px) rotate(-28deg);opacity:0}100%{transform:translate(-380px,200px) rotate(-28deg);opacity:0}}
@keyframes hx4Bokeh{0%{transform:translateY(0) scale(.6);opacity:0}15%{opacity:.55}85%{opacity:.3}100%{transform:translateY(-110vh) scale(1.1);opacity:0}}
@keyframes hx4Fog{from{transform:translateX(-3%)}to{transform:translateX(3%)}}
@keyframes hx4Flick{0%,90%,100%{opacity:1}92%{opacity:.4}94%{opacity:1}96%{opacity:.55}98%{opacity:1}}
@keyframes hnPop{from{opacity:0;transform:translateX(40px) scale(.94)}to{opacity:1;transform:none}}
@keyframes hnTick{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
.hx3-photo{opacity:.42}
.hx4-rays{position:absolute;inset:-35%;background:conic-gradient(from 190deg at 72% -8%,transparent 0deg,rgba(139,92,246,.2) 12deg,transparent 28deg,rgba(34,211,238,.16) 48deg,transparent 66deg,rgba(236,72,153,.14) 92deg,transparent 118deg);will-change:transform;animation:hx4Spin 60s linear infinite}
.hx4-shoot{position:absolute;width:130px;height:2px;border-radius:2px;background:linear-gradient(270deg,transparent,#fff);opacity:0;animation:hx4Shoot 9s ease-in infinite}
.hx4-bokeh{position:absolute;bottom:-30px;border-radius:50%;filter:blur(2px);opacity:0;animation:hx4Bokeh 12s linear infinite}
.hx4-fog{position:absolute;left:-10%;width:120%;height:30%;pointer-events:none;filter:blur(22px);animation:hx4Fog 20s ease-in-out infinite alternate}
.hx4-fog-a{bottom:14%;background:radial-gradient(60% 100% at 50% 100%,rgba(99,102,241,.3),transparent 72%)}
.hx4-fog-b{bottom:2%;background:radial-gradient(60% 100% at 40% 100%,rgba(34,211,238,.22),transparent 72%);animation-duration:26s}
.hx4-floor{position:absolute;left:0;right:0;bottom:0;height:110px;background:linear-gradient(180deg,transparent,rgba(139,92,246,.22) 55%,rgba(34,211,238,.2))}
.hx4-floor::before{content:"";position:absolute;left:0;right:0;top:0;height:1px;background:linear-gradient(90deg,transparent,#22D3EE,#A855F7,#F472B6,transparent);opacity:.7}
.hx4-neon{animation:hx4Flick 6s linear infinite;filter:drop-shadow(0 0 6px #22D3EE)}
.hn-stage{width:100%;max-width:540px;margin-left:auto;position:relative}
.hn-wrap{position:relative;border-radius:30px;padding:26px 24px 20px;color:#fff;font-family:'Inter',system-ui,sans-serif;border:1.5px solid transparent;background:linear-gradient(160deg,rgba(26,30,84,.82),rgba(9,11,32,.9)) padding-box,linear-gradient(120deg,#22D3EE,#8B5CF6,#F472B6,#22D3EE) border-box;background-size:auto,300% 100%;animation:hx3Grad 8s linear infinite;box-shadow:0 40px 90px -28px rgba(99,102,241,.7),0 0 0 1px rgba(255,255,255,.04);backdrop-filter:blur(14px);transition:transform .25s ease-out;overflow:hidden;will-change:transform}
.hn-glow{position:absolute;width:280px;height:280px;border-radius:50%;right:-80px;top:-90px;background:radial-gradient(circle,rgba(139,92,246,.45),transparent 70%);animation:hx3Drift 12s ease-in-out infinite;pointer-events:none}
.hn-spark{position:absolute;width:3px;height:3px;border-radius:50%;background:#fff;box-shadow:0 0 8px 2px rgba(255,255,255,.7);animation:hx3Twinkle 3s ease-in-out infinite}
.hn-head{position:relative;display:flex;justify-content:space-between;align-items:flex-start;gap:14px}
.hn-eyebrow{display:flex;align-items:center;gap:9px;font-size:11px;font-weight:700;letter-spacing:.2em;text-transform:uppercase;color:#7DD3FC}
.hn-title{margin-top:8px;font-family:'Outfit','Inter',sans-serif;font-weight:800;font-size:clamp(24px,2.6vw,32px);line-height:1.1;letter-spacing:-.02em;color:#fff}
.hn-grad{background:linear-gradient(100deg,#22D3EE,#A78BFA 55%,#F472B6);-webkit-background-clip:text;background-clip:text;color:transparent}
.hn-moon{position:relative;flex:none;width:58px;height:58px;border-radius:50%;background:radial-gradient(circle at 34% 30%,#FFF9DB,#FDE68A 46%,#F9A8D4 100%);box-shadow:0 0 44px 10px rgba(253,230,138,.38),inset -9px -7px 14px rgba(236,72,153,.35);animation:hx3Drift 9s ease-in-out infinite}
.hn-moon::before{content:"";position:absolute;width:12px;height:12px;border-radius:50%;left:30%;top:26%;background:rgba(236,72,153,.18)}
.hn-moon::after{content:"";position:absolute;width:8px;height:8px;border-radius:50%;left:56%;top:56%;background:rgba(236,72,153,.16)}
.hn-clock{position:relative;display:flex;align-items:baseline;gap:10px;margin:18px 0 12px;padding-left:2px}
.hn-clock-t{font-family:'Outfit',sans-serif;font-weight:800;font-size:30px;letter-spacing:-.02em;color:#fff;animation:hnTick .5s cubic-bezier(.16,1,.3,1) both}
.hn-clock-l{font-size:11px;font-weight:600;letter-spacing:.16em;text-transform:uppercase;color:rgba(255,255,255,.45)}
.hn-feed{position:relative;display:flex;flex-direction:column;gap:10px;padding-left:22px}
.hn-rail{position:absolute;left:6px;top:8px;bottom:8px;width:2px;border-radius:2px;background:rgba(255,255,255,.12)}
.hn-rail-fill{position:absolute;left:0;top:0;width:100%;border-radius:2px;background:linear-gradient(180deg,#22D3EE,#A78BFA,#F472B6);box-shadow:0 0 10px rgba(167,139,250,.8);transition:height .7s cubic-bezier(.2,.8,.2,1)}
.hn-card{position:relative;display:flex;align-items:center;gap:13px;padding:11px 14px 11px 11px;border-radius:18px;background:rgba(255,255,255,.055);border:1px solid rgba(255,255,255,.1);animation:hnPop .7s cubic-bezier(.16,1,.3,1) backwards;transition:transform .45s cubic-bezier(.2,.8,.2,1),background .45s,border-color .45s,box-shadow .45s}
.hn-card.is-on{transform:translateX(8px) scale(1.025);background:linear-gradient(100deg,rgba(255,255,255,.12),rgba(255,255,255,.05));border-color:var(--c1);box-shadow:0 16px 36px -14px var(--c1),inset 0 0 0 1px rgba(255,255,255,.05)}
.hn-dotr{position:absolute;left:-21px;top:50%;width:10px;height:10px;margin-top:-5px;border-radius:50%;background:#0B0E2A;border:2px solid rgba(255,255,255,.3);transition:background .4s,border-color .4s,box-shadow .4s}
.hn-card.is-on .hn-dotr{background:var(--c1);border-color:var(--c1);box-shadow:0 0 12px var(--c1)}
.hn-chip{flex:none;width:44px;height:44px;border-radius:14px;display:flex;align-items:center;justify-content:center;font-size:22px;color:#0B0E2A;background:linear-gradient(135deg,var(--c1),var(--c2));box-shadow:0 10px 22px -10px var(--c1)}
.hn-tx{display:flex;flex-direction:column;min-width:0;line-height:1.25}
.hn-time{font-size:10.5px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:rgba(255,255,255,.45)}
.hn-tx b{font-family:'Outfit',sans-serif;font-size:16.5px;font-weight:700;color:#fff}
.hn-tx small{font-size:12.5px;color:rgba(255,255,255,.62)}
.hn-ok{margin-left:auto;font-size:20px;color:rgba(255,255,255,.2);transition:color .4s,transform .4s}
.hn-card.is-on .hn-ok{color:var(--c1);transform:scale(1.15)}
.hn-foot{display:flex;align-items:center;justify-content:space-between;margin-top:16px;font-size:12px;font-weight:600;color:rgba(255,255,255,.5)}
.hn-dots{display:inline-flex;gap:6px}
.hn-dots i{width:6px;height:6px;border-radius:6px;background:rgba(255,255,255,.22);transition:width .4s,background .4s}
.hn-dots i.on{width:22px;background:linear-gradient(90deg,#22D3EE,#F472B6)}
@media (prefers-reduced-motion:reduce){.hn-wrap,.hn-glow,.hn-moon,.hn-card,.hn-spark,.hn-clock-t,.hx4-shoot,.hx4-bokeh,.hx4-rays,.hx4-neon,.hx4-fog{animation:none!important}}
.hn-feed{gap:8px}
.hn-card{padding:9px 14px 9px 10px}
.hn-chip{width:40px;height:40px;font-size:20px;border-radius:12px}
.hn-tx b{font-size:15.5px}
.hn-tx small{font-size:12px}
.hn-time{color:var(--c1);opacity:.95}
.ms-sec{position:relative;overflow:hidden;padding:104px 0;background:linear-gradient(180deg,#070A1A 0%,#0C1030 55%,#070A1A 100%);color:#fff;font-family:'Inter',system-ui,sans-serif}
.ms-bg{position:absolute;inset:0;pointer-events:none}
.ms-orb{position:absolute;border-radius:50%;filter:blur(80px);animation:hx3Drift 16s ease-in-out infinite}
.ms-wrap{position:relative;max-width:1200px;margin:0 auto;padding:0 24px}
.ms-pill{display:inline-flex;align-items:center;gap:8px;padding:7px 16px;border-radius:999px;font-size:12px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:#7DD3FC;border:1px solid rgba(125,211,252,.35);background:rgba(125,211,252,.08)}
.ms-title{margin-top:18px;font-family:'Outfit','Inter',sans-serif!important;font-weight:800;font-size:clamp(34px,5vw,58px);line-height:1.04;letter-spacing:-.035em;max-width:760px;color:#fff}
.ms-grad{background:linear-gradient(100deg,#22D3EE,#A78BFA 50%,#F472B6);background-size:200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:hx3Grad 6s ease-in-out infinite}
.ms-sub{margin-top:14px;max-width:520px;color:rgba(255,255,255,.62);font-size:17px;line-height:1.6}
.ms-bar{margin-top:36px;display:flex;flex-wrap:wrap;gap:16px 24px;align-items:center;justify-content:space-between}
.ms-seg{position:relative;display:inline-grid;grid-template-columns:1fr 1fr;padding:5px;border-radius:999px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.12)}
.ms-seg button{position:relative;z-index:1;padding:10px 24px;border-radius:999px;font-weight:700;font-size:14px;color:rgba(255,255,255,.65);transition:color .3s;background:none;border:0;cursor:pointer;white-space:nowrap}
.ms-seg button.on{color:#fff}
.ms-thumb{position:absolute;top:5px;bottom:5px;left:5px;width:calc(50% - 5px);border-radius:999px;background:linear-gradient(120deg,#3B82F6,#8B5CF6 55%,#EC4899);box-shadow:0 10px 24px -8px rgba(139,92,246,.8);transition:transform .45s cubic-bezier(.2,.8,.2,1)}
.ms-seg[data-m="special"] .ms-thumb{transform:translateX(100%)}
.ms-days{display:flex;flex-wrap:wrap;gap:8px}
.ms-day{position:relative;min-width:54px;padding:9px 14px;border-radius:14px;font-weight:700;font-size:13px;color:rgba(255,255,255,.7);background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);cursor:pointer;transition:transform .25s,background .25s,color .25s,border-color .25s}
.ms-day:hover{transform:translateY(-2px);border-color:rgba(255,255,255,.3)}
.ms-day.on{color:#0B0E2A;background:linear-gradient(120deg,#22D3EE,#A78BFA);border-color:transparent;box-shadow:0 10px 22px -10px #22D3EE}
.ms-day i{position:absolute;top:5px;right:6px;width:6px;height:6px;border-radius:50%;background:#F472B6;box-shadow:0 0 8px #F472B6}
.ms-grid{margin-top:28px;display:grid;gap:16px;grid-template-columns:repeat(4,1fr)}
.ms-grid-s{grid-template-columns:repeat(2,1fr)}
@media(max-width:1020px){.ms-grid{grid-template-columns:repeat(2,1fr)}}
@media(max-width:620px){.ms-grid,.ms-grid-s{grid-template-columns:1fr}.ms-sec{padding:76px 0}}
.ms-card{position:relative;padding:20px 20px 18px;border-radius:24px;background:linear-gradient(160deg,rgba(255,255,255,.08),rgba(255,255,255,.025));border:1px solid rgba(255,255,255,.1);animation:hnPop .7s cubic-bezier(.16,1,.3,1) backwards;transition:transform .3s cubic-bezier(.2,.8,.2,1),border-color .3s,box-shadow .3s;overflow:hidden}
.ms-card::before{content:"";position:absolute;left:0;right:0;top:0;height:3px;background:linear-gradient(90deg,var(--c1),var(--c2))}
.ms-card:hover{transform:translateY(-6px);border-color:var(--c1);box-shadow:0 24px 50px -22px var(--c1)}
.ms-card.live{border-color:var(--c1);box-shadow:0 0 0 1px var(--c1),0 24px 60px -24px var(--c1)}
.ms-card-h{display:flex;align-items:center;gap:12px;margin-bottom:14px;position:relative}
.ms-card-h b{display:block;font-family:'Outfit',sans-serif;font-size:19px;font-weight:700;color:#fff}
.ms-card-h small{display:block;font-size:12px;color:rgba(255,255,255,.5);margin-top:2px}
.ms-ico{flex:none;width:44px;height:44px;border-radius:14px;display:flex;align-items:center;justify-content:center;font-size:22px;color:#0B0E2A;background:linear-gradient(135deg,var(--c1),var(--c2));box-shadow:0 10px 22px -10px var(--c1)}
.ms-card ul{display:flex;flex-direction:column;gap:8px}
.ms-card li{position:relative;padding-left:18px;font-size:14.5px;color:rgba(255,255,255,.82)}
.ms-card li::before{content:"";position:absolute;left:0;top:.55em;width:7px;height:7px;border-radius:50%;background:linear-gradient(135deg,var(--c1),var(--c2))}
.ms-live{margin-left:auto;display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:999px;font-size:10.5px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#0B0E2A;background:var(--c1)}
.ms-live i{width:7px;height:7px;border-radius:50%;background:#0B0E2A;animation:hx3Twinkle 1.2s ease-in-out infinite}
.ms-next{margin-left:auto;padding:4px 10px;border-radius:999px;font-size:10.5px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--c1);border:1px solid var(--c1)}
.ms-spec{padding-top:26px}
.ms-tag{position:absolute;top:14px;right:16px;padding:3px 10px;border-radius:999px;font-size:10.5px;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:var(--c1);border:1px dashed var(--c1);transform:rotate(2deg)}
.ms-note{margin-top:26px;font-size:12.5px;color:rgba(255,255,255,.4)}
@media (prefers-reduced-motion:reduce){.ms-card,.ms-orb,.ms-grad,.ms-live i{animation:none!important}}`;

const SLOGANS = ["Chai first, problems later", "Rent paid. Peace unlocked.", "Warden said yes", "Wifi connected, life sorted", "Late night snack club", "No more chasing the warden"];
const WORDS = ["sorted.", "organised.", "paid up.", "stress-free.", "chai-ready."];
const NIGHT = [
  { t: "9:02 PM", h: "Room approved", s: "Billing starts today", i: <MdMeetingRoom />, bg: "#7DF9C1", st: { left: "5%", top: "20%" }, r: -4 },
  { t: "10:15 PM", h: "Rent paid", s: "PAID stamp on receipt", i: <MdReceiptLong />, bg: "#FFC93C", st: { right: "5%", top: "34%" }, r: 3 },
  { t: "11:30 PM", h: "Chai break", s: "Snack club is open", i: <MdLocalCafe />, bg: "#fff", st: { left: "8%", top: "50%" }, r: 2 },
  { t: "12:10 AM", h: "WiFi fixed", s: "Complaint resolved", i: <MdWifi />, bg: "#FF6A3D", light: true, st: { right: "6%", top: "65%" }, r: -3 },
  { t: "1:00 AM", h: "Mom visits Sunday", s: "Visitor pre-approved", i: <MdGroups />, bg: "#7DF9C1", st: { left: "14%", top: "80%" }, r: 3 },
];
const FEATURES = [
  { icon: <MdMeetingRoom />, name: "Book a room", title: "Find your room, send one request.", text: "Browse rooms with real photos, rent and facilities, then request the one you like.", points: ["Real photos uploaded by the warden", "Rent and facilities upfront", "KYC sent safely with your request"], bg: "#7DF9C1" },
  { icon: <MdReceiptLong />, name: "Pay rent", title: "Pay in seconds, keep every receipt.", text: "Rent bills itself every month from your allotment date. Pay online, download a stamped receipt.", points: ["Late fee shown clearly, no surprises", "Branded PDF receipt with hostel stamp", "Warden is told the moment you pay"], bg: "#FFC93C" },
  { icon: <MdReport />, name: "Complaints", title: "Raise it once. Track it till fixed.", text: "Tell the warden what is wrong and watch it move from pending to resolved.", points: ["Pick a category and describe it", "Live status updates", "Notification when it is resolved"], bg: "#FF6A3D", light: true },
  { icon: <MdGroups />, name: "Visitors", title: "Family visits, sorted before they arrive.", text: "Add your visitor's details and date. The warden approves or declines with a note.", points: ["Only you see your visitors", "Approval before the visit", "Clear note from the warden"], bg: "#fff" },
  { icon: <MdSecurity />, name: "Safe and private", title: "Verified accounts, private documents.", text: "Every student verifies their email, and KYC documents stay visible only to the warden.", points: ["Email code verification", "Aadhar images are never public", "Continue with Google, no password"], bg: "#7DF9C1" },
  // HC-FX-FEATURES
  { icon: <FxMess />, name: "Mess", title: "Hostel food, one tap away.", text: "See the weekly menu with weekend and festival specials, and join the mess whenever you want. The fee is added to your rent, charged by the day.", points: ["Optional, join or leave any time", "Menu for every day of the week", "Fee added to your rent bill"], bg: "#FFC93C" },
  { icon: <FxLeave />, name: "Leave and gate", title: "Ask for leave, get a gate pass.", text: "Send your dates and reason. When the warden approves, you get a stamped pass card with a unique code to show at the gate.", points: ["Dates, reason and destination", "Stamped digital pass with code", "Exit and return recorded at the gate"], bg: "#9AD7FF" }
];
const STICKERS = [
  { t: "Chai first, problems later.", s: "Complaints? We log them for you.", i: <MdLocalCafe />, bg: "#FFC93C" },
  { t: "Rent paid. Peace unlocked.", s: "Receipt downloaded in two taps.", i: <MdReceiptLong />, bg: "#7DF9C1" },
  { t: "Warden said yes.", s: "Room request approved.", i: <MdCheckCircle />, bg: "#fff" },
  { t: "Wifi connected, life sorted.", s: "One less thing to worry about.", i: <MdWifi />, bg: "#FF6A3D", light: true },
  { t: "Late night snack club.", s: "Mess timings and notices, all here.", i: <MdRestaurant />, bg: "#0F1F1C", light: true },
  { t: "Mom visits? Pre-approved.", s: "No gate drama, promise.", i: <MdGroups />, bg: "#7DF9C1" },
  { t: "No more chasing the warden.", s: "Everything from your phone.", i: <MdSmartphone />, bg: "#FFC93C" },
  { t: "Sleep. Repeat. Pay rent.", s: "We handle the rest.", i: <MdBedtime />, bg: "#fff" },
];
const STEPS = [
  { icon: <MdPersonAdd />, t: "Sign up", d: "Pick your hostel and create an account", x: 10, y: 30 },
  { icon: <MdMarkEmailRead />, t: "Verify email", d: "Confirm with a one-time code", x: 30, y: 70 },
  { icon: <MdMeetingRoom />, t: "Pick a room", d: "Send a request with your KYC", x: 50, y: 30 },
  { icon: <MdVerifiedUser />, t: "Get approved", d: "The warden reviews and allots", x: 70, y: 70 },
  { icon: <MdReceiptLong />, t: "Move in and pay", d: "Pay rent online, keep receipts", x: 90, y: 30 },
];
const FLOW = "M100 90 C200 90 200 210 300 210 C400 210 400 90 500 90 C600 90 600 210 700 210 C800 210 800 90 900 90";

function Reveal({ children, delay = 0, className = "", style }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add("in"); io.disconnect(); } }, { threshold: 0.12 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <div ref={ref} className={"rv " + className} style={{ transitionDelay: delay + "ms", ...style }}>{children}</div>;
}

function Count({ to }) {
  const ref = useRef(null);
  const [v, setV] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el || !to) return;
    let raf;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const tick = (t) => { const p = Math.min(1, (t - t0) / 1300); setV(Math.round(to * (1 - Math.pow(1 - p, 3)))); if (p < 1) raf = requestAnimationFrame(tick); };
      raf = requestAnimationFrame(tick);
    });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [to]);
  return <span ref={ref}>{v.toLocaleString("en-IN")}</span>;
}

function Mag({ children }) {
  const ref = useRef(null);
  const mv = (e) => { const el = ref.current; if (!el) return; const r = el.getBoundingClientRect(); el.style.transform = "translate(" + (e.clientX - r.left - r.width / 2) * 0.18 + "px," + (e.clientY - r.top - r.height / 2) * 0.25 + "px)"; };
  return <span ref={ref} onMouseMove={mv} onMouseLeave={() => { if (ref.current) ref.current.style.transform = "none"; }} className="inline-block" style={{ transition: "transform .2s ease-out" }}>{children}</span>;
}

function RotWord() {
  const [i, setI] = useState(0);
  useEffect(() => { const t = setInterval(() => setI((x) => (x + 1) % WORDS.length), 2200); return () => clearInterval(t); }, []);
  return <span className="inline-block align-bottom overflow-hidden" style={{ height: "1.2em" }}><span key={i} className="lp-word lp-a inline-block text-[#7DF9C1]" style={{ fontSize: "1.12em" }}>{WORDS[i]}</span></span>;
}

function Night() {
  return <HeroNight />;
}

const Logo = ({ size = 34 }) => (
  <svg width={size} height={size} viewBox="0 0 44 44" aria-hidden="true">
    <rect width="44" height="44" rx="13" fill="#7DF9C1" />
    <path d="M11 21.5 22 12l11 9.5V32a1 1 0 0 1-1 1H12a1 1 0 0 1-1-1V21.5Z" fill={INK} />
    <circle cx="22" cy="23" r="3.2" fill="#7DF9C1" /><rect x="21" y="25" width="2" height="5" rx="1" fill="#7DF9C1" />
  </svg>
);

﻿﻿const COORDS = {
  indore: [22.72, 75.86], bhopal: [23.26, 77.41], ujjain: [23.18, 75.78], gwalior: [26.22, 78.18], jabalpur: [23.18, 79.95],
  delhi: [28.61, 77.21], mumbai: [19.08, 72.88], pune: [18.52, 73.86], jaipur: [26.91, 75.79], kota: [25.18, 75.83],
  nagpur: [21.15, 79.09], ahmedabad: [23.02, 72.57], lucknow: [26.85, 80.95], hyderabad: [17.38, 78.48],
  bangalore: [12.97, 77.59], chennai: [13.08, 80.27], kolkata: [22.57, 88.36],
};

function Tilt({ children, className = "", style }) {
  const ref = useRef(null);
  const mv = (e) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    el.style.transform = "perspective(700px) rotateY(" + (x - 0.5) * 14 + "deg) rotateX(" + (0.5 - y) * 14 + "deg) translateY(-4px)";
    el.style.setProperty("--gx", x * 100 + "%");
    el.style.setProperty("--gy", y * 100 + "%");
  };
  return (
    <div ref={ref} onMouseMove={mv} onMouseLeave={() => { if (ref.current) ref.current.style.transform = "none"; }} className={"lp-tilt relative overflow-hidden " + className} style={{ transition: "transform .2s ease-out", ...style }}>
      {children}
      <span className="lp-glare pointer-events-none absolute inset-0" />
    </div>
  );
}

function FillBar({ pct, color = INK, height = 12 }) {
  const ref = useRef(null);
  const [w, setW] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setW(pct); io.disconnect(); } }, { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, [pct]);
  return (
    <div ref={ref} className="relative rounded-full bg-white overflow-hidden" style={{ height, border: "2px solid " + INK }}>
      <div className="h-full rounded-full relative overflow-hidden" style={{ width: w + "%", background: color, transition: "width 1.3s cubic-bezier(.2,.8,.2,1)" }}>
        <span className="lp-shine absolute inset-y-0 w-1/4 bg-white/40" />
      </div>
    </div>
  );
}

const HX3_WORDS = [
  [{ w: "Hostels,", d: 150 }, { w: "Simplified.", d: 260 }],
  [{ w: "Life,", d: 400 }, { w: "Amplified.", d: 510 }],
];
const HX3_TAGS = [
  { icon: MdMeetingRoom, t: "Room booking", c: "#22D3EE" },
  { icon: MdReceiptLong, t: "Rent slips", c: "#FBBF24" },
  { icon: MdReport, t: "Complaints", c: "#F472B6" },
  { icon: MdGroups, t: "Visitor passes", c: "#A78BFA" },
  { icon: MdSmartphone, t: "Live notices", c: "#60A5FA" },
  { icon: MdSecurity, t: "Private KYC", c: "#4ADE80" },
];
const HX3_GLOW = ["#22D3EE", "#F472B6", "#FBBF24", "#A78BFA"];

const hx3Hash = (n) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const hx3Build = (seed, minW, maxW, minH, maxH) => {
  const out = [];
  let x = -30;
  let i = 0;
  while (x < 1470) {
    const w = Math.round(minW + hx3Hash(seed + i * 3.1) * (maxW - minW));
    const h = Math.round(minH + hx3Hash(seed + i * 5.7) * (maxH - minH));
    out.push({ x, w, h, i });
    x += w + 6 + Math.round(hx3Hash(seed + i * 9.3) * 10);
    i++;
  }
  return out;
};
const HX3_FAR = hx3Build(11, 50, 96, 90, 210);
const HX3_NEAR = hx3Build(47, 64, 120, 60, 150);
const HX3_STARS = Array.from({ length: 44 }, (_, i) => ({
  l: hx3Hash(i * 2.3) * 100,
  t: hx3Hash(i * 7.9) * 55,
  s: 1 + hx3Hash(i * 3.3) * 1.8,
  dl: hx3Hash(i * 1.7) * 4,
}));

const HX4_FAR = hx3Build(23, 54, 100, 120, 260);
const HX4_MID = hx3Build(61, 60, 112, 90, 200);
const HX4_NEAR = hx3Build(97, 70, 126, 60, 150);
const HX4_COL = ["#22D3EE", "#F472B6", "#FBBF24", "#A78BFA", "#60A5FA"];
const HX4_BOKEH = Array.from({ length: 22 }, (_, i) => ({
  l: hx3Hash(i * 4.1 + 2) * 100,
  s: 5 + hx3Hash(i * 6.3) * 14,
  d: 9 + hx3Hash(i * 2.9) * 11,
  dl: -hx3Hash(i * 8.7) * 16,
  c: HX4_COL[i % HX4_COL.length],
}));
const hx4Px = (a, b) => "translate3d(calc(var(--mx,0) * " + a + "px), calc(var(--my,0) * " + b + "px), 0)";

function Hx4City({ blds, top, bottom, seed, glow, sign }) {
  const gid = "hx4g" + seed;
  const fid = "hx4f" + seed;
  const wins = [];
  blds.forEach((b) => {
    const y = 380 - b.h;
    const cols = Math.max(1, Math.floor((b.w - 14) / 16));
    const rows = Math.max(1, Math.floor((b.h - 20) / 24));
    for (let c = 0; c < cols; c++) {
      for (let r = 0; r < rows; r++) {
        const hv = hx3Hash(seed + b.i * 101 + c * 7 + r * 13);
        if (hv > 0.62) {
          wins.push(
            <rect
              key={b.i + "-" + c + "-" + r}
              className={hv > 0.82 ? "hx3-win" : undefined}
              x={b.x + 9 + c * 16}
              y={y + 12 + r * 24}
              width="8"
              height="12"
              rx="1.5"
              fill={HX4_COL[Math.floor(hv * 1000) % HX4_COL.length]}
              opacity={0.55 + hv * 0.4}
              style={hv > 0.82 ? { animationDelay: ((hv * 40) % 5).toFixed(2) + "s" } : undefined}
            />
          );
        }
      }
    }
  });
  const sb = sign ? blds.find((b) => b.x > 760 && b.w >= 88) : null;
  return (
    <svg viewBox="0 0 1440 380" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={top} />
          <stop offset="100%" stopColor={bottom} />
        </linearGradient>
        <filter id={fid} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2.2" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      {blds.map((b) => {
        const y = 380 - b.h;
        return (
          <g key={b.i}>
            <rect x={b.x} y={y} width={b.w} height={b.h} fill={"url(#" + gid + ")"} />
            <rect x={b.x} y={y} width={b.w} height="2" fill="rgba(255,255,255,.22)" />
            {b.i % 4 === 0 && <rect x={b.x + b.w / 2 - 3} y={y - 16} width="6" height="16" fill={top} />}
            {b.i % 4 === 0 && <circle className="hx3-win" cx={b.x + b.w / 2} cy={y - 18} r="2.4" fill="#F472B6" />}
          </g>
        );
      })}
      <g filter={glow ? "url(#" + fid + ")" : undefined}>{wins}</g>
      {sb && (
        <g className="hx4-neon" transform={"translate(" + (sb.x + sb.w / 2) + " " + (380 - sb.h - 34) + ")"}>
          <rect x="-62" y="-14" width="124" height="28" rx="14" fill="rgba(7,10,26,.85)" stroke="#22D3EE" strokeWidth="2" />
          <text x="0" y="5" textAnchor="middle" fontSize="13" fontWeight="800" letterSpacing="3" fill="#22D3EE" style={{ fontFamily: "Outfit, sans-serif" }}>
            HOSTELCLOUD
          </text>
          <line x1="-30" y1="14" x2="-30" y2="30" stroke="#22D3EE" strokeWidth="1.5" opacity=".6" />
          <line x1="30" y1="14" x2="30" y2="30" stroke="#22D3EE" strokeWidth="1.5" opacity=".6" />
        </g>
      )}
      <rect x="-40" y="378" width="1520" height="4" fill={bottom} />
    </svg>
  );
}

function HeroBackdrop() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches)) return undefined;
    let raf = 0;
    const onMove = (e) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        el.style.setProperty("--mx", (e.clientX / window.innerWidth - 0.5).toFixed(3));
        el.style.setProperty("--my", (e.clientY / window.innerHeight - 0.5).toFixed(3));
      });
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => {
      window.removeEventListener("mousemove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div ref={ref} className="hx3-bg" aria-hidden="true">
      <div className="hx3-photo" />
      <div className="hx3-aur" />
      <div className="hx4-rays" />
      <div className="hx3-grid" />
      <div className="hx3-orb" style={{ width: 340, height: 340, left: "-6%", top: "8%", background: "rgba(34,211,238,.28)" }} />
      <div className="hx3-orb" style={{ width: 320, height: 320, right: "4%", top: "-6%", background: "rgba(139,92,246,.34)", animationDelay: "-5s" }} />
      <div className="hx3-orb" style={{ width: 280, height: 280, right: "30%", bottom: "4%", background: "rgba(236,72,153,.26)", animationDelay: "-9s" }} />
      {HX3_STARS.map((s, i) => (
        <span key={i} className="hx3-star" style={{ left: s.l + "%", top: s.t + "%", width: s.s, height: s.s, animationDelay: s.dl.toFixed(2) + "s" }} />
      ))}
      <span className="hx4-shoot" style={{ top: "10%", left: "70%" }} />
      <span className="hx4-shoot" style={{ top: "24%", left: "42%", animationDelay: "-6s" }} />
      {HX4_BOKEH.map((b, i) => (
        <span
          key={i}
          className="hx4-bokeh"
          style={{ left: b.l + "%", width: b.s, height: b.s, background: b.c, animationDuration: b.d + "s", animationDelay: b.dl.toFixed(2) + "s" }}
        />
      ))}
      <div className="hx3-layer" style={{ opacity: 0.7, transform: hx4Px(-10, -4) }}>
        <Hx4City blds={HX4_FAR} top="#232A78" bottom="#0E1235" seed={23} glow={false} />
      </div>
      <div className="hx4-fog hx4-fog-a" />
      <div className="hx3-layer" style={{ opacity: 0.92, transform: hx4Px(-20, -7) }}>
        <Hx4City blds={HX4_MID} top="#171C55" bottom="#0A0D2A" seed={61} glow={false} />
      </div>
      <div className="hx4-fog hx4-fog-b" />
      <div className="hx3-layer" style={{ transform: hx4Px(-34, -12) }}>
        <Hx4City blds={HX4_NEAR} top="#0E1236" bottom="#05071A" seed={97} glow={true} sign={true} />
      </div>
      <div className="hx4-floor" />
      <div className="hx3-vig" />
    </div>
  );
}

const HN_FEED = [
  { tag: "Rooms", t: "Room approved", s: "Billing starts today", icon: MdMeetingRoom, c1: "#22D3EE", c2: "#3B82F6" },
  { tag: "Rent", t: "Rent paid", s: "PAID stamp on receipt", icon: MdReceiptLong, c1: "#FBBF24", c2: "#F59E0B" },
  { tag: "Mess", t: "Sunday special is up", s: "Chole bhature and jalebi", icon: MdRestaurantMenu, c1: "#FB923C", c2: "#F43F5E" },
  { tag: "Leave", t: "Leave approved", s: "Weekend at home, warden said yes", icon: MdEventAvailable, c1: "#A78BFA", c2: "#8B5CF6" },
  { tag: "Gate", t: "Gate pass ready", s: "Out till 9:30 PM, no register", icon: MdExitToApp, c1: "#4ADE80", c2: "#22D3EE" },
  { tag: "Complaints", t: "WiFi fixed", s: "Complaint resolved", icon: MdWifi, c1: "#F472B6", c2: "#EC4899" },
  { tag: "Visitors", t: "Mom visits Sunday", s: "Visitor pre-approved", icon: MdGroups, c1: "#60A5FA", c2: "#3B82F6" },
];

function HeroNight() {
  const [on, setOn] = useState(0);
  const box = useRef(null);
  useEffect(() => {
    const id = setInterval(() => setOn((n) => (n + 1) % HN_FEED.length), 2100);
    return () => clearInterval(id);
  }, []);
  const move = (e) => {
    const el = box.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = "perspective(1100px) rotateY(" + (x * 7).toFixed(2) + "deg) rotateX(" + (-y * 7).toFixed(2) + "deg)";
  };
  const leave = () => {
    if (box.current) box.current.style.transform = "";
  };

  return (
    <div className="hn-stage hx3-rise" style={{ animationDelay: "300ms" }}>
      <div ref={box} className="hn-wrap" onMouseMove={move} onMouseLeave={leave}>
        <div className="hn-glow" />
        <span className="hn-spark" style={{ top: "12%", left: "8%" }} />
        <span className="hn-spark" style={{ top: "30%", right: "14%", animationDelay: "-1.2s" }} />
        <span className="hn-spark" style={{ bottom: "22%", left: "20%", animationDelay: "-2.4s" }} />

        <div className="hn-head">
          <div style={{ minWidth: 0 }}>
            <p className="hn-eyebrow"><span className="hx3-dot" /> Live &middot; everything in one app</p>
            <h3 className="hn-title">
              Your hostel, <span className="hn-grad">all in the cloud</span>
            </h3>
          </div>
          <div className="hn-moon" />
        </div>

        <div className="hn-feed" style={{ marginTop: 20 }}>
          <span className="hn-rail">
            <span className="hn-rail-fill" style={{ height: ((on + 1) / HN_FEED.length) * 100 + "%" }} />
          </span>
          {HN_FEED.map((it, i) => {
            const Ic = it.icon;
            return (
              <div
                key={it.t}
                className={"hn-card" + (i === on ? " is-on" : "")}
                style={{ "--c1": it.c1, "--c2": it.c2, animationDelay: 450 + i * 150 + "ms", marginLeft: i % 2 ? 22 : 0 }}
              >
                <span className="hn-dotr" />
                <span className="hn-chip"><Ic /></span>
                <div className="hn-tx">
                  <span className="hn-time">{it.tag}</span>
                  <b>{it.t}</b>
                  <small>{it.s}</small>
                </div>
                <span className="hn-ok"><MdCheckCircle /></span>
              </div>
            );
          })}
        </div>

        <div className="hn-foot">
          <span>{on + 1} of {HN_FEED.length} features, one app</span>
          <span className="hn-dots">
            {HN_FEED.map((_, i) => (
              <i key={i} className={i === on ? "on" : ""} />
            ))}
          </span>
        </div>
      </div>
    </div>
  );
}

const MS_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const MS_MEALS = [
  { k: "Breakfast", time: "7:30 - 9:30 AM", from: 7.5, to: 9.5, icon: MdWbSunny, c1: "#FBBF24", c2: "#F59E0B" },
  { k: "Lunch", time: "12:30 - 2:30 PM", from: 12.5, to: 14.5, icon: MdRestaurant, c1: "#22D3EE", c2: "#3B82F6" },
  { k: "Snacks", time: "5:00 - 6:00 PM", from: 17, to: 18, icon: MdFastfood, c1: "#F472B6", c2: "#EC4899" },
  { k: "Dinner", time: "8:00 - 10:00 PM", from: 20, to: 22, icon: MdBedtime, c1: "#A78BFA", c2: "#8B5CF6" },
];
const MS_MENU = [
  [["Indori poha", "Sev and jalebi", "Tea or milk"], ["Dal fry", "Jeera rice", "Aloo gobhi", "Roti", "Salad"], ["Samosa", "Green chutney", "Chai"], ["Mix veg", "Dal tadka", "Rice", "Roti", "Papad"]],
  [["Aloo paratha", "Curd", "Pickle", "Tea or milk"], ["Rajma masala", "Steamed rice", "Roti", "Onion salad"], ["Veg sandwich", "Ketchup", "Chai"], ["Kadhi pakoda", "Aloo jeera", "Rice", "Roti"]],
  [["Idli", "Sambar", "Coconut chutney", "Filter coffee"], ["Chole", "Jeera rice", "Roti", "Boondi raita"], ["Sev puri", "Chai"], ["Lauki kofta", "Dal", "Rice", "Roti"]],
  [["Upma", "Banana", "Tea or milk"], ["Dal makhani", "Jeera rice", "Bhindi fry", "Roti"], ["Masala maggi", "Chai"], ["Matar paneer", "Dal", "Rice", "Roti"]],
  [["Puri bhaji", "Pickle", "Tea or milk"], ["Veg pulao", "Dal", "Raita", "Salad"], ["Mix pakoda", "Chai"], ["Aloo matar", "Dal tadka", "Rice", "Roti", "Gulab jamun"]],
  [["Methi thepla", "Curd", "Pickle", "Tea or milk"], ["Veg biryani", "Raita", "Mix veg", "Papad"], ["Corn chaat", "Chai"], ["Pav bhaji", "Jeera rice", "Salad", "Buttermilk"]],
  [["Chole bhature", "Lassi", "Fruit bowl"], ["Special thali", "Paneer", "Dal", "Pulao", "Roti", "Sweet"], ["Cold coffee", "Cookies"], ["Khichdi", "Kadhi", "Papad", "Pickle"]],
];
const MS_SPECIAL = [
  { icon: MdCelebration, tag: "Every Sunday", name: "Sunday Brunch", sub: "10:30 AM, the lazy-morning feast", items: ["Chole bhature", "Hot jalebi", "Sweet lassi", "Fresh fruit bowl"], c1: "#FBBF24", c2: "#F59E0B" },
  { icon: MdRestaurantMenu, tag: "Festivals", name: "Festival Thali", sub: "Diwali, Holi, Navratri and more", items: ["Paneer lababdar", "Puran poli", "Gujiya", "Malpua", "Pulao and roti"], c1: "#F472B6", c2: "#EC4899" },
  { icon: MdRestaurant, tag: "Once a month", name: "Dal Bafla Night", sub: "Indore style, 8:30 PM", items: ["Dal bafla", "Churma", "Garlic chutney", "Kadhi"], c1: "#22D3EE", c2: "#3B82F6" },
  { icon: MdLocalCafe, tag: "Exam weeks", name: "Midnight Snacks", sub: "11:00 PM, study fuel", items: ["Masala maggi", "Cold coffee", "Grilled sandwich", "Fruit cups"], c1: "#A78BFA", c2: "#8B5CF6" },
];
const msNow = () => {
  const d = new Date();
  return { day: (d.getDay() + 6) % 7, h: d.getHours() + d.getMinutes() / 60 };
};

function MessSection() {
  const [now, setNow] = useState(msNow());
  const [mode, setMode] = useState("daily");
  const [day, setDay] = useState(msNow().day);
  useEffect(() => {
    const id = setInterval(() => setNow(msNow()), 60000);
    return () => clearInterval(id);
  }, []);
  const isToday = day === now.day;
  const serving = isToday ? MS_MEALS.findIndex((m) => now.h >= m.from && now.h < m.to) : -1;
  const next = isToday && serving < 0 ? MS_MEALS.findIndex((m) => now.h < m.from) : -1;

  return (
    <section id="mess" className="ms-sec">
      <div className="ms-bg" aria-hidden="true">
        <div className="ms-orb" style={{ width: 380, height: 380, left: "-6%", top: "4%", background: "rgba(34,211,238,.2)" }} />
        <div className="ms-orb" style={{ width: 340, height: 340, right: "-4%", top: "30%", background: "rgba(139,92,246,.26)", animationDelay: "-6s" }} />
        <div className="ms-orb" style={{ width: 300, height: 300, left: "30%", bottom: "-8%", background: "rgba(236,72,153,.18)", animationDelay: "-11s" }} />
      </div>
      <div className="ms-wrap">
        <span className="ms-pill"><MdRestaurantMenu /> Hostel mess</span>
        <h2 className="ms-title">Good food, <span className="ms-grad">zero guesswork.</span></h2>
        <p className="ms-sub">Today's menu, the weekly plan and the special days, all one tap away.</p>

        <div className="ms-bar">
          <div className="ms-seg" data-m={mode}>
            <span className="ms-thumb" />
            <button type="button" className={mode === "daily" ? "on" : ""} onClick={() => setMode("daily")}>Daily menu</button>
            <button type="button" className={mode === "special" ? "on" : ""} onClick={() => setMode("special")}>Special menu</button>
          </div>
          {mode === "daily" && (
            <div className="ms-days">
              {MS_DAYS.map((d, i) => (
                <button key={d} type="button" className={"ms-day" + (i === day ? " on" : "")} onClick={() => setDay(i)}>
                  {d}
                  {i === now.day && <i />}
                </button>
              ))}
            </div>
          )}
        </div>

        {mode === "daily" ? (
          <div key={"d" + day} className="ms-grid">
            {MS_MEALS.map((m, i) => {
              const Ic = m.icon;
              const live = i === serving;
              return (
                <div key={m.k} className={"ms-card" + (live ? " live" : "")} style={{ "--c1": m.c1, "--c2": m.c2, animationDelay: i * 90 + "ms" }}>
                  <div className="ms-card-h">
                    <span className="ms-ico"><Ic /></span>
                    <div>
                      <b>{m.k}</b>
                      <small>{m.time}</small>
                    </div>
                    {live && <span className="ms-live"><i /> Serving now</span>}
                    {!live && i === next && <span className="ms-next">Next up</span>}
                  </div>
                  <ul>
                    {MS_MENU[day][i].map((x) => (
                      <li key={x}>{x}</li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        ) : (
          <div key="special" className="ms-grid ms-grid-s">
            {MS_SPECIAL.map((s, i) => {
              const Ic = s.icon;
              return (
                <div key={s.name} className="ms-card ms-spec" style={{ "--c1": s.c1, "--c2": s.c2, animationDelay: i * 90 + "ms" }}>
                  <span className="ms-tag">{s.tag}</span>
                  <div className="ms-card-h">
                    <span className="ms-ico"><Ic /></span>
                    <div>
                      <b>{s.name}</b>
                      <small>{s.sub}</small>
                    </div>
                  </div>
                  <ul>
                    {s.items.map((x) => (
                      <li key={x}>{x}</li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        )}

        <p className="ms-note">Sample menu for illustration. Every hostel's warden sets its own menu and timings.</p>
      </div>
    </section>
  );
}

function HeroIntro() {
  const { user } = useAuth();
  const prog = useRef(null);
  useEffect(() => {
    const hdr = document.querySelector(".lp header");
    const on = () => {
      const y = window.scrollY || 0;
      if (hdr) hdr.classList.toggle("nx-scrolled", y > 40);
      if (prog.current) {
        const h = document.documentElement.scrollHeight - window.innerHeight;
        prog.current.style.transform = "scaleX(" + (h > 0 ? Math.min(1, y / h) : 0).toFixed(4) + ")";
      }
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
    };
  }, []);
  const dash = user && user.role ? (user.role === "hosteladmin" ? "/hosteladmin" : "/" + user.role) + "/dashboard" : null;
  const d = (ms) => ({ animationDelay: ms + "ms" });

  return (
    <div className="hx3-body relative z-10">
      <div ref={prog} className="hx3-prog" />

      <div className="hx3-rise" style={d(0)}>
        <span className="hx3-pill">
          <span className="hx3-dot" />
          Welcome to HostelCloud &middot; Smart Hostel Management System
        </span>
      </div>

      <h1 className="hx3-disp text-white mt-6">
        {HX3_WORDS.map((line, li) => (
          <span key={li} className="block">
            {line.map((x) => (
              <span key={x.w} className="hx3-mask">
                <span className={"hx3-up" + (li === 1 ? " hx3-g" : "")} style={d(x.d)}>{x.w}&nbsp;</span>
              </span>
            ))}
          </span>
        ))}
      </h1>

      <p className="hx3-rise mt-6 max-w-lg text-white/70 text-[17px] leading-relaxed" style={d(640)}>
        One smart platform to manage rooms, residents, fees, complaints and everyday hostel operations &mdash; all in the cloud.
      </p>

      <div className="hx3-rise mt-8 flex flex-wrap items-center gap-4" style={d(760)}>
        <Link to={dash || "/register"} className="hx3-btn hx3-btn-p">
          <span className="hx3-shine" />
          <span className="relative">{dash ? "Open dashboard" : "Get Started"}</span>
          <MdArrowForward className="relative text-xl hx3-arr" />
        </Link>
        <a href="#features" className="hx3-btn hx3-btn-g">Explore Features</a>
      </div>

      <div className="hx3-rise hr-trust" style={d(900)}>
        {["Verified student accounts", "Private document storage", "Instant rent receipts"].map((x) => (
          <span key={x}><i><MdCheckCircle /></i>{x}</span>
        ))}
      </div>
    </div>
  );
}

function LiveStats() {
  const [list, setList] = useState(null);
  const [hot, setHot] = useState("");
  useEffect(() => {
    fetch(API + "/api/hostels").then((r) => (r.ok ? r.json() : [])).then((l) => { if (Array.isArray(l) && l.length) setList(l); }).catch(() => {});
  }, []);
  if (!list) return null;
  const s = (k) => list.reduce((a, h) => a + Number(h[k] || 0), 0);
  const beds = s("totalBeds"), free = s("freeBeds");
  const occ = beds ? Math.round(((beds - free) / beds) * 100) : 0;
  const stats = [
    { l: "Hostels", v: list.length, i: <LpApt />, bg: "#7DF9C1" },
    { l: "Rooms", v: s("totalRooms"), i: <LpRoom />, bg: "#FFC93C" },
    { l: "Total beds", v: beds, i: <LpBed />, bg: "#ffffff" },
    { l: "Free beds now", v: free, i: <LpOk />, bg: "#FF9A7A" },
  ];

  const map = {};
  list.forEach((h) => {
    const c = String(h.city || "").trim();
    if (!c) return;
    const key = c.toLowerCase();
    const g = map[key] || (map[key] = { key, city: c, names: [], total: 0, free: 0 });
    g.names.push(h.name); g.total += Number(h.totalBeds || 0); g.free += Number(h.freeBeds || 0);
  });
  const cities = Object.values(map);
  const pinned = cities.filter((c) => COORDS[c.key]);
  let pins = [];
  if (pinned.length) {
    const lats = pinned.map((c) => COORDS[c.key][0]), lons = pinned.map((c) => COORDS[c.key][1]);
    const cy = (Math.min(...lats) + Math.max(...lats)) / 2, cx = (Math.min(...lons) + Math.max(...lons)) / 2;
    const spanLat = Math.max(Math.max(...lats) - Math.min(...lats), 1.5);
    const spanLon = Math.max(Math.max(...lons) - Math.min(...lons), 2.5);
    pins = pinned.map((c) => ({ ...c, x: 50 + ((COORDS[c.key][1] - cx) / spanLon) * 60, y: 50 - ((COORDS[c.key][0] - cy) / spanLat) * 55 })).sort((a, b) => a.x - b.x);
  }
  const tint = ["#7DF9C1", "#FFC93C", "#FF9A7A", "#ffffff"];

  return (
    <section className="bg-white" style={{ padding: "96px 0", borderBottom: "2px solid " + INK }}>
      <div className="lp-w">
        <Reveal>
          <span className="lp-eyebrow">Live from the platform</span>
          <h2 className="lp-h lp-title">Real hostels. Real beds. Right now.</h2>
        </Reveal>

        <div className="mt-12 grid grid-cols-2 lg:grid-cols-4 gap-5">
          {stats.map((x, i) => (
            <Reveal key={x.l} delay={i * 90}>
              <Tilt className="rounded-3xl p-6 h-full" style={{ background: x.bg, ...stk(5) }}>
                <span className="lp-bob w-12 h-12 rounded-2xl bg-[#0F1F1C] text-[#7DF9C1] flex items-center justify-center text-2xl" style={{ animationDelay: i * 0.3 + "s" }}>{x.i}</span>
                <div className="lp-h mt-5 text-5xl font-extrabold"><Count to={x.v} /></div>
                <div className="mt-1 text-xs font-bold tracking-widest uppercase opacity-60">{x.l}</div>
              </Tilt>
            </Reveal>
          ))}
        </div>

        <Reveal delay={120}>
          <div className="mt-5 rounded-3xl bg-[#F5F7F2] p-5 md:p-6" style={stk(5)}>
            <div className="flex items-center justify-between flex-wrap gap-2 mb-3">
              <div className="flex items-center gap-2 font-bold"><span className="w-9 h-9 rounded-full bg-[#0F1F1C] text-[#7DF9C1] flex items-center justify-center"><LpUp /></span> Occupancy across all hostels</div>
              <div className="lp-h text-2xl font-extrabold"><Count to={occ} />% full</div>
            </div>
            <FillBar pct={occ} color="#0F8A5F" height={16} />
            <p className="mt-2 text-xs font-semibold text-[#0F1F1C]/55">{beds - free} of {beds} beds are occupied. {free} are open for booking.</p>
          </div>
        </Reveal>

        <Reveal delay={100}><p className="lp-a mt-16 text-3xl text-[#0F8A5F]">Where we are</p></Reveal>

        {cities.length === 0 ? (
          <p className="mt-4 text-sm font-semibold text-[#0F1F1C]/60">Add a city to each hostel from the admin panel to see it here.</p>
        ) : (
          <div className="mt-4 grid lg:grid-cols-5 gap-6">
            <Reveal className="lg:col-span-3">
              <div className="relative rounded-3xl overflow-hidden h-full" style={{ minHeight: 380, background: "#0F1F1C", ...stk(6), boxShadow: "7px 7px 0 #7DF9C1" }}>
                <div className="absolute inset-0 lp-mapgrid" />
                <div className="absolute -left-20 -bottom-20 w-72 h-72 rounded-full bg-[#7DF9C1]/10" />
                <div className="absolute -right-16 -top-16 w-64 h-64 rounded-full bg-[#FFC93C]/10" />
                <span className="absolute left-4 top-4 inline-flex items-center gap-2 text-[11px] font-bold tracking-widest text-white/70">
                  <span className="relative w-2 h-2 rounded-full bg-[#7DF9C1]"><span className="lp-ping absolute inset-0 rounded-full border border-[#7DF9C1]" /></span> LIVE NETWORK
                </span>
                {pins.length > 1 && (
                  <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                    {pins.slice(1).map((p, i) => (
                      <line key={p.key} x1={pins[i].x} y1={pins[i].y} x2={p.x} y2={p.y} stroke="#7DF9C1" strokeWidth="2" strokeDasharray="6 8" strokeLinecap="round" vectorEffect="non-scaling-stroke" className="lp-dash" />
                    ))}
                  </svg>
                )}
                {pins.length > 1 && (
                  <span className="lp-travel absolute w-3.5 h-3.5 rounded-full bg-[#FFC93C]" style={{ "--x1": pins[0].x + "%", "--y1": pins[0].y + "%", "--x2": pins[1].x + "%", "--y2": pins[1].y + "%", transform: "translate(-50%,-50%)", boxShadow: "0 0 14px #FFC93C" }} />
                )}
                {pins.map((p) => (
                  <div key={p.key} className="absolute" style={{ left: p.x + "%", top: p.y + "%", transform: "translate(-50%,-50%)", zIndex: hot === p.key ? 5 : 2 }} onMouseEnter={() => setHot(p.key)} onMouseLeave={() => setHot("")}>
                    <div className="relative flex flex-col items-center" style={{ transform: hot === p.key ? "scale(1.12)" : "none", transition: "transform .25s" }}>
                      <span className="relative flex items-center justify-center w-14 h-14 rounded-full bg-[#FF6A3D] text-white text-3xl" style={{ border: "2px solid #fff" }}>
                        <span className="lp-ping absolute inset-0 rounded-full border-2 border-[#FF6A3D]" />
                        <LpPin />
                      </span>
                      <span className="mt-2 rounded-full bg-white px-3 py-1 text-xs font-extrabold whitespace-nowrap" style={stk(2)}>{p.city} <span className="text-[#0F8A5F]">{p.free} free</span></span>
                    </div>
                  </div>
                ))}
                {pins.length === 0 && <p className="absolute inset-0 flex items-center justify-center text-white/60 text-sm px-6 text-center">Map pins appear for supported cities. Your cities are listed on the right.</p>}
              </div>
            </Reveal>

            <div className="lg:col-span-2 grid gap-5 content-start">
              {cities.map((c, i) => {
                const pct = c.total ? Math.round(((c.total - c.free) / c.total) * 100) : 0;
                return (
                  <Reveal key={c.key} delay={i * 90}>
                    <div onMouseEnter={() => setHot(c.key)} onMouseLeave={() => setHot("")} className="lp-card relative overflow-hidden rounded-3xl p-5" style={{ background: tint[i % 4], ...stk(5), outline: hot === c.key ? "3px solid #FF6A3D" : "none", outlineOffset: 3 }}>
                      <div className="absolute inset-0 opacity-30 lp-dots" />
                      <div className="relative flex items-center gap-4">
                        <span className="relative flex items-center justify-center w-12 h-12 rounded-full bg-[#0F1F1C] text-[#FF6A3D] text-2xl">
                          <span className="lp-ping absolute inset-0 rounded-full border-2 border-[#FF6A3D]" /><LpPin />
                        </span>
                        <div className="min-w-0">
                          <div className="lp-h text-2xl font-extrabold leading-tight">{c.city}</div>
                          <div className="text-xs font-semibold opacity-70 truncate">{c.names.join(", ")}</div>
                        </div>
                      </div>
                      <div className="relative mt-5 flex justify-between text-sm font-bold"><span>{c.free} free beds</span><span className="opacity-60">{pct}% full</span></div>
                      <div className="relative mt-2"><FillBar pct={pct} /></div>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

const HomePage = () => {
  const { user } = useAuth();
  const [tab, setTab] = useState(0);
  const [menu, setMenu] = useState(false);
  const [pg, setPg] = useState(0);
  const [live, setLive] = useState(null);
  const dash = user ? (user.role === "hosteladmin" ? "/hosteladmin" : "/" + user.role) + "/dashboard" : null;
  const f = FEATURES[tab];
  const nav = [["Map", "#map"], ["Features", "#features"], ["How it works", "#how"], ["Hostels", "#hostels"], ["Join", "#join"]];

  useEffect(() => {
    const fn = () => { const h = document.documentElement; setPg((h.scrollTop / ((h.scrollHeight - h.clientHeight) || 1)) * 100); };
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);
  useEffect(() => { const t = setInterval(() => setTab((x) => (x + 1) % FEATURES.length), 2800); return () => clearInterval(t); }, [tab]);
  useEffect(() => {
    fetch(API + "/api/hostels").then((r) => (r.ok ? r.json() : [])).then((l) => {
      if (!Array.isArray(l) || !l.length) return;
      const s = (k) => l.reduce((a, h) => a + Number(h[k] || 0), 0);
      setLive([["Hostels", l.length], ["Rooms", s("totalRooms")], ["Total beds", s("totalBeds")], ["Free beds now", s("freeBeds")]]);
    }).catch(() => {});
  }, []);

  const btn = { border: "2px solid " + INK, boxShadow: "4px 4px 0 " + INK };

  const [act, setAct] = useState("");
  const [sc, setSc] = useState(false);
  useEffect(() => {
    const ids = ["map", "features", "how", "hostels", "join"];
    const on = () => {
      let cur = "";
      ids.forEach((id) => {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top < 180) cur = id;
      });
      setAct(cur);
      setSc((window.scrollY || 0) > 30);
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return (
    <div className="lp">
      <style>{CSS}</style>
      <div className="fixed top-0 left-0 h-1 z-[60] bg-[#FF6A3D]" style={{ width: pg + "%" }} />

      <div className={"nv" + (sc ? " sc" : "")} role="banner">
        <div className="nv-bar">
          <a href="#top" className="nv-brand"><Logo /><span>Hostel<b>Cloud</b></span></a>
          <nav className="nv-links" aria-label="Main">
            {nav.map(([n, h]) => <a key={n} href={h} className={"nv-link" + (act === h.slice(1) ? " on" : "")}>{n}</a>)}
          </nav>
          <div className="nv-cta">
            {dash ? (
              <Link to={dash} className="nv-btn nv-btn-p"><span className="nv-shine" /><span style={{ position: "relative" }}>Dashboard</span><MdArrowForward style={{ position: "relative" }} /></Link>
            ) : (
              <>
                <Link to="/login" className="nv-btn nv-btn-o">Log in</Link>
                <Link to="/register" className="nv-btn nv-btn-p"><span className="nv-shine" /><span style={{ position: "relative" }}>Sign up free</span><MdArrowForward style={{ position: "relative" }} /></Link>
              </>
            )}
            <button type="button" className="nv-burger" onClick={() => setMenu(!menu)} aria-label="Menu">{menu ? <MdClose /> : <MdMenu />}</button>
          </div>
        </div>
        {menu && (
          <div className="nv-sheet">
            {nav.map(([n, h]) => <a key={n} href={h} onClick={() => setMenu(false)}>{n}</a>)}
            {dash ? <Link to={dash} className="hi" onClick={() => setMenu(false)}>Dashboard</Link> : (
              <>
                <Link to="/login" onClick={() => setMenu(false)}>Log in</Link>
                <Link to="/register" className="hi" onClick={() => setMenu(false)}>Sign up free</Link>
              </>
            )}
          </div>
        )}
      </div>

      <ScrollDock />

      <TopBrand dash={dash} />

      <HostelMap />

      

      <section id="features" className="lp-sec">
        <div className="lp-w">
          <Reveal><span className="lp-eyebrow">Everything in one place</span><h2 className="lp-h lp-title">Built for students and wardens, not for paperwork.</h2></Reveal>
          <div className="ft-box">
            <div className="ft-list" role="tablist">
              {FEATURES.map((it, i) => (
                <button key={it.name} type="button" role="tab" aria-selected={tab === i} onClick={() => setTab(i)} className={"ft-item" + (tab === i ? " on" : "")}>
                  <span className="ft-ico">{it.icon}</span>
                  <span className="ft-txt">{it.name}</span>
                  <span className="ft-no">{String(i + 1).padStart(2, "0")}</span>
                  {tab === i && <span key={tab} className="lp-prog ft-prog" />}
                </button>
              ))}
            </div>
            <div key={tab} className="ft-panel lp-pop" style={{ background: f.bg, color: f.light ? "#fff" : INK }}>
              <span className="ft-bigico">{f.icon}</span>
              <span className="ft-step">{String(tab + 1).padStart(2, "0")} / {String(FEATURES.length).padStart(2, "0")}</span>
              <span className="ft-pico">{f.icon}</span>
              <h3 className="lp-h ft-h">{f.title}</h3>
              <p className="ft-p">{f.text}</p>
              <ul className="ft-pts">{f.points.map((pt) => <li key={pt}><MdCheckCircle /> {pt}</li>)}</ul>
              {f.name === "Mess" && <MessPeek />}
            </div>
          </div>
        </div>
      </section>

      <section id="how" className="lp-sec bg-[#0F1F1C] text-white relative overflow-hidden">
        <div className="lp-blob absolute -bottom-32 right-0 w-96 h-96 rounded-full bg-[#7DF9C1]/10" />
        <div className="lp-w relative">
          <Reveal><span className="lp-eyebrow" style={{ color: INK }}>How it works</span><h2 className="lp-h lp-title">From sign up to move in, in 5 steps.</h2></Reveal>
          <div className="hidden md:block mt-20 mb-16">
            <div className="relative w-full" style={{ aspectRatio: "10 / 3" }}>
              <svg viewBox="0 0 1000 300" className="absolute inset-0 w-full h-full" aria-hidden="true">
                <path d={FLOW} fill="none" stroke="rgba(255,255,255,.12)" strokeWidth="6" strokeLinecap="round" />
                <path d={FLOW} fill="none" stroke="#7DF9C1" strokeWidth="4" strokeLinecap="round" strokeDasharray="12 18" className="lp-dash" />
                <circle r="16" fill="#FFC93C" opacity=".35"><animateMotion dur="9s" repeatCount="indefinite" path={FLOW} /></circle>
                <circle r="8" fill="#FFC93C"><animateMotion dur="9s" repeatCount="indefinite" path={FLOW} /></circle>
              </svg>
              {STEPS.map((s, i) => (
                <div key={s.t} className="absolute" style={{ left: s.x + "%", top: s.y + "%", transform: "translate(-50%,-50%)" }}>
                  <div className="flex flex-col items-center text-center">
                    <span className="lp-pulse w-16 h-16 rounded-2xl bg-[#7DF9C1] text-[#0F1F1C] flex items-center justify-center text-3xl" style={{ animationDelay: i * 0.4 + "s" }}>{s.icon}</span>
                    <p className="lp-h mt-3 font-bold whitespace-nowrap">{i + 1}. {s.t}</p>
                    <p className="text-xs text-white/55 mt-1" style={{ width: 150 }}>{s.d}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="md:hidden mt-12 space-y-8 border-l-2 border-dashed border-[#7DF9C1]/40 ml-6 pl-8">
            {STEPS.map((s, i) => <div key={s.t} className="relative"><span className="absolute -left-[3.4rem] top-0 w-11 h-11 rounded-xl bg-[#7DF9C1] text-[#0F1F1C] flex items-center justify-center text-2xl">{s.icon}</span><p className="lp-h font-bold">{i + 1}. {s.t}</p><p className="text-sm text-white/55">{s.d}</p></div>)}
          </div>
        </div>
      </section>

      <div id="hostels" style={{ scrollMarginTop: 80 }}><HostelsSection /></div>

      
      

      <Tagline />

      <section className="ct-sec" id="join">
        <div className="ct-wrap">
          <Reveal>
            <div className="ct-card">
              <span className="ct-blob ct-b1" />
              <span className="ct-blob ct-b2" />
              <div className="ct-dots" />
              <div className="ct-art ct-a1"><CtHouse /></div>
              <div className="ct-art ct-a2"><CtChai /></div>
              <div className="ct-art ct-a3"><CtKey /></div>
              <div className="ct-art ct-a4"><CtBed /></div>
              <span className="ct-st" style={{ left: "3%", top: "52%", background: "#7DF9C1", "--r": "-6deg" }}><MdLocalCafe /> chai first</span>
              <span className="ct-st" style={{ right: "3%", top: "47%", background: "#fff", "--r": "5deg" }}><MdWifi /> wifi connected</span>
              <div className="ct-body">
                <span className="ct-kicker"><MdCheckCircle /> Ready when you are</span>
                <h2 className="ct-h">A home away from home starts with one tap.</h2>
                <p className="ct-p">Pick your hostel, send a request and move in without the paperwork.</p>
                <div className="ct-actions">
                  <Mag><Link to={dash || "/register"} className="ct-btn ct-btn-d">{dash ? "Open dashboard" : "Get started free"} <MdArrowForward style={{ fontSize: 22 }} /></Link></Mag>
                  {!dash && <Link to="/login" className="ct-btn ct-btn-o">Log in</Link>}
                </div>
                <div className="ct-meta">
                  <span><MdCheckCircle /> Free to join</span>
                  <span><MdCheckCircle /> Email verified</span>
                  <span><MdCheckCircle /> Works on your phone</span>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <footer className="ft2">
        <div className="ft2-wrap">
          <div className="ft2-top">
            <div className="ft2-brand">
              <div className="ft2-logo"><Logo size={38} /><span>Hostel<b>Cloud</b></span></div>
              <p>Rooms, rent, complaints, visitors, mess and gate passes in one simple app. Built for students and wardens.</p>
              <div className="ft2-badges"><span>Email verified accounts</span><span>Private KYC</span></div>
            </div>
            <div className="ft2-col">
              <h4>Explore</h4>
              <a href="#features">Features</a>
              <a href="#how">How it works</a>
              <a href="#hostels">Hostels</a>
            </div>
            <div className="ft2-col">
              <h4>Get started</h4>
              {dash ? <Link to={dash}>Dashboard</Link> : (<><Link to="/register">Create account</Link><Link to="/login">Log in</Link></>)}
              <Link to="/forgot-password">Forgot password</Link>
            </div>
            <div className="ft2-col">
              <h4>For wardens</h4>
              <Link to="/login">Warden login</Link>
              <a href="#hostels">Find your hostel</a>
            </div>
          </div>
          <div className="ft2-bot">
            <p>&copy; {new Date().getFullYear()} HostelCloud. All rights reserved.</p>
            <a href="#top" className="ft2-up"><LpUp /> Back to top</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default HomePage;







