import { useState, useEffect, useCallback } from "react";
import { useAuth } from "../../context/AuthContext";
import { useApi } from "../../components/ui/Premium";
import { HzShell, Head, Seg, Badge, Num, inr, fmtD, ago } from "../../components/ui/Hz";
import EmptyArt from "../../components/ui/EmptyArt";
import { DAYS, DAY_LABEL, MEALS, normWeekly, normTimings, dayKey, printMenu, ymd } from "../../utils/messMenu";
import { MdPrint, MdAdd, MdDelete, MdSave, MdContentCopy } from "react-icons/md";

const COL = { pending: "#F5B400", leave_pending: "#FF6B3D", active: "#1FCB8D", left: "#8A9A92", rejected: "#FF6B3D" };
const LAB = { pending: "Wants to join", leave_pending: "Wants to leave", active: "Active", left: "Left", rejected: "Declined" };
const STD = ["Breakfast", "Lunch", "Snacks", "Dinner"];
const AV = ["#0891B2", "#6366F1", "#0E7490", "#14B8A6", "#64748B", "#8B5CF6"];

const CSS = `
.wm-k{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:12px}
@media (max-width:1000px){.wm-k{grid-template-columns:repeat(2,minmax(0,1fr))}}
.wm-kc{background:#fff;border:1px solid var(--line);border-top:3px solid var(--c);border-radius:16px;padding:12px 16px;box-shadow:var(--sh);animation:hz-up .5s backwards;animation-delay:calc(var(--i,0)*60ms)}
.wm-kc small{font:800 11.5px 'Manrope',sans-serif;letter-spacing:.1em;text-transform:uppercase;color:var(--mute)}
.wm-kc b{display:block;font:800 26px 'Sora',sans-serif;letter-spacing:-.03em}
.wm-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(310px,1fr));gap:16px}
.wm-c{background:#fff;border:1px solid var(--line);border-left:5px solid var(--c);border-radius:16px;padding:16px;box-shadow:var(--sh);animation:hz-up .5s backwards;animation-delay:calc(var(--i,0)*45ms);transition:transform .2s}
.wm-c:hover{transform:translateY(-3px)}
.wm-h{display:flex;gap:11px;align-items:center}
.wm-av{width:42px;height:42px;border-radius:12px;color:#fff;display:flex;align-items:center;justify-content:center;font:800 18px 'Sora',sans-serif;flex:none}
.wm-h b{display:block;font:800 15.5px 'Sora',sans-serif}
.wm-h small{color:var(--mute);font-size:12.5px}
.wm-p{margin:10px 0 0;font-size:13.5px;color:var(--mute)}
.wm-f{display:flex;gap:8px;justify-content:flex-end;margin-top:12px;padding-top:11px;border-top:1px dashed var(--line)}
.wm-b{border:1.5px solid var(--line);background:#fff;color:var(--ink);font:800 12.5px 'Manrope',sans-serif;padding:7px 14px;border-radius:10px;cursor:pointer}
.wm-b.ok{background:var(--dk);border-color:var(--dk);color:#fff}
.wm-b.no{color:#B91C1C;border-color:#FCA5A5}
.wm-b:disabled{opacity:.5}
.wm-tm{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}
@media (max-width:760px){.wm-tm{grid-template-columns:repeat(2,minmax(0,1fr))}}
.wm-wk{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:14px}
.wm-d{background:#fff;border:1px solid var(--line);border-radius:16px;padding:14px;box-shadow:var(--sh)}
.wm-d.today{border-color:var(--ac);box-shadow:0 14px 24px -18px rgba(var(--glow),.9)}
.wm-d h4{display:flex;justify-content:space-between;align-items:center;font:800 15px 'Sora',sans-serif;margin-bottom:6px}
.wm-d h4 span{font:800 10.5px 'Manrope',sans-serif;letter-spacing:.08em;background:var(--dk);color:#fff;padding:3px 9px;border-radius:99px}
.wm-l{display:block;font:800 11px 'Manrope',sans-serif;letter-spacing:.08em;text-transform:uppercase;color:var(--mute);margin:9px 0 4px}
.wm-i{width:100%;background:var(--soft);border:1.5px solid var(--line);border-radius:10px;padding:9px 11px;font:500 14px 'Manrope',sans-serif;color:var(--ink);outline:none;resize:vertical}
.wm-i:focus{border-color:var(--ac);background:#fff;box-shadow:0 0 0 3px rgba(var(--glow),.16)}
.wm-sp{background:#fff;border:1px solid var(--line);border-left:5px solid #F59E0B;border-radius:16px;padding:16px;box-shadow:var(--sh)}
.wm-sg{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}
@media (max-width:900px){.wm-sg{grid-template-columns:repeat(2,minmax(0,1fr))}}
.wm-sh{display:grid;grid-template-columns:170px minmax(0,1fr) auto;gap:10px;align-items:end;margin-bottom:6px}
@media (max-width:700px){.wm-sh{grid-template-columns:minmax(0,1fr)}}
.wm-bar{position:sticky;bottom:14px;z-index:6;display:flex;gap:12px;align-items:center;justify-content:space-between;flex-wrap:wrap;background:var(--dk);color:#fff;border-radius:16px;padding:12px 16px 12px 20px;box-shadow:0 26px 40px -18px rgba(0,0,0,.6)}
.wm-bar b{font:800 15px 'Sora',sans-serif}
.wm-bar button{height:42px;padding:0 22px;border:0;border-radius:12px;background:var(--acl);color:var(--dk);font:800 14px 'Manrope',sans-serif;cursor:pointer;display:inline-flex;gap:8px;align-items:center}
.wm-bar button:disabled{opacity:.6}
.wm-set{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;max-width:760px}
@media (max-width:700px){.wm-set{grid-template-columns:minmax(0,1fr)}}
.wm-tg{display:flex;gap:12px;align-items:center;background:var(--soft);border:1px solid var(--line);border-radius:14px;padding:12px 14px;cursor:pointer;grid-column:1/-1}
.wm-tg i{width:46px;height:26px;border-radius:99px;background:#CBD5E1;position:relative;flex:none;transition:background .2s}
.wm-tg i::after{content:"";position:absolute;left:3px;top:3px;width:20px;height:20px;border-radius:50%;background:#fff;transition:transform .2s;box-shadow:0 1px 3px rgba(0,0,0,.3)}
.wm-tg.on i{background:var(--ac)}
.wm-tg.on i::after{transform:translateX(20px)}
.wm-ch{display:flex;gap:8px;flex-wrap:wrap}
.wm-ch button{border:1.5px solid var(--line);background:#fff;color:var(--ink);font:700 13px 'Manrope',sans-serif;padding:7px 14px;border-radius:99px;cursor:pointer}
.wm-ch button.on{background:var(--dk);color:#fff;border-color:var(--dk)}
.wm-em{text-align:center;padding:40px 10px;color:var(--mute)}
.wm-t{position:fixed;left:50%;bottom:28px;transform:translateX(-50%);background:var(--dk);color:#fff;font-weight:700;padding:12px 22px;border-radius:99px;z-index:95}
@media (prefers-reduced-motion:reduce){.wm-kc,.wm-c{animation:none}}
`;

