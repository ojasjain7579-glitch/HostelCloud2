import { useEffect, useState } from "react";
import { MdCheck, MdChevronLeft, MdChevronRight } from "react-icons/md";

export const INK = "#0F1F1C";
export const RS = "\u20B9";
export const API = import.meta.env.VITE_API_URL || "http://localhost:5000";
export const HEAD = { fontFamily: "'Sora','Plus Jakarta Sans',sans-serif", letterSpacing: "-0.03em" };
export const inr = (n) => Number(n || 0).toLocaleString("en-IN");
export const fmtD = (d) => (d ? new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "-");
export const call = (token) => async (url, method = "GET", body) => {
  try {
    const r = await fetch(API + url, { method, headers: { "Content-Type": "application/json", Authorization: "Bearer " + token }, body: body ? JSON.stringify(body) : undefined, cache: "no-store" });
    const data = await r.json().catch(() => ({}));
    return { ok: r.ok, data };
  } catch (e) { return { ok: false, data: { message: "Server not reachable" } }; }
};

const STC = { pending: ["#FFF3CC", "#946200"], active: ["#DDF7EC", "#0B8A63"], approved: ["#DDF7EC", "#0B8A63"], leave_pending: ["#FFE5DC", "#D9421A"], left: ["#EEF2EF", "#4B635B"], rejected: ["#FFE5DC", "#D9421A"], cancelled: ["#EEF2EF", "#4B635B"], out: ["#E0F0FF", "#1864AB"], completed: ["#DDF7EC", "#0B8A63"], unpaid: ["#FFE5DC", "#D9421A"], paid: ["#DDF7EC", "#0B8A63"], waived: ["#EEF2EF", "#4B635B"] };
export function Pill({ s, label }) {
  const c = STC[s] || STC.pending;
  return <span className="inline-block text-[11px] font-extrabold px-2.5 py-1 rounded-full capitalize" style={{ background: c[0], color: c[1] }}>{label || String(s).replace("_", " ")}</span>;
}

export function Num({ to, prefix = "", suffix = "" }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    let raf; const t0 = performance.now();
    const tick = (t) => { const p = Math.min(1, (t - t0) / 900); setV(Math.round((Number(to) || 0) * (1 - Math.pow(1 - p, 3)))); if (p < 1) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to]);
  return <span>{prefix}{v.toLocaleString("en-IN")}{suffix}</span>;
}

