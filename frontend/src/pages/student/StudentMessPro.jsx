import { useState, useEffect, useCallback } from "react";
import { useAuth } from "../../context/AuthContext";
import { useApi } from "../../components/ui/Premium";
import { HzShell, Head, Card, Badge, inr, fmtD, ago } from "../../components/ui/Hz";
import IconTile from "../../components/ui/IconTile";
import EmptyArt from "../../components/ui/EmptyArt";
import { DAY_LABEL, MEALS, dayKey, dayPlan, items, specialOn, weekDates, ymd, printMenu } from "../../utils/messMenu";
import { MdPrint } from "react-icons/md";

const ST = {
  pending: ["#F5B400", "Waiting for your warden", "Your request to join is with the warden."],
  active: ["#1FCB8D", "You are in the mess", "Meals are part of your monthly bill."],
  leave_pending: ["#FF6B3D", "Leaving, waiting for your warden", "Your request to leave is with the warden."],
  left: ["#8A9A92", "Left the mess", ""],
  rejected: ["#FF6B3D", "Request declined", ""],
};
const TONE = ["amber", "blue", "rose", "violet"];

const CSS = `
@keyframes sm-in{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}
.sm-g{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.35fr);gap:18px}
@media (max-width:1000px){.sm-g{grid-template-columns:minmax(0,1fr)}}
.sm-g>*{min-width:0}
.sm-big{font:800 clamp(28px,3.4vw,40px) 'Sora',sans-serif;letter-spacing:-.04em;line-height:1.1}
.sm-sub{color:rgba(255,255,255,.75);margin-top:6px}
.sm-k{font:800 11.5px 'Manrope',sans-serif;letter-spacing:.16em;color:var(--acl)}
.sm-ch{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}
.sm-ch span{font:700 13px 'Manrope',sans-serif;padding:6px 14px;border-radius:99px;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.22)}
.sm-bt{display:inline-flex;align-items:center;justify-content:center;height:48px;padding:0 24px;margin-top:18px;border:0;border-radius:14px;background:var(--acl);color:var(--dk);font:800 15px 'Manrope',sans-serif;cursor:pointer;transition:transform .15s}
.sm-bt:hover{transform:translateY(-3px)}
.sm-bt:disabled{opacity:.55;cursor:not-allowed}
.sm-mt{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
@media (max-width:560px){.sm-mt{grid-template-columns:minmax(0,1fr)}}
.sm-m{border:1px solid var(--line);border-radius:18px;padding:14px 15px;background:#fff;animation:sm-in .5s backwards;animation-delay:calc(var(--i,0)*80ms);transition:transform .2s,box-shadow .2s}
.sm-m:hover{transform:translateY(-4px);box-shadow:0 20px 28px -22px rgba(15,42,74,.55)}
.sm-mh{display:flex;gap:11px;align-items:center}
.sm-mh b{display:block;font:800 15px 'Sora',sans-serif;letter-spacing:-.02em}
.sm-mh small{color:var(--mute);font-size:12px;font-weight:700}
.sm-m ul{list-style:none;margin:12px 0 0;padding:0;display:grid;gap:6px}
.sm-m li{font-size:14px;padding:6px 10px;background:var(--soft);border-radius:9px}
.sm-m .no{color:var(--mute);font-size:13.5px;margin-top:12px}
.sm-sp{display:inline-block;font:800 11px 'Manrope',sans-serif;letter-spacing:.08em;background:#FEF3C7;color:#92400E;padding:4px 12px;border-radius:99px;margin-bottom:10px}
.sm-wk{display:grid;grid-template-columns:repeat(7,minmax(168px,1fr));gap:10px;overflow-x:auto;padding-bottom:6px}
.sm-d{border:1px solid var(--line);border-radius:16px;background:#fff;overflow:hidden;animation:sm-in .5s backwards;animation-delay:calc(var(--i,0)*50ms)}
.sm-d.today{border-color:var(--ac);box-shadow:0 14px 24px -18px rgba(var(--glow),.9)}
.sm-d.spd{background:#FFFBEB}
.sm-dh{padding:10px 12px;background:var(--soft);border-bottom:1px solid var(--line)}
.sm-d.today .sm-dh{background:var(--dk);color:#fff}
.sm-dh b{display:block;font:800 14px 'Sora',sans-serif}
.sm-dh small{font-size:11.5px;font-weight:700;color:var(--mute)}
.sm-d.today .sm-dh small{color:var(--acl)}
.sm-dh em{display:block;font-style:normal;font:800 10.5px 'Manrope',sans-serif;letter-spacing:.06em;color:#B45309;margin-top:2px}
.sm-d.today .sm-dh em{color:#FDE68A}
.sm-ml{padding:9px 12px;border-top:1px dashed var(--line);font-size:12.5px;line-height:1.45}
.sm-ml:first-of-type{border-top:0}
.sm-ml small{display:block;font:800 10.5px 'Manrope',sans-serif;letter-spacing:.08em;text-transform:uppercase;color:var(--mute)}
.sm-ml.no span{color:var(--mute)}
.sm-sl{display:grid;gap:10px}
.sm-s{display:grid;grid-template-columns:70px minmax(0,1fr);gap:14px;align-items:start;border:1px solid var(--line);border-left:5px solid #F59E0B;border-radius:14px;padding:12px 14px;background:#fff}
.sm-dt{text-align:center;background:#FEF3C7;color:#92400E;border-radius:12px;padding:6px 0}
.sm-dt b{display:block;font:800 22px 'Sora',sans-serif;line-height:1.1}
.sm-dt small{font:800 10.5px 'Manrope',sans-serif;letter-spacing:.08em}
.sm-s b.t{display:block;font:800 15.5px 'Sora',sans-serif}
.sm-s p{margin:3px 0 0;font-size:13.5px;color:var(--mute);line-height:1.5}
.sm-h{display:flex;gap:12px;align-items:center;padding:11px 0;border-top:1px dashed var(--line)}
.sm-h:first-child{border-top:0}
.sm-h small{color:var(--mute);font-size:12.5px}
.sm-ov{position:fixed;inset:0;background:rgba(15,23,42,.5);z-index:70}
.sm-md{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:min(430px,calc(100vw - 24px));background:#fff;border-radius:22px;z-index:71;padding:22px;box-shadow:0 40px 80px -30px rgba(0,0,0,.6)}
.sm-md h3{font:800 21px 'Sora',sans-serif;letter-spacing:-.03em}
.sm-md textarea{width:100%;margin-top:12px;background:var(--soft);border:1.5px solid var(--line);border-radius:12px;padding:11px 13px;font:500 15px 'Manrope',sans-serif;outline:none}
.sm-row{display:flex;gap:10px;margin-top:14px}
.sm-row button{flex:1;height:46px;border-radius:12px;border:1.5px solid var(--line);background:#fff;font:800 14px 'Manrope',sans-serif;cursor:pointer}
.sm-row button.ok{background:var(--dk);border-color:var(--dk);color:#fff}
.sm-t{position:fixed;left:50%;bottom:28px;transform:translateX(-50%);background:var(--dk);color:#fff;font-weight:700;padding:12px 22px;border-radius:99px;z-index:95}
@media (prefers-reduced-motion:reduce){.sm-m,.sm-d{animation:none}}
`;

