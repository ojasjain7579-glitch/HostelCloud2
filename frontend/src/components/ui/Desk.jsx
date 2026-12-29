import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useApi } from "./Premium";
import { HzShell, Head, SearchBox, Seg } from "./Hz";
import { MdAdd, MdClose, MdOpenInNew } from "react-icons/md";
import EmptyArt from "./EmptyArt";

const CSS = `
.dk-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(310px,1fr));gap:16px}
.dk-c{position:relative;display:flex;flex-direction:column;background:#fff;border:1px solid var(--line);border-left:5px solid var(--c);border-radius:18px;padding:16px;box-shadow:var(--sh);animation:hz-up .5s backwards;animation-delay:calc(var(--i,0) * 45ms);transition:transform .2s,box-shadow .2s}
.dk-c:hover{transform:translateY(-4px);box-shadow:0 22px 32px -22px rgba(15,23,42,.5)}
.dk-mid{flex:1}
.dk-h{display:flex;gap:11px;align-items:center}
.dk-av{width:42px;height:42px;border-radius:13px;background:var(--c2);color:#0F172A;display:flex;align-items:center;justify-content:center;font:800 18px 'Sora',sans-serif;flex:none}
.dk-h b{display:block;font:800 15.5px 'Sora',sans-serif;letter-spacing:-.02em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dk-h small{display:block;color:var(--mute);font-size:12.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dk-bd{margin:11px 0 0;font-size:14px;line-height:1.55;color:var(--ink)}
.dk-l{display:flex;gap:8px;align-items:flex-start;margin-top:6px;font-size:13px;color:var(--mute);line-height:1.45}
.dk-l::before{content:"";width:5px;height:5px;border-radius:50%;background:var(--c);margin-top:7px;flex:none}
.dk-t{display:flex;gap:6px;flex-wrap:wrap;margin-top:10px}
.dk-n{margin-top:10px;background:var(--soft);border-left:3px solid var(--c);border-radius:8px;padding:8px 11px;font-size:13px;color:var(--ink)}
.dk-f{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-top:14px;padding-top:12px;border-top:1px dashed var(--line)}
.dk-f small{color:var(--mute);font-weight:600;font-size:12.5px}
.dk-ac{display:flex;gap:6px;flex-wrap:wrap;margin-left:auto}
.dk-bt{border:1.5px solid var(--line);background:#fff;color:var(--ink);font:800 12.5px 'Manrope',sans-serif;padding:7px 12px;border-radius:10px;cursor:pointer;transition:background .15s,border-color .15s,transform .15s}
.dk-bt:hover:not(:disabled){border-color:var(--ac,#1FCB8D);transform:translateY(-1px)}
.dk-bt.ok{background:var(--dk,#0F3D2E);border-color:var(--dk,#0F3D2E);color:#fff}
.dk-bt.no{color:#B91C1C;border-color:#FCA5A5}
.dk-bt:disabled{opacity:.5;cursor:not-allowed}
.dk-bd2{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:14px;align-items:start}
@media (max-width:1000px){.dk-bd2{grid-template-columns:minmax(0,1fr)}}
.dk-col{background:var(--soft);border:1px solid var(--line);border-radius:18px;padding:12px;min-width:0}
.dk-ch{display:flex;align-items:center;gap:10px;padding:4px 6px 4px}
.dk-ch i{width:12px;height:12px;border-radius:50%;background:var(--c)}
.dk-ch b{font:800 16px 'Sora',sans-serif}
.dk-ch small{margin-left:auto;font-weight:800;color:var(--mute)}
.dk-col .dk-c{margin-top:12px}
.dk-em{text-align:center;padding:48px 10px;color:var(--mute)}
.dk-em div{font-size:54px}
.dk-ph{background:linear-gradient(90deg,#e6ebe3 25%,#f3f6f0 50%,#e6ebe3 75%);background-size:200% 100%;animation:hz-sh 1.2s infinite;min-height:120px}
.dk-ov{position:fixed;inset:0;background:rgba(15,23,42,.5);z-index:70;animation:hz-in .2s both}
.dk-md{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:min(440px,calc(100vw - 24px));background:#fff;border-radius:22px;z-index:71;padding:22px;box-shadow:0 40px 80px -30px rgba(0,0,0,.6)}
.dk-md h3,.dk-dr h3{font:800 21px 'Sora',sans-serif;letter-spacing:-.03em}
.dk-dr{position:fixed;top:0;right:0;bottom:0;width:min(460px,100%);background:#fff;z-index:71;overflow:auto;padding:22px;box-shadow:-24px 0 40px rgba(0,0,0,.25);animation:dk-sl .3s cubic-bezier(.2,.8,.2,1)}
@keyframes dk-sl{from{transform:translateX(100%)}to{transform:none}}
.dk-l2{display:block;font-size:13px;font-weight:700;margin:14px 0 5px;color:var(--ink)}
.dk-i{width:100%;background:var(--soft);border:1.5px solid var(--line);border-radius:12px;padding:11px 13px;font:500 15px 'Manrope',sans-serif;color:var(--ink);outline:none}
.dk-i:focus{border-color:var(--ac,#1FCB8D);background:#fff;box-shadow:0 0 0 4px rgba(var(--glow,31,203,141),.18)}
.dk-row{display:flex;gap:10px;margin-top:16px}
.dk-row button{flex:1;height:46px;border-radius:14px;border:1.5px solid var(--line);background:#fff;font:800 14px 'Manrope',sans-serif;cursor:pointer;color:var(--ink)}
.dk-row button.ok{background:var(--dk,#0F3D2E);border-color:var(--dk,#0F3D2E);color:#fff}
.dk-row button:disabled{opacity:.55}
.dk-toast{position:fixed;left:50%;bottom:28px;transform:translateX(-50%);background:var(--dk,#0F172A);color:#fff;font-weight:700;padding:12px 22px;border-radius:99px;z-index:95;box-shadow:0 12px 24px rgba(0,0,0,.3)}
@media (prefers-reduced-motion:reduce){.dk-c,.dk-dr{animation:none}}
`;

