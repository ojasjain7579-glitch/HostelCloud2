import { useMemo } from "react";

export const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

const CSS = `
.pm-wrap{--ink:#0F1F1C;--mint:#7DF9C1;--sun:#FFC93C;--coral:#FF6A3D}
.pm-hero{position:relative;overflow:hidden;border-radius:28px;padding:28px;color:#fff;background:linear-gradient(135deg,#0F1F1C 0%,#16302B 55%,#0F8A5F 130%)}
.pm-hero::after{content:"";position:absolute;right:-60px;top:-60px;width:220px;height:220px;border-radius:50%;background:radial-gradient(circle,rgba(125,249,193,.35),transparent 70%)}
.pm-kick{font-size:11px;font-weight:800;letter-spacing:.16em;color:var(--mint);text-transform:uppercase}
.pm-h1{font-size:clamp(24px,4vw,34px);font-weight:800;margin-top:6px;line-height:1.15}
.pm-sub{opacity:.75;font-size:14px;margin-top:8px;max-width:480px}
.pm-st{position:absolute;font-size:32px;animation:pm-fl 5s ease-in-out infinite;filter:drop-shadow(0 6px 10px rgba(0,0,0,.35));z-index:1}
@keyframes pm-fl{0%,100%{transform:translateY(0) rotate(-6deg)}50%{transform:translateY(-12px) rotate(6deg)}}
.pm-grid{display:grid;gap:18px;grid-template-columns:repeat(auto-fill,minmax(290px,1fr))}
.pm-card{background:#fff;border:1px solid #e5e9e3;border-radius:22px;padding:18px;transition:transform .25s,box-shadow .25s;animation:pm-up .5s both}
.pm-card:hover{transform:translateY(-4px);box-shadow:0 14px 30px rgba(15,31,28,.12)}
@keyframes pm-up{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}
.pm-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;font-weight:800;font-size:14px;padding:11px 18px;border-radius:999px;border:0;cursor:pointer;transition:transform .15s,box-shadow .2s,opacity .2s;text-decoration:none}
.pm-btn:hover:not(:disabled){transform:translateY(-2px);box-shadow:0 8px 16px rgba(0,0,0,.15)}
.pm-btn:disabled{opacity:.5;cursor:not-allowed}
.pm-lab{display:block;font-size:13px;font-weight:700;color:#0F1F1C;margin-bottom:5px}
.pm-inp{width:100%;background:#fff;border:1.5px solid #dfe5dc;border-radius:14px;padding:12px 14px;font-size:14px;color:#0F1F1C;outline:none;transition:border-color .2s,box-shadow .2s}
.pm-inp:focus{border-color:#0F1F1C;box-shadow:0 0 0 4px rgba(125,249,193,.35)}
.pm-badge{display:inline-block;font-size:11px;font-weight:800;padding:3px 10px;border-radius:999px}
.pm-ov{position:fixed;inset:0;background:rgba(15,31,28,.55);backdrop-filter:blur(3px);z-index:60;display:flex;align-items:center;justify-content:center;padding:16px;animation:pm-fade .2s}
@keyframes pm-fade{from{opacity:0}to{opacity:1}}
.pm-modal{background:#F5F7F2;border-radius:24px;padding:22px;width:min(460px,100%);max-height:92vh;overflow:auto;animation:pm-up .3s both}
.pm-chip{padding:8px 14px;border-radius:99px;border:1.5px solid #dfe5dc;background:#fff;font-size:13px;font-weight:700;color:#33413c;cursor:pointer;transition:all .18s}
.pm-chip.on{background:#0F1F1C;color:#7DF9C1;border-color:#0F1F1C}
.pm-toast{position:fixed;left:50%;bottom:28px;transform:translateX(-50%);background:#0F1F1C;color:#fff;font-weight:700;font-size:14px;padding:12px 22px;border-radius:999px;z-index:95;box-shadow:0 12px 24px rgba(0,0,0,.3);animation:pm-up .3s both}
.pm-err{background:#fff1ee;border:1px solid #ffd2c6;color:#c4411f;padding:12px 16px;border-radius:16px;font-size:14px}
.pm-sk{border-radius:22px;height:150px;background:linear-gradient(90deg,#eef1ec 25%,#f8faf6 50%,#eef1ec 75%);background-size:200% 100%;animation:pm-shim 1.2s infinite}
@keyframes pm-shim{to{background-position:-200% 0}}
@media (prefers-reduced-motion:reduce){.pm-st,.pm-card,.pm-modal,.pm-ov,.pm-sk,.pm-toast{animation:none!important}.pm-card:hover{transform:none}}
`;

export function PremCss() { return <style>{CSS}</style>; }

export function useApi(token) {
  return useMemo(() => async (path, method = "GET", body) => {
    const isForm = typeof FormData !== "undefined" && body instanceof FormData;
    const headers = { Authorization: "Bearer " + token };
    if (body && !isForm) headers["Content-Type"] = "application/json";
    const res = await fetch(API + path, { method, headers, body: body ? (isForm ? body : JSON.stringify(body)) : undefined });
    const data = await res.json().catch(() => ({}));
    return { ok: res.ok, data };
  }, [token]);
}

const DEF = ["\u{1F3E0}", "\u{1F511}", "\u{2728}", "\u{1F4C4}"];
export function Hero({ kicker, title, sub, children }) {
  return (
    <div className="pm-hero">
      <span className="pm-st" style={{ right: 36, top: 22 }}>{DEF[0]}</span>
      <span className="pm-st" style={{ right: 110, top: 74, animationDelay: ".8s" }}>{DEF[1]}</span>
      <span className="pm-st" style={{ right: 30, top: 112, animationDelay: "1.6s", fontSize: 24 }}>{DEF[2]}</span>
      <p className="pm-kick">{kicker}</p>
      <h1 className="pm-h1">{title}</h1>
      {sub && <p className="pm-sub">{sub}</p>}
      {children && <div style={{ marginTop: 16, position: "relative", zIndex: 2 }}>{children}</div>}
    </div>
  );
}

export function Toast({ msg }) { return msg ? <div className="pm-toast">{msg}</div> : null; }