export default function StudentMessPro() {
  const { token } = useAuth();
  const api = useApi(token);
  const [d, setD] = useState(null);
  const [menu, setMenu] = useState({ weekly: {}, timings: {}, specials: [] });
  const [err, setErr] = useState("");
  const [ask, setAsk] = useState(null);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState("");
  const say = (m) => { setToast(m); setTimeout(() => setToast(""), 3000); };

  const load = useCallback(async () => {
    const [a, b] = await Promise.all([api("/api/mess/my"), api("/api/mess-menu")]);
    if (a.ok) { setD(a.data); setErr(""); } else setErr((a.data && a.data.message) || "Could not load the mess");
    if (b.ok) setMenu(b.data);
  }, [api]);
  useEffect(() => { load(); }, [load]);

  const run = async () => {
    setBusy(true);
    const r = ask === "join" ? await api("/api/mess/join", "POST", { note }) : await api("/api/mess/leave", "POST", { note });
    setBusy(false);
    say(r.ok ? (ask === "join" ? "Request sent to your warden" : "Leave request sent") : (r.data && r.data.message) || "Could not complete");
    setAsk(null); setNote(""); load();
  };
  const cancel = async () => {
    if (!window.confirm("Cancel your request to join?")) return;
    const r = await api("/api/mess/cancel-join", "POST");
    say(r.ok ? "Request cancelled" : (r.data && r.data.message) || "Could not cancel");
    load();
  };

  const m = (d && d.mess) || {};
  const cur = d && d.current;
  const st = cur ? ST[cur.status] || ST.pending : null;
  const today = new Date();
  const plan = dayPlan(menu, today);
  const week = weekDates(today);
  const meals = Array.isArray(m.meals) ? m.meals : [];
  const upcoming = (menu.specials || []).filter((s) => String(s.date).slice(0, 10) >= ymd(today)).slice(0, 8);
  const hasAny = plan.meals.some((x) => items(x.text).length);
  const hostel = (d && d.hostelName) || "";

  return (
    <HzShell title="Mess">
      <style>{CSS}</style>
      <Head kicker="Student" title="Hostel mess" sub={hostel ? "The mess of " + hostel : "Join the mess and see what is cooking."}>
        <button type="button" className="hz-btn" onClick={() => printMenu(hostel, menu)}><MdPrint /> Print weekly menu</button>
      </Head>
      {err && <div className="hz-err">{err}</div>}
      {!d && !err && <div className="hz-sk" style={{ height: 260 }} />}

      {d && (
        <>
          <div className="sm-g">
            <Card i={0} dark>
              {m.enabled === false ? (
                <><p className="sm-k">YOUR HOSTEL</p><p className="sm-big">No mess here yet</p><p className="sm-sub">Your warden has not started a mess for this hostel.</p></>
              ) : cur ? (
                <>
                  <p className="sm-k">YOUR MESS</p>
                  <p className="sm-big">{st[1]}</p>
                  <p className="sm-sub">{st[2]}</p>
                  <div className="sm-ch">{cur.fee ? <span>{inr(cur.fee)} per month</span> : null}{(cur.meals || []).map((x) => <span key={x}>{x}</span>)}{cur.startDate ? <span>Since {fmtD(cur.startDate)}</span> : null}</div>
                  {cur.wardenNote && <p className="sm-sub">Warden: {cur.wardenNote}</p>}
                  {cur.status === "pending" && <button type="button" className="sm-bt" onClick={cancel}>Cancel request</button>}
                  {cur.status === "active" && <button type="button" className="sm-bt" onClick={() => { setAsk("leave"); setNote(""); }}>Leave the mess</button>}
                </>
              ) : (
                <>
                  <p className="sm-k">{String(m.name || "HOSTEL MESS").toUpperCase()}</p>
                  <p className="sm-big">{inr(m.monthlyFee)} <span style={{ fontSize: 16, opacity: 0.7 }}>/ month</span></p>
                  {m.description && <p className="sm-sub">{m.description}</p>}
                  <div className="sm-ch">{meals.map((x) => <span key={x}>{x}</span>)}</div>
                  <button type="button" className="sm-bt" disabled={!d.hasRoom} onClick={() => { setAsk("join"); setNote(""); }}>Join the mess</button>
                  {!d.hasRoom && <p className="sm-sub">You need a room before you can join.</p>}
                </>
              )}
            </Card>

            <Card i={1} title="Today's menu" sub={today.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}>
              {plan.special && <span className="sm-sp">SPECIAL DAY{plan.special.title ? ": " + plan.special.title.toUpperCase() : ""}</span>}
              {!hasAny ? <div style={{ textAlign: "center", padding: "10px 0", color: "var(--mute)" }}><EmptyArt size={70} />The menu for today has not been added yet.</div> : (
                <div className="sm-mt">
                  {plan.meals.map((x, i) => (
                    <div className="sm-m" key={x.key} style={{ "--i": i }}>
                      <div className="sm-mh"><IconTile icon={x.label.charAt(0)} tone={TONE[i]} size={38} /><div><b>{x.label}</b><small>{x.time}</small></div></div>
                      {items(x.text).length ? <ul>{items(x.text).map((it, k) => <li key={k}>{it}</li>)}</ul> : <p className="no">Not added</p>}
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>

          <Card i={2} title="This week" sub="Monday to Sunday. Today is highlighted, special days are shaded.">
            <div className="sm-wk">
              {week.map((dt, i) => {
                const p = dayPlan(menu, dt);
                const isToday = ymd(dt) === ymd(today);
                return (
                  <div className={"sm-d" + (isToday ? " today" : "") + (p.special ? " spd" : "")} key={i} style={{ "--i": i }}>
                    <div className="sm-dh"><b>{DAY_LABEL[dayKey(dt)]}</b><small>{dt.getDate() + " " + dt.toLocaleString("en-IN", { month: "short" })}{isToday ? " | Today" : ""}</small>{p.special && <em>{(p.special.title || "SPECIAL DAY").toUpperCase()}</em>}</div>
                    {p.meals.map((x) => (
                      <div className={"sm-ml" + (items(x.text).length ? "" : " no")} key={x.key}><small>{x.label}</small><span>{items(x.text).length ? items(x.text).join(", ") : "-"}</span></div>
                    ))}
                  </div>
                );
              })}
            </div>
          </Card>

          {upcoming.length > 0 && (
            <Card i={3} title="Special days coming up" sub="Festivals and treats">
              <div className="sm-sl">
                {upcoming.map((s) => {
                  const dt = new Date(String(s.date).slice(0, 10) + "T12:00:00");
                  return (
                    <div className="sm-s" key={s._id}>
                      <div className="sm-dt"><b>{dt.getDate()}</b><small>{dt.toLocaleString("en-IN", { month: "short" }).toUpperCase()}</small></div>
                      <div>
                        <b className="t">{s.title || "Special day"}</b>
                        <p>{MEALS.filter((x) => items(s[x[0]]).length).map((x) => x[1] + ": " + items(s[x[0]]).join(", ")).join(" | ") || "Menu will be shared soon"}</p>
                        {s.note && <p>{s.note}</p>}
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          )}

          {(d.history || []).length > 0 && (
            <Card i={4} title="Your mess history">
              {d.history.map((h) => {
                const s = ST[h.status] || ST.pending;
                return (
                  <div className="sm-h" key={h._id}>
                    <div style={{ flex: 1, minWidth: 0 }}><b>{h.fee ? inr(h.fee) + " per month" : "Mess"}</b><br /><small>{h.startDate ? fmtD(h.startDate) : ago(h.createdAt)}{h.endDate ? " to " + fmtD(h.endDate) : ""}</small></div>
                    <Badge color={s[0]}>{s[1]}</Badge>
                  </div>
                );
              })}
            </Card>
          )}
        </>
      )}

      {ask && (
        <>
          <div className="sm-ov" onClick={() => !busy && setAsk(null)} />
          <div className="sm-md" role="dialog" aria-modal="true">
            <h3>{ask === "join" ? "Join the mess" : "Leave the mess"}</h3>
            <p style={{ color: "var(--mute)", marginTop: 4 }}>{ask === "join" ? "Your warden will approve it." : "Your warden will confirm when you stop."}</p>
            <textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Add a note (optional)" />
            <div className="sm-row"><button type="button" onClick={() => setAsk(null)}>Cancel</button><button type="button" className="ok" disabled={busy} onClick={run}>{busy ? "Sending..." : "Send request"}</button></div>
          </div>
        </>
      )}
      {toast && <div className="sm-t">{toast}</div>}
    </HzShell>
  );
}
