import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useApi } from "../../components/ui/Premium";
import { HzShell, Head, SearchBox, Pager, Num, done, nice, fmtD } from "../../components/ui/Hz";
import { MdOpenInNew } from "react-icons/md";

const CATS = [
  ["water", "\u{1F6B0}"], ["plumb", "\u{1F6B0}"], ["electric", "\u26A1"], ["power", "\u26A1"], ["light", "\u{1F4A1}"], ["wifi", "\u{1F4F6}"], ["internet", "\u{1F4F6}"],
  ["clean", "\u{1F9F9}"], ["hygiene", "\u{1F9F9}"], ["food", "\u{1F37D}\uFE0F"], ["mess", "\u{1F37D}\uFE0F"], ["secur", "\u{1F6E1}\uFE0F"], ["noise", "\u{1F50A}"],
  ["room", "\u{1F6CF}\uFE0F"], ["furnit", "\u{1FA91}"], ["mainten", "\u{1F527}"], ["laundry", "\u{1F9FA}"], ["wash", "\u{1F6BF}"], ["staff", "\u{1F9D1}\u200D\u{1F4BC}"],
];
const emo = (c) => { const k = String(c || "").toLowerCase(); for (let i = 0; i < CATS.length; i++) if (k.indexOf(CATS[i][0]) >= 0) return CATS[i][1]; return "\u{1F4AC}"; };
const stage = (s) => (done(s) ? "resolved" : /reject|dismiss/i.test(s) ? "rejected" : /progress|process|assign|work/i.test(s) ? "progress" : "open");
const ST = {
  open: { label: "OPEN", bg: "#FFF3B0", edge: "#EFD24A", stamp: "#D64545", em: "\u{1F195}", name: "Open" },
  progress: { label: "IN PROGRESS", bg: "#D9EDFF", edge: "#8CC2F4", stamp: "#1E6FD0", em: "\u23F3", name: "In progress" },
  resolved: { label: "RESOLVED", bg: "#D9F6E6", edge: "#7ED7A7", stamp: "#0B8A5B", em: "\u2705", name: "Resolved" },
  rejected: { label: "REJECTED", bg: "#ECECE7", edge: "#C8C8C0", stamp: "#6b6b66", em: "\u{1F6AB}", name: "Rejected" },
};
const TILT = [-2.2, 1.4, -1, 2, -1.7, 0.9, -0.6, 1.8];