export default function WardenMessPro() {
  const { token, user } = useAuth();
  const api = useApi(token);
  const [tab, setTab] = useState("requests");
  const [weekly, setWeekly] = useState(normWeekly({}));
  const [timings, setTimings] = useState(normTimings({}));
  const [specials, setSpecials] = useState([]);
  const [dirty, setDirty] = useState("");
  const [cfg, setCfg] = useState(null);
  const [hname, setHname] = useState("");
  const [sum, setSum] = useState(null);
  const [reqs, setReqs] = useState(null);
  const [st, setSt] = useState("open");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState("");
  const [toast, setToast] = useState("");
  const say = (m) => { setToast(m); setTimeout(() => setToast(""), 3000); };

  const loadMenu = useCallback(async () => {
    const r = await api("/api/mess-menu");
    if (r.ok) {
      setWeekly(normWeekly(r.data.weekly)); setTimings(normTimings(r.data.timings));
      setSpecials((r.data.specials || []).map((s) => ({ id: s._id, date: String(s.date).slice(0, 10), title: s.title || "", breakfast: s.breakfast || "", lunch: s.lunch || "", snacks: s.snacks || "", dinner: s.dinner || "", note: s.note || "" })));
      setDirty("");
    }
  }, [api]);
  const loadCfg = useCallback(async () => {
    const r = await api("/api/mess/settings");
    if (r.ok) { setCfg(r.data.mess || {}); setHname(r.data.hostelName || ""); } else setErr((r.data && r.data.message) || "Could not load the mess");
  }, [api]);
  const loadReqs = useCallback(async () => {
    const r = await api("/api/mess/requests?status=" + st + "&page=1&limit=40");
    if (r.ok) setReqs(r.data.items || []); else setReqs([]);
  }, [api, st]);

  useEffect(() => { loadMenu(); loadCfg(); api("/api/mess/report").then((r) => r.ok && r.data && setSum(r.data.summary)); }, [api, loadMenu, loadCfg]);
  useEffect(() => { loadReqs(); }, [loadReqs]);

  const act = async (id, action) => {
    setBusy(id + action);
    const r = await api("/api/mess/requests/" + id, "PUT", { action });
    say(r.ok ? "Done" : (r.data && r.data.message) || "Could not complete");
    setBusy(""); loadReqs();
  };
  const setCell = (day, meal, v) => { setWeekly((w) => Object.assign({}, w, { [day]: Object.assign({}, w[day], { [meal]: v }) })); setDirty("weekly"); };
  const copyMon = () => { setWeekly((w) => { const o = Object.assign({}, w); ["tuesday", "wednesday", "thursday", "friday"].forEach((d) => { o[d] = Object.assign({}, w.monday); }); return o; }); setDirty("weekly"); say("Monday copied to Tuesday through Friday"); };
  const saveWeekly = async () => {
    setBusy("save");
    const r = await api("/api/mess-menu/weekly", "PUT", { weekly, timings });
    setBusy("");
    if (r.ok) { say("Weekly menu saved. Students can see it now."); setDirty(""); } else say((r.data && r.data.message) || "Could not save");
  };
  const upSp = (id, k, v) => { setSpecials((l) => l.map((x) => (x.id === id ? Object.assign({}, x, { [k]: v }) : x))); setDirty("specials"); };
  const addSp = () => { setSpecials((l) => l.concat([{ id: "n" + Date.now(), date: ymd(new Date()), title: "", breakfast: "", lunch: "", snacks: "", dinner: "", note: "" }])); setDirty("specials"); };
  const delSp = (id) => { setSpecials((l) => l.filter((x) => x.id !== id)); setDirty("specials"); };
  const saveSp = async () => {
    setBusy("save");
    const r = await api("/api/mess-menu/specials", "PUT", { specials: specials.map((s) => ({ date: s.date, title: s.title, breakfast: s.breakfast, lunch: s.lunch, snacks: s.snacks, dinner: s.dinner, note: s.note })) });
    setBusy("");
    if (r.ok) { say("Special days saved"); loadMenu(); } else say((r.data && r.data.message) || "Could not save");
  };

  const on = (n) => ((cfg && cfg.meals) || []).some((x) => String(x).toLowerCase() === n.toLowerCase());
  const togMeal = (n) => setCfg((c) => { const cur = (c.meals || []).slice(); const i = cur.findIndex((x) => String(x).toLowerCase() === n.toLowerCase()); if (i >= 0) cur.splice(i, 1); else cur.push(n); return Object.assign({}, c, { meals: cur }); });
  const saveCfg = async () => {
    setBusy("cfg");
    const body = { enabled: !!cfg.enabled, name: cfg.name || "", monthlyFee: Number(cfg.monthlyFee) || 0, meals: cfg.meals || [], description: cfg.description || "", weeklyMenu: cfg.weeklyMenu || {} };
    ["menu", "weekendSpecial", "festivalSpecial"].forEach((k) => { if (cfg[k] !== undefined) body[k] = cfg[k]; });
    const r = await api("/api/mess/settings", "PUT", body);
    setBusy("");
    say(r.ok ? (cfg.enabled ? "Mess saved. Students in your hostel can see it." : "Mess saved, it is switched off") : (r.data && r.data.message) || "Could not save");
    loadCfg();
  };
  const today = dayKey(new Date());
  const doPrint = () => printMenu(hname || (user && user.hostelName) || "", { weekly, timings, specials });
  const sortedSp = specials.slice().sort((a, b) => String(a.date).localeCompare(String(b.date)));

  return (
    <HzShell title="Mess">
      <style>{CSS}</style>
      <Head kicker="Warden" title="Mess" sub="Run your hostel mess: requests, the daily menu, special days and the setup.">
        <button type="button" className="hz-btn" onClick={doPrint}><MdPrint /> Print weekly menu</button>
      </Head>
      {err && <div className="hz-err">{err}</div>}

      {sum && (
        <div className="wm-k">
          {[["Active members", sum.active, "#1FCB8D"], ["Waiting", sum.pending, "#F5B400"], ["Leaving", sum.leaving, "#FF6B3D"], ["Coverage", sum.coverage, "#3B82F6", (v) => Math.round(v) + "%"], ["Mess collected", sum.collected, "#8B5CF6", (v) => inr(Math.round(v))]].map((t, i) => (
            <div className="wm-kc" key={t[0]} style={{ "--c": t[2], "--i": i }}><small>{t[0]}</small><b><Num v={t[1]} f={t[3]} /></b></div>
          ))}
        </div>
      )}

      <div className="hz-ctl">
        <Seg value={tab} onChange={setTab} items={[["requests", "Requests"], ["weekly", "Weekly menu"], ["specials", "Special days"], ["setup", "Mess setup"]]} />
      </div>

      {tab === "requests" && (
        <>
          <Seg value={st} onChange={setSt} items={[["open", "Needs action"], ["active", "Active"], ["all", "All"]]} />
          {!reqs ? <div className="hz-sk" style={{ height: 160 }} /> : reqs.length === 0 ? (
            <div className="wm-em"><EmptyArt /><p style={{ fontWeight: 800, fontSize: 18, color: "var(--ink)" }}>No mess requests here</p></div>
          ) : (
            <div className="wm-g">
              {reqs.map((x, i) => {
                const s = x.student || {};
                return (
                  <div className="wm-c" key={x._id} style={{ "--c": COL[x.status] || "#8A9A92", "--i": i }}>
                    <div className="wm-h">
                      <span className="wm-av" style={{ background: AV[i % AV.length] }}>{(s.name || "S").charAt(0).toUpperCase()}</span>
                      <div style={{ minWidth: 0, flex: 1 }}><b>{s.name || "Student"}</b><small>Room {s.roomNumber || "-"} | {ago(x.createdAt)}</small></div>
                      <Badge color={COL[x.status] || "#8A9A92"}>{LAB[x.status] || x.status}</Badge>
                    </div>
                    <p className="wm-p">{(x.meals || []).join(", ")}{x.fee ? " | " + inr(x.fee) + " per month" : ""}{x.startDate ? " | since " + fmtD(x.startDate) : ""}</p>
                    {x.note && <p className="wm-p">Student note: {x.note}</p>}
                    {(x.status === "pending" || x.status === "leave_pending") && (
                      <div className="wm-f">
                        <button type="button" className="wm-b no" disabled={busy === x._id + "reject"} onClick={() => act(x._id, "reject")}>{x.status === "pending" ? "Decline" : "Keep in mess"}</button>
                        <button type="button" className="wm-b ok" disabled={busy === x._id + "approve"} onClick={() => act(x._id, "approve")}>{x.status === "pending" ? "Approve" : "Allow leaving"}</button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {tab === "weekly" && (
        <>
          <div className="hz-card" style={{ animation: "none" }}>
            <p className="hz-h">Meal timings</p>
            <p className="hz-sub" style={{ marginBottom: 10 }}>Shown to students next to each meal.</p>
            <div className="wm-tm">{MEALS.map((m) => (<div key={m[0]}><label className="wm-l" style={{ marginTop: 0 }}>{m[1]}</label><input className="wm-i" value={timings[m[0]] || ""} onChange={(e) => { setTimings((t) => Object.assign({}, t, { [m[0]]: e.target.value })); setDirty("weekly"); }} /></div>))}</div>
          </div>
          <div className="hz-ctl"><button type="button" className="hz-btn" onClick={copyMon}><MdContentCopy /> Copy Monday to Tuesday through Friday</button></div>
          <div className="wm-wk">
            {DAYS.map((d) => (
              <div className={"wm-d" + (d === today ? " today" : "")} key={d}>
                <h4>{DAY_LABEL[d]}{d === today && <span>TODAY</span>}</h4>
                {MEALS.map((m) => (
                  <div key={m[0]}><label className="wm-l">{m[1]}</label><textarea className="wm-i" rows={2} placeholder="e.g. Poha, Tea" value={weekly[d][m[0]]} onChange={(e) => setCell(d, m[0], e.target.value)} /></div>
                ))}
              </div>
            ))}
          </div>
          <p className="hz-sub">Separate the items with a comma or a new line.</p>
        </>
      )}

      {tab === "specials" && (
        <>
          <div className="hz-ctl"><button type="button" className="hz-btn main" onClick={addSp}><MdAdd /> Add a special day</button></div>
          {sortedSp.length === 0 ? (
            <div className="wm-em"><EmptyArt /><p style={{ fontWeight: 800, fontSize: 18, color: "var(--ink)" }}>No special days yet</p><p>Add a festival or a treat. On that date students see this menu instead of the usual one.</p></div>
          ) : (
            <div style={{ display: "grid", gap: 14 }}>
              {sortedSp.map((s) => (
                <div className="wm-sp" key={s.id}>
                  <div className="wm-sh">
                    <div><label className="wm-l" style={{ marginTop: 0 }}>Date</label><input className="wm-i" type="date" value={s.date} onChange={(e) => upSp(s.id, "date", e.target.value)} /></div>
                    <div><label className="wm-l" style={{ marginTop: 0 }}>Occasion</label><input className="wm-i" placeholder="e.g. Diwali dinner" value={s.title} onChange={(e) => upSp(s.id, "title", e.target.value)} /></div>
                    <button type="button" className="wm-b no" onClick={() => delSp(s.id)} aria-label="Delete special day"><MdDelete /></button>
                  </div>
                  <div className="wm-sg">{MEALS.map((m) => (<div key={m[0]}><label className="wm-l">{m[1]}</label><input className="wm-i" placeholder="Leave empty to keep the usual" value={s[m[0]]} onChange={(e) => upSp(s.id, m[0], e.target.value)} /></div>))}</div>
                  <label className="wm-l">Note for students</label>
                  <input className="wm-i" value={s.note} onChange={(e) => upSp(s.id, "note", e.target.value)} />
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {tab === "setup" && cfg && (
        <div className="hz-card" style={{ animation: "none" }}>
          <p className="hz-h">Your hostel mess</p>
          <p className="hz-sub" style={{ marginBottom: 14 }}>{hname || "Your hostel"}. Students of this hostel see this mess and can ask to join.</p>
          <div className="wm-set">
            <div className={"wm-tg" + (cfg.enabled ? " on" : "")} onClick={() => setCfg((c) => Object.assign({}, c, { enabled: !c.enabled }))} role="switch" aria-checked={!!cfg.enabled}><i /><div><b>{cfg.enabled ? "Mess is running" : "Mess is switched off"}</b><br /><small style={{ color: "var(--mute)" }}>{cfg.enabled ? "Students can join" : "Students see that there is no mess yet"}</small></div></div>
            <div><label className="wm-l">Mess name</label><input className="wm-i" value={cfg.name || ""} onChange={(e) => setCfg((c) => Object.assign({}, c, { name: e.target.value }))} /></div>
            <div><label className="wm-l">Monthly fee</label><input className="wm-i" inputMode="numeric" value={cfg.monthlyFee == null ? "" : cfg.monthlyFee} onChange={(e) => setCfg((c) => Object.assign({}, c, { monthlyFee: e.target.value.replace(/\D/g, "") }))} /></div>
            <div style={{ gridColumn: "1/-1" }}><label className="wm-l">Meals included</label><div className="wm-ch">{STD.map((n) => <button type="button" key={n} className={on(n) ? "on" : ""} onClick={() => togMeal(n)}>{n}</button>)}</div></div>
            <div style={{ gridColumn: "1/-1" }}><label className="wm-l">About the mess</label><textarea className="wm-i" rows={3} value={cfg.description || ""} onChange={(e) => setCfg((c) => Object.assign({}, c, { description: e.target.value }))} /></div>
          </div>
          <button type="button" className="hz-btn main" style={{ marginTop: 16 }} disabled={busy === "cfg"} onClick={saveCfg}><MdSave /> {busy === "cfg" ? "Saving..." : "Save mess"}</button>
        </div>
      )}

      {(dirty === "weekly" || dirty === "specials") && (
        <div className="wm-bar">
          <b>You have unsaved changes</b>
          <button type="button" disabled={busy === "save"} onClick={dirty === "weekly" ? saveWeekly : saveSp}><MdSave /> {busy === "save" ? "Saving..." : dirty === "weekly" ? "Save weekly menu" : "Save special days"}</button>
        </div>
      )}
      {toast && <div className="wm-t">{toast}</div>}
    </HzShell>
  );
}