export function HcCss() {
  return (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Sora:wght@600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
      .hk{font-family:'Plus Jakarta Sans',system-ui,sans-serif;color:${INK}}
      @keyframes hkIn{from{opacity:0;transform:translateY(22px) scale(.97)}to{opacity:1;transform:none}}
      @keyframes hkAur{0%,100%{transform:translate(0,0) scale(1)}50%{transform:translate(36px,-24px) scale(1.15)}}
      @keyframes hkGrad{0%{background-position:0% 50%}100%{background-position:200% 50%}}
      @keyframes hkToast{from{opacity:0;transform:translate(-50%,16px)}to{opacity:1;transform:translate(-50%,0)}}
      .hk-in{animation:hkIn .55s cubic-bezier(.2,.8,.2,1) both}
      .hk-aur{animation:hkAur 12s ease-in-out infinite}
      .hk-title{background:linear-gradient(90deg,#7DF9C1,#FFC93C,#FF8A5C,#7DF9C1);background-size:200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:hkGrad 6s linear infinite}
      .hk-card{background:#fff;border:2px solid ${INK};border-radius:22px;box-shadow:5px 5px 0 ${INK};transition:transform .2s,box-shadow .2s}
      .hk-card:hover{transform:translate(-2px,-3px);box-shadow:8px 8px 0 #12B886}
      .hk-btn{transition:transform .15s}.hk-btn:hover{transform:translateY(-2px)}.hk-btn:active{transform:scale(.96)}
      .hk-inp{width:100%;border-radius:12px;padding:10px 14px;font-size:14px;background:#F6F8F5;border:1.5px solid #D9E2DB;outline:none}
      .hk-inp:focus{box-shadow:0 0 0 2px #7DF9C1}
      @media print{body *{visibility:hidden}.gp-print,.gp-print *{visibility:visible}.gp-print{position:absolute;left:0;top:0;width:100%}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}}
      @media (prefers-reduced-motion: reduce){.hk-in,.hk-aur,.hk-title{animation:none}.hk-card,.hk-btn{transition:none}}
    `}</style>
  );
}

export function Hero({ kicker = "Warden panel", title, sub, tiles = [], children, shadow = "#7DF9C1" }) {
  return (
    <div className="relative overflow-hidden rounded-3xl p-6 md:p-8 text-white" style={{ background: "linear-gradient(135deg,#0F1F1C 0%,#16302B 60%,#1B3D35 100%)", border: "3px solid " + INK, boxShadow: "6px 6px 0 " + shadow }}>
      <span className="hk-aur absolute -top-24 -right-16 w-80 h-80 rounded-full" style={{ background: "radial-gradient(circle,rgba(125,249,193,.35),transparent 65%)" }} />
      <span className="hk-aur absolute -bottom-28 left-1/3 w-72 h-72 rounded-full" style={{ background: "radial-gradient(circle,rgba(255,201,60,.22),transparent 65%)", animationDelay: "-5s" }} />
      <div className="relative flex items-end justify-between flex-wrap gap-4">
        <div>
          <p className="text-xs font-bold tracking-[0.2em] uppercase" style={{ color: "#7DF9C1" }}>{kicker}</p>
          <h2 className="hk-title text-4xl md:text-5xl font-extrabold mt-1" style={HEAD}>{title}</h2>
          <p className="text-sm mt-1 max-w-2xl" style={{ color: "#B9CBC3" }}>{sub}</p>
        </div>
        <div className="flex gap-2 flex-wrap">{children}</div>
      </div>
      {tiles.length > 0 && (
        <div className="relative mt-6 grid grid-cols-2 lg:grid-cols-4 gap-4">
          {tiles.map(([l, v, ic, c, pre, suf], i) => (
            <div key={l} className="hk-in rounded-2xl p-4 flex items-center gap-3" style={{ background: "rgba(255,255,255,.08)", border: "1px solid rgba(255,255,255,.18)", animationDelay: i * 80 + "ms" }}>
              <span className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl" style={{ background: c, color: INK }}>{ic}</span>
              <div><p className="text-2xl md:text-3xl font-extrabold leading-none" style={HEAD}><Num to={v} prefix={pre} suffix={suf} /></p><p className="text-xs font-semibold mt-1" style={{ color: "#B9CBC3" }}>{l}</p></div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function Toast({ msg }) {
  if (!msg) return null;
  return <div className="fixed bottom-6 left-1/2 z-[80] px-5 py-3 rounded-full font-bold text-sm" style={{ background: INK, color: "#7DF9C1", animation: "hkToast .3s ease both", boxShadow: "0 10px 30px rgba(0,0,0,.3)" }}><MdCheck className="inline mr-1" />{msg}</div>;
}

export function B({ c = "#7DF9C1", onClick, disabled, children, full }) {
  return <button onClick={onClick} disabled={disabled} className={"hk-btn inline-flex items-center justify-center gap-1.5 text-sm font-extrabold px-4 py-2.5 rounded-full disabled:opacity-50 " + (full ? "w-full" : "")} style={{ background: c, border: "2px solid " + INK, boxShadow: "2px 2px 0 " + INK, color: c === INK ? "#7DF9C1" : INK }}>{children}</button>;
}

export function Tabs({ tabs, value, onChange }) {
  return (
    <div className="flex gap-2 flex-wrap">
      {tabs.map(([k, l, ic]) => (
        <button key={k} onClick={() => onChange(k)} className="hk-btn inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-sm font-extrabold" style={value === k ? { background: INK, color: "#7DF9C1", border: "2px solid " + INK } : { background: "#fff", border: "2px solid " + INK }}>{ic}{l}</button>
      ))}
    </div>
  );
}

export function Pager({ page, pages, setPage }) {
  if (pages <= 1) return null;
  return (
    <div className="flex items-center justify-center gap-3 text-sm font-bold pt-2">
      <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="hk-btn w-9 h-9 rounded-full flex items-center justify-center bg-white disabled:opacity-30" style={{ border: "1.5px solid " + INK }}><MdChevronLeft /></button>
      <span>Page {page} of {pages}</span>
      <button disabled={page >= pages} onClick={() => setPage(page + 1)} className="hk-btn w-9 h-9 rounded-full flex items-center justify-center bg-white disabled:opacity-30" style={{ border: "1.5px solid " + INK }}><MdChevronRight /></button>
    </div>
  );
}

export function HBar({ label, value, max, color = "#12B886", text }) {
  const [w, setW] = useState(0);
  useEffect(() => { const t = setTimeout(() => setW(max ? (value / max) * 100 : 0), 80); return () => clearTimeout(t); }, [value, max]);
  return (
    <div className="py-1.5">
      <div className="flex justify-between text-sm"><span className="font-bold">{label}</span><span className="font-extrabold">{text !== undefined ? text : value}</span></div>
      <div className="h-3 rounded-full mt-1 overflow-hidden" style={{ background: "#EEF2EF" }}><div className="h-full rounded-full" style={{ width: (value ? Math.max(5, w) : 0) + "%", background: color, transition: "width 1s cubic-bezier(.2,.8,.2,1)" }} /></div>
    </div>
  );
}