const CSS = `
.cb-hero{position:relative;overflow:hidden;border-radius:28px;padding:26px 28px;color:#fff;background:linear-gradient(135deg,#0B1B17 0%,#12362D 60%,#0F5C45 130%);border:1px solid rgba(125,249,193,.25);box-shadow:0 30px 56px -34px rgba(0,0,0,.7);animation:hz-up .5s both}
.cb-hero::before{content:"";position:absolute;inset:0;background-image:radial-gradient(rgba(255,255,255,.07) 1px,transparent 1px);background-size:22px 22px}
.cb-row{position:relative;z-index:1;display:flex;gap:24px;align-items:center;justify-content:space-between;flex-wrap:wrap}
.cb-kick{font:700 13px 'Caveat',cursive;font-size:22px;color:#7DF9C1;transform:rotate(-2deg);display:inline-block}
.cb-h{font:800 clamp(28px,4vw,44px) 'Sora',sans-serif;letter-spacing:-.03em;line-height:1.05;margin-top:2px}
.cb-p{margin-top:8px;color:rgba(255,255,255,.78);max-width:460px}
.cb-st{display:flex;gap:10px;flex-wrap:wrap;margin-top:18px}
.cb-sticker{display:inline-flex;align-items:center;gap:10px;background:#fff;color:#14201C;border-radius:16px;padding:9px 14px;box-shadow:0 10px 18px -10px rgba(0,0,0,.6);transform:rotate(var(--r,0deg));transition:transform .25s;animation:hz-up .6s both;animation-delay:calc(var(--i,0)*90ms)}
.cb-sticker:hover{transform:rotate(0deg) translateY(-4px) scale(1.04)}
.cb-sticker em{font-style:normal;font-size:24px}
.cb-sticker b{display:block;font:800 22px 'Sora',sans-serif;line-height:1}
.cb-sticker small{font-size:12px;color:#5B6E65;font-weight:600}
.cb-box{position:relative;width:200px;height:170px;flex:none}
.cb-mail{position:absolute;right:20px;bottom:0;font-size:96px;line-height:1;animation:cb-bob 3.2s ease-in-out infinite;filter:drop-shadow(0 18px 18px rgba(0,0,0,.45))}
.cb-let{position:absolute;font-size:30px;opacity:0;animation:cb-fly 4.2s ease-in infinite}
.cb-let:nth-child(1){left:-8px;top:30px;animation-delay:0s}
.cb-let:nth-child(2){left:-8px;top:76px;animation-delay:1.4s}
.cb-let:nth-child(3){left:-8px;top:2px;animation-delay:2.8s}
@keyframes cb-bob{0%,100%{transform:translateY(0) rotate(-3deg)}50%{transform:translateY(-10px) rotate(3deg)}}
@keyframes cb-fly{0%{opacity:0;transform:translate(0,0) rotate(-15deg) scale(.8)}15%{opacity:1}70%{opacity:1;transform:translate(130px,48px) rotate(12deg) scale(.7)}100%{opacity:0;transform:translate(150px,58px) rotate(20deg) scale(.4)}}

.cb-bar{display:flex;gap:10px;flex-wrap:wrap;align-items:center}
.cb-chips{display:flex;gap:8px;flex-wrap:wrap}
.cb-chip{display:inline-flex;align-items:center;gap:7px;border:1.5px solid #DDE3D8;background:#fff;color:#14201C;font:700 14px 'Manrope',sans-serif;padding:8px 15px;border-radius:99px;cursor:pointer;transition:transform .15s,background .2s,box-shadow .2s}
.cb-chip:hover{transform:translateY(-2px) rotate(-1deg)}
.cb-chip.on{background:#0F1F1C;color:#fff;border-color:#0F1F1C;box-shadow:0 10px 18px -10px rgba(15,31,28,.6)}
.cb-chip b{font-weight:800;opacity:.7}

.cb-board{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:26px 22px;padding:14px 4px 6px}
.cb-note{position:relative;background:var(--bg);border-radius:4px 4px 16px 4px;padding:26px 18px 18px;color:#2b2a1f;box-shadow:0 16px 24px -16px rgba(40,34,10,.55),0 1px 0 rgba(0,0,0,.05);transform:rotate(var(--r,0deg));animation:cb-drop .8s cubic-bezier(.2,1.5,.4,1) both;animation-delay:calc(var(--i,0)*75ms);transition:transform .28s cubic-bezier(.2,1.4,.4,1),box-shadow .28s;min-height:190px;display:flex;flex-direction:column}
.cb-note::after{content:"";position:absolute;right:0;bottom:0;width:34px;height:34px;background:linear-gradient(135deg,rgba(0,0,0,.0) 50%,var(--edge) 50%);border-radius:0 0 16px 0;opacity:.8}
.cb-note:hover{transform:rotate(0deg) translateY(-8px) scale(1.025);box-shadow:0 28px 34px -18px rgba(40,34,10,.6);z-index:3}
@keyframes cb-drop{0%{opacity:0;transform:translateY(-40px) rotate(calc(var(--r,0deg) * 4)) scale(.92)}100%{opacity:1;transform:translateY(0) rotate(var(--r,0deg)) scale(1)}}
.cb-tape{position:absolute;top:-12px;left:50%;width:88px;height:24px;background:rgba(255,255,255,.6);border:1px solid rgba(0,0,0,.06);transform:translateX(-50%) rotate(-3deg);backdrop-filter:blur(2px)}
.cb-cat{position:absolute;left:-12px;top:-14px;width:46px;height:46px;border-radius:50%;background:#fff;display:flex;align-items:center;justify-content:center;font-size:24px;box-shadow:0 8px 14px -6px rgba(0,0,0,.4);transform:rotate(-8deg);transition:transform .3s}
.cb-note:hover .cb-cat{animation:cb-wig .6s ease}
@keyframes cb-wig{0%,100%{transform:rotate(-8deg)}25%{transform:rotate(12deg) scale(1.1)}60%{transform:rotate(-14deg)}}
.cb-hot{position:absolute;right:14px;top:-10px;background:#FF4D3D;color:#fff;font:800 11px 'Manrope',sans-serif;letter-spacing:.06em;padding:4px 10px;border-radius:99px;box-shadow:0 8px 12px -6px rgba(255,77,61,.7);animation:cb-flame 1.4s ease-in-out infinite}
@keyframes cb-flame{0%,100%{transform:scale(1)}50%{transform:scale(1.08)}}
.cb-t{font:700 27px 'Caveat',cursive;line-height:1.05;margin:6px 0 6px 18px}
.cb-d{font:500 14.5px 'Manrope',sans-serif;color:#4a4636;line-height:1.5;flex:1}
.cb-by{margin-top:12px;font:700 20px 'Caveat',cursive;color:#5a553f}
.cb-by small{display:block;font:500 12px 'Manrope',sans-serif;color:#7a7561;margin-top:2px}
.cb-stamp{position:absolute;right:14px;bottom:14px;font:800 12px 'Sora',sans-serif;letter-spacing:.14em;color:var(--stamp);border:2.5px solid var(--stamp);border-radius:8px;padding:3px 9px;transform:rotate(-12deg);opacity:.9;animation:cb-stampin .6s cubic-bezier(.2,1.8,.4,1) both;animation-delay:calc(var(--i,0)*75ms + 450ms);background:rgba(255,255,255,.35)}
@keyframes cb-stampin{0%{opacity:0;transform:rotate(-12deg) scale(2.6)}100%{opacity:.9;transform:rotate(-12deg) scale(1)}}
.cb-empty{text-align:center;padding:48px 10px}
.cb-empty div{font-size:68px;animation:cb-bob 2.6s ease-in-out infinite}
.cb-empty p{font:800 24px 'Sora',sans-serif;margin-top:6px}
.cb-empty small{display:block;color:#5B6E65;margin-top:4px}
@media (prefers-reduced-motion:reduce){.cb-mail,.cb-let,.cb-note,.cb-stamp,.cb-hot,.cb-sticker,.cb-empty div{animation:none!important;opacity:1}}
`;