export function AuthImg({ src, alt, className }) {
  const [u, setU] = useState("");
  useEffect(() => {
    let dead = false, url = "";
    fetch(src, { headers: { Authorization: "Bearer " + localStorage.getItem("token") } })
      .then((r) => (r.ok ? r.blob() : null))
      .then((b) => { if (b && !dead) { url = URL.createObjectURL(b); setU(url); } })
      .catch(() => {});
    return () => { dead = true; if (url) URL.revokeObjectURL(url); };
  }, [src]);
  return u ? <img className={className} src={u} alt={alt || ""} /> : <div className={"dk-ph " + (className || "")} />;
}

// One config driven page: filter chips, search, cards or a board, actions with an optional note, and a create form.
export function QueuePage(p) {
  const { kicker, title, sub, em, path, serverStatus, unwrap, statuses = [], defaultStatus, colors = {}, labels = {}, map, actions, create, classic, board, headerExtra, emptyEm = "\u{1F4ED}", emptyText = "Nothing here yet" } = p;
  const { token } = useAuth();
  const api = useApi(token);
  const [items, setItems] = useState(null);
  const [err, setErr] = useState("");
  const [st, setSt] = useState(defaultStatus || (statuses[0] ? statuses[0][0] : "all"));
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState("");
  const [toast, setToast] = useState("");
  const [ask, setAsk] = useState(null);
  const [note, setNote] = useState("");
  const [form, setForm] = useState(false);
  const [vals, setVals] = useState({});
  const [ferr, setFerr] = useState("");
  const [sending, setSending] = useState(false);
  const say = (m) => { setToast(m); setTimeout(() => setToast(""), 2800); };
  const key = serverStatus ? st : "";

  const load = useCallback(async () => {
    const url = typeof path === "function" ? path(key) : path;
    const r = await api(url);
    if (r.ok) {
      const a = unwrap ? unwrap(r.data) : Array.isArray(r.data) ? r.data : (r.data && (r.data.items || r.data.data)) || [];
      setItems(Array.isArray(a) ? a : []);
      setErr("");
    } else setErr((r.data && r.data.message) || "Could not load");
  }, [api, path, key]);
  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    if (!p.refreshMs) return undefined;
    const t = setInterval(() => { if (!document.hidden) load(); }, p.refreshMs);
    return () => clearInterval(t);
  }, [load, p.refreshMs]);

  const colOf = (k) => colors[k] || (statuses.find((s) => s[0] === k) || [])[2] || "#8A9A92";
  const labOf = (k) => labels[k] || (statuses.find((s) => s[0] === k) || [])[1] || String(k || "").replace(/[-_]/g, " ").replace(/^./, (c) => c.toUpperCase());

  const cards = (items || []).map((x) => Object.assign({ raw: x }, map(x)));
  const counts = {};
  cards.forEach((c) => { counts[c.status] = (counts[c.status] || 0) + 1; });
  const hit = (c) => !q.trim() || ((c.title || "") + " " + (c.sub || "") + " " + (c.body || "") + " " + (c.lines || []).join(" ")).toLowerCase().includes(q.trim().toLowerCase());
  const shown = cards.filter((c) => hit(c) && (board || serverStatus || st === "all" || c.status === st));
  const chips = serverStatus ? statuses.map((s) => [s[0], s[1]]) : [["all", "All (" + cards.length + ")"]].concat(statuses.map((s) => [s[0], s[1] + " (" + (counts[s[0]] || 0) + ")"]));

  const run = async (a, c, n) => {
    setBusy(c.id + a.label);
    try {
      const r = await a.run(api, n, c.raw);
      say(r && r.ok ? a.done || "Done" : (r && r.data && r.data.message) || "Could not complete");
    } catch (e) { say("Could not complete"); }
    setBusy("");
    load();
  };
  const click = (a, c) => {
    if (a.onClick) return a.onClick(c.raw, { say, api });
    if (a.confirm && !window.confirm(a.confirm)) return;
    if (a.ask) { setAsk({ a, c }); setNote(""); return; }
    run(a, c, "");
  };

  const openCreate = () => { const v = {}; create.fields.forEach((f) => { v[f.key] = f.def !== undefined ? f.def : ""; }); setVals(v); setFerr(""); setForm(true); };
  const send = async () => {
    for (const f of create.fields) { if (f.required && !String(vals[f.key] || "").trim()) { setFerr(f.label + " is required"); return; } }
    setSending(true);
    const r = await create.submit(api, vals);
    setSending(false);
    if (r && r.ok) { setForm(false); say(create.done || "Saved"); load(); } else setFerr((r && r.data && r.data.message) || "Could not save");
  };

  const renderCard = (c, i) => {
    const acts = (actions ? actions(c.raw, c) : []) || [];
    const col = colOf(c.status);
    return (
      <div className="dk-c" key={c.id || i} style={{ "--c": col, "--c2": col + "26", "--i": i }}>
        <div className="dk-mid">
          <div className="dk-h">
            <span className="dk-av">{c.em || (c.title || "?").charAt(0).toUpperCase()}</span>
            <div style={{ minWidth: 0, flex: 1 }}><b>{c.title}</b>{c.sub && <small>{c.sub}</small>}</div>
            <span className="hz-badge" style={{ background: col + "2A", color: "#14201C" }}>{labOf(c.status)}</span>
          </div>
          {c.body && <p className="dk-bd">{c.body}</p>}
          {(c.lines || []).filter(Boolean).map((l, k) => <div className="dk-l" key={k}>{l}</div>)}
          {(c.tags || []).filter(Boolean).length > 0 && <div className="dk-t">{c.tags.filter(Boolean).map((t) => <span key={t} className="hz-badge" style={{ background: "var(--soft)", color: "var(--ink)" }}>{t}</span>)}</div>}
          {c.note && <div className="dk-n"><b>{c.noteLabel || "Note"}:</b> {c.note}</div>}
        </div>
        <div className="dk-f">
          <small>{c.when}</small>
          <div className="dk-ac">
            {acts.map((a) => <button type="button" key={a.label} className={"dk-bt " + (a.tone || "")} disabled={busy === c.id + a.label} onClick={() => click(a, c)}>{a.label}</button>)}
          </div>
        </div>
      </div>
    );
  };

  return (
    <HzShell title={title}>
      <style>{CSS}</style>
      <Head kicker={kicker} em={em} title={title} sub={sub}>
        {classic && <Link to={classic} className="hz-btn"><MdOpenInNew /> Classic view</Link>}
        {create && <button type="button" className="hz-btn main" onClick={openCreate}><MdAdd /> {create.label}</button>}
      </Head>
      {headerExtra}
      {err && <div className="hz-err">{err}</div>}
      {!items && !err && <div className="dk-g">{[0, 1, 2].map((i) => <div key={i} className="dk-ph" style={{ borderRadius: 18, minHeight: 170 }} />)}</div>}

      {items && (
        <>
          <div className="hz-ctl" style={{ alignItems: "center" }}>
            {!board && statuses.length > 0 && <Seg value={st} onChange={setSt} items={chips} />}
            <SearchBox value={q} onChange={setQ} placeholder="Search" />
          </div>
          {board ? (
            <div className="dk-bd2" style={{ "--n": statuses.length }}>
              {statuses.map((s) => {
                const col = cards.filter((c) => c.status === s[0] && hit(c));
                return (
                  <div className="dk-col" key={s[0]}>
                    <div className="dk-ch" style={{ "--c": s[2] }}><i /><b>{s[1]}</b><small>{col.length}</small></div>
                    {col.length === 0 ? <div className="dk-em" style={{ padding: "26px 8px" }}><EmptyArt size={64} />Nothing here</div> : col.map(renderCard)}
                  </div>
                );
              })}
            </div>
          ) : shown.length === 0 ? (
            <div className="dk-em"><EmptyArt /><p style={{ fontWeight: 800, fontSize: 18, marginTop: 6 }}>{emptyText}</p></div>
          ) : (
            <div className="dk-g">{shown.map(renderCard)}</div>
          )}
        </>
      )}

      {ask && (
        <>
          <div className="dk-ov" onClick={() => setAsk(null)} />
          <div className="dk-md" role="dialog" aria-modal="true">
            <h3>{ask.a.label}</h3>
            <p style={{ color: "var(--mute)", marginTop: 4 }}>{ask.c.title}</p>
            <label className="dk-l2">{ask.a.noteLabel || "Add a note (optional)"}</label>
            <textarea className="dk-i" rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="The student will see this" />
            <div className="dk-row"><button type="button" onClick={() => setAsk(null)}>Cancel</button><button type="button" className="ok" onClick={() => { const x = ask; setAsk(null); run(x.a, x.c, note); }}>Confirm</button></div>
          </div>
        </>
      )}

      {form && create && (
        <>
          <div className="dk-ov" onClick={() => !sending && setForm(false)} />
          <aside className="dk-dr">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h3>{create.title || create.label}</h3>
              <button type="button" onClick={() => setForm(false)} aria-label="Close" style={{ background: "none", border: 0, fontSize: 24, cursor: "pointer" }}><MdClose /></button>
            </div>
            {ferr && <div className="hz-err" style={{ marginTop: 12 }}>{ferr}</div>}
            {create.fields.map((f) => (
              <div key={f.key}>
                <label className="dk-l2">{f.label}{f.required ? " *" : ""}</label>
                {f.type === "textarea" ? (
                  <textarea className="dk-i" rows={4} value={vals[f.key] || ""} placeholder={f.placeholder || ""} onChange={(e) => setVals((v) => Object.assign({}, v, { [f.key]: e.target.value }))} />
                ) : f.type === "select" ? (
                  <select className="dk-i" value={vals[f.key] || ""} onChange={(e) => setVals((v) => Object.assign({}, v, { [f.key]: e.target.value }))}>{f.options.map((o) => <option key={o[0]} value={o[0]}>{o[1]}</option>)}</select>
                ) : (
                  <input className="dk-i" type={f.type || "text"} value={vals[f.key] || ""} placeholder={f.placeholder || ""} onChange={(e) => setVals((v) => Object.assign({}, v, { [f.key]: e.target.value }))} />
                )}
              </div>
            ))}
            <div className="dk-row"><button type="button" onClick={() => setForm(false)}>Cancel</button><button type="button" className="ok" disabled={sending} onClick={send}>{sending ? "Saving..." : create.label}</button></div>
          </aside>
        </>
      )}
      {toast && <div className="dk-toast">{toast}</div>}
    </HzShell>
  );
}