export default function HostelAdminComplaints() {
  const { token } = useAuth();
  const api = useApi(token);
  const [d, setD] = useState(null);
  const [err, setErr] = useState("");
  const [status, setStatus] = useState("");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);

  const load = useCallback(async () => {
    const qs = "?page=" + page + "&limit=9" + (status ? "&status=" + encodeURIComponent(status) : "") + (q.trim() ? "&q=" + encodeURIComponent(q.trim()) : "");
    const r = await api("/api/hostel-admin/data/complaints" + qs);
    if (r.ok) { setD(r.data); setErr(""); } else setErr(r.data.message || "Could not load complaints");
  }, [api, page, status, q]);
  useEffect(() => { const t = setTimeout(load, 250); return () => clearTimeout(t); }, [load]);
  useEffect(() => { setPage(1); }, [status, q]);

  const s = d && d.summary;
  const pages = d ? Math.max(1, Math.ceil(d.total / d.limit)) : 1;

  return (
    <HzShell title="Complaints">
      <style>{CSS}</style>
      <div className="cb-hero">
        <div className="cb-row">
          <div>
            <span className="cb-kick">your hostel's</span>
            <h1 className="cb-h">Complaint Box</h1>
            <p className="cb-p">Everything your students put in the box lands here as a note. Wardens close them, you keep an eye on it.</p>
            <div className="cb-st">
              <div className="cb-sticker" style={{ "--r": "-3deg", "--i": 0 }}><em>{"\u{1F4EC}"}</em><div><b>{s ? <Num v={s.total} /> : "-"}</b><small>In the box</small></div></div>
              <div className="cb-sticker" style={{ "--r": "2deg", "--i": 1 }}><em>{"\u{1F195}"}</em><div><b>{s ? <Num v={s.open} /> : "-"}</b><small>Need action</small></div></div>
              <div className="cb-sticker" style={{ "--r": "-2deg", "--i": 2 }}><em>{"\u2705"}</em><div><b>{s ? <Num v={s.resolved} /> : "-"}</b><small>Resolved</small></div></div>
              <div className="cb-sticker" style={{ "--r": "3deg", "--i": 3 }}><em>{"\u{1F3AF}"}</em><div><b>{s ? <Num v={s.rate} f={(v) => Math.round(v) + "%"} /> : "-"}</b><small>Solved rate</small></div></div>
            </div>
          </div>
          <div className="cb-box" aria-hidden="true">
            <span className="cb-let">{"\u2709\uFE0F"}</span><span className="cb-let">{"\u{1F48C}"}</span><span className="cb-let">{"\u{1F4E9}"}</span>
            <span className="cb-mail">{"\u{1F4EE}"}</span>
          </div>
        </div>
      </div>

      {err && <div className="hz-err">{err}</div>}

      <div className="cb-bar">
        <SearchBox value={q} onChange={setQ} placeholder="Search the box" />
        <Link to="/warden/complaints" className="hz-btn"><MdOpenInNew /> Classic complaint desk</Link>
      </div>
      <div className="cb-chips">
        <button type="button" className={"cb-chip" + (status === "" ? " on" : "")} onClick={() => setStatus("")}>{"\u{1F4EC}"} All {s && <b>{s.total}</b>}</button>
        {d && d.statuses.map((x) => { const st = ST[stage(x.status)]; return (
          <button type="button" key={x.status} className={"cb-chip" + (status === x.status ? " on" : "")} onClick={() => setStatus(status === x.status ? "" : x.status)}>{st.em} {nice(x.status)} <b>{x.n}</b></button>
        ); })}
      </div>

      {!d && !err && <div className="hz-kpis hz-k4">{[0, 1, 2, 3].map((i) => <div key={i} className="hz-sk" style={{ height: 190 }} />)}</div>}
      {d && d.items.length === 0 && (
        <div className="cb-empty"><div>{"\u{1F4ED}"}</div><p>The box is empty</p><small>No complaints here. Your students are happy.</small></div>
      )}
      {d && d.items.length > 0 && (
        <div className="cb-board">
          {d.items.map((c, i) => {
            const k = stage(c.status || "");
            const st = ST[k];
            const cat = c.category || c.type || "";
            const hot = /urgent|high|emergency/i.test(String(c.priority || ""));
            return (
              <div key={c._id} className="cb-note" style={{ "--bg": st.bg, "--edge": st.edge, "--stamp": st.stamp, "--r": TILT[i % TILT.length] + "deg", "--i": i }}>
                <i className="cb-tape" />
                <span className="cb-cat">{emo(cat || c.title || c.subject)}</span>
                {hot && <span className="cb-hot">{"\u{1F525}"} URGENT</span>}
                <h3 className="cb-t">{c.title || c.subject || nice(cat || "Complaint")}</h3>
                <p className="cb-d">{c.description ? String(c.description).slice(0, 170) : "No details were written."}</p>
                <div className="cb-by">{"\u2014"} {c.studentName || "a student"}<small>{c.studentRoom ? "Room " + c.studentRoom + " | " : ""}{fmtD(c.createdAt)}{cat ? " | " + nice(cat) : ""}</small></div>
                <span className="cb-stamp">{st.label}</span>
              </div>
            );
          })}
        </div>
      )}
      <Pager page={page} pages={pages} setPage={setPage} />
    </HzShell>
  );
}
