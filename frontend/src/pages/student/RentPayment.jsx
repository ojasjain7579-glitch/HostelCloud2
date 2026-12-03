import { useState, useEffect, useCallback } from "react";
import { useAuth } from "../../context/AuthContext";
import { useApi } from "../../components/ui/Premium";
import { HzShell, Head, Card, Num, Seg, C, inr, fmtD } from "../../components/ui/Hz";
import ReceiptModal from "../../components/rent/ReceiptModal";
import { downloadReceiptPdf } from "../../utils/receipt";

const DAY = 86400000;
const tot = (p) => Number(p.amount || 0) + Number(p.messFee || 0) + Number(p.lateFee || 0);
const ST = { paid: [C.mint, "Paid"], pending: [C.sun, "Pending"], overdue: [C.coral, "Overdue"] };
const METHODS = [["upi", "UPI", "GPay, PhonePe, Paytm", "\u{1F4F2}"], ["card", "Card", "Debit or credit card", "\u{1F4B3}"], ["netbanking", "Net banking", "All major banks", "\u{1F3E6}"]];
const STAGES = ["Contacting your bank", "Verifying the payment", "Confirming with HostelCloud"];
const MN = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];
const CONF = ["#3B9BFF", "#F5B400", "#F0529C", "#1FCB8D", "#8B6CFF", "#FF6B3D"];
const when = (p) => {
  if (p.status === "paid") return "";
  if (p.lateDays > 0) return "Late by " + p.lateDays + (p.lateDays > 1 ? " days" : " day");
  const dl = Math.floor((new Date(p.dueDate) - Date.now()) / DAY);
  return dl <= 0 ? "Due today" : "Due in " + dl + (dl > 1 ? " days" : " day");
};

const CSS = `
@keyframes rp-pop{from{opacity:0;transform:translateY(18px) scale(.96)}to{opacity:1;transform:none}}
@keyframes rp-spin{to{transform:rotate(360deg)}}
@keyframes rp-draw{from{stroke-dashoffset:60}to{stroke-dashoffset:0}}
@keyframes rp-fall{0%{transform:translateY(-20px) rotate(0);opacity:1}100%{transform:translateY(420px) rotate(540deg);opacity:0}}
@keyframes rp-ring{0%{transform:scale(.6);opacity:.9}100%{transform:scale(1.5);opacity:0}}
.rp-top{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:18px}
@media (max-width:1000px){.rp-top{grid-template-columns:minmax(0,1fr)}}
.rp-top>*{min-width:0}
.rp-hero small{font:800 11.5px 'Manrope',sans-serif;letter-spacing:.14em;text-transform:uppercase;color:var(--acl)}
.rp-hero b{display:block;font:800 clamp(36px,4.4vw,54px) 'Sora',sans-serif;letter-spacing:-.04em;line-height:1.05;margin-top:4px}
.rp-chip{display:inline-block;margin-top:8px;font:800 12.5px 'Manrope',sans-serif;padding:4px 12px;border-radius:99px;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.25)}
.rp-chip.late{background:#FB7185;border-color:#FB7185}
.rp-lines{display:grid;gap:6px;margin-top:14px;font-size:14px;color:rgba(255,255,255,.8)}
.rp-lines div{display:flex;justify-content:space-between;max-width:320px}
.rp-lines i{font-style:normal;color:#fff;font-weight:800}
.rp-go{display:inline-flex;align-items:center;gap:8px;height:50px;padding:0 28px;margin-top:18px;border:0;border-radius:99px;background:var(--acl);color:var(--dk);font:800 15.5px 'Manrope',sans-serif;cursor:pointer;transition:transform .15s}
.rp-go:hover{transform:translateY(-3px)}
.rp-go:disabled{opacity:.6;cursor:not-allowed;transform:none}
.rp-yr{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:6px;margin:6px 0 14px}
.rp-m{aspect-ratio:1/1;border-radius:50%;display:flex;align-items:center;justify-content:center;font:800 11px 'Manrope',sans-serif;background:var(--soft);color:var(--mute);border:2px solid transparent}
.rp-m.paid{background:var(--ac);color:#fff}
.rp-m.due{border-color:#F5B400;color:#B45309}
.rp-m.late{background:#FB7185;color:#fff}
.rp-sum{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.rp-s{background:var(--soft);border:1px solid var(--line);border-radius:14px;padding:11px 13px}
.rp-s b{display:block;font:800 21px 'Sora',sans-serif;letter-spacing:-.03em}
.rp-s span{font-size:12.5px;font-weight:700;color:var(--mute)}
.rp-list{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:16px}
.rp-b{position:relative;background:#fff;border:1px solid var(--line);border-left:6px solid var(--c);border-radius:20px;padding:16px 16px 14px;animation:rp-pop .5s both;animation-delay:calc(var(--i,0)*50ms);transition:transform .2s,box-shadow .2s}
.rp-b:hover{transform:translateY(-4px);box-shadow:0 22px 30px -22px rgba(15,42,74,.55)}
.rp-bh{display:flex;justify-content:space-between;align-items:flex-start;gap:10px}
.rp-bh b{font:800 17px 'Sora',sans-serif;letter-spacing:-.02em}
.rp-bh small{display:block;color:var(--mute);font-size:12.5px;font-weight:600;margin-top:2px}
.rp-amt{font:800 28px 'Sora',sans-serif;letter-spacing:-.035em;margin:10px 0 4px}
.rp-ln{display:flex;justify-content:space-between;font-size:13px;color:var(--mute);padding:2px 0}
.rp-ln i{font-style:normal;color:var(--ink);font-weight:700}
.rp-wh{margin-top:8px;font:800 12.5px 'Manrope',sans-serif;color:var(--c)}
.rp-ac{display:flex;gap:8px;margin-top:12px;padding-top:11px;border-top:1px dashed var(--line)}
.rp-ac button{flex:1;display:inline-flex;gap:6px;align-items:center;justify-content:center;border:1.5px solid var(--line);background:#fff;color:var(--ink);font:700 13px 'Manrope',sans-serif;padding:8px;border-radius:12px;cursor:pointer;transition:background .15s,border-color .15s}
.rp-ac button:hover{border-color:var(--ac);background:var(--soft)}
.rp-ac button.pri{background:var(--dk);border-color:var(--dk);color:#fff}
.rp-ov{position:fixed;inset:0;background:rgba(10,20,40,.55);z-index:80;animation:hz-in .2s both;backdrop-filter:blur(3px)}
.rp-md{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:min(460px,calc(100vw - 24px));max-height:calc(100vh - 24px);overflow:auto;background:#fff;border-radius:28px;z-index:81;box-shadow:0 40px 80px -30px rgba(0,0,0,.6);animation:rp-pop .35s cubic-bezier(.2,1.2,.4,1) both}
.rp-mh{display:flex;align-items:center;gap:10px;padding:16px 20px;background:linear-gradient(135deg,var(--h1),var(--h2));color:#fff;border-radius:28px 28px 0 0}
.rp-mh b{font:800 16px 'Sora',sans-serif}
.rp-mh span{margin-left:auto;font:800 10.5px 'Manrope',sans-serif;letter-spacing:.1em;text-transform:uppercase;background:rgba(255,255,255,.15);padding:3px 10px;border-radius:99px}
.rp-mb{padding:20px}
.rp-mt{display:flex;justify-content:space-between;align-items:center;background:var(--soft);border:1px solid var(--line);border-radius:16px;padding:12px 15px}
.rp-mt b{font:800 24px 'Sora',sans-serif;letter-spacing:-.03em}
.rp-mt small{color:var(--mute);font-weight:700}
.rp-me{display:flex;gap:13px;align-items:center;width:100%;margin-top:10px;background:#fff;border:2px solid var(--line);border-radius:16px;padding:12px 14px;cursor:pointer;text-align:left;transition:border-color .15s,background .15s,transform .15s}
.rp-me:hover{transform:translateX(3px)}
.rp-me.on{border-color:var(--ac);background:var(--soft)}
.rp-me em{font-style:normal;font-size:26px;width:44px;height:44px;border-radius:14px;background:var(--soft);display:flex;align-items:center;justify-content:center}
.rp-me b{display:block;font-size:15px}
.rp-me small{color:var(--mute)}
.rp-st{display:grid;gap:14px;padding:12px 4px 4px}
.rp-sl{display:flex;gap:12px;align-items:center;font-weight:700;color:var(--mute)}
.rp-sl i{width:28px;height:28px;border-radius:50%;border:3px solid var(--line);display:flex;align-items:center;justify-content:center;font-style:normal;font-size:13px;flex:none}
.rp-sl.on{color:var(--ink)}
.rp-sl.on i{border-color:var(--ac);border-top-color:transparent;animation:rp-spin .8s linear infinite}
.rp-sl.done i{background:var(--ac);border-color:var(--ac);color:#fff;animation:none}
.rp-ok{position:relative;text-align:center;padding:8px 0 4px}
.rp-ck{position:relative;width:84px;height:84px;margin:6px auto 12px}
.rp-ck::after{content:"";position:absolute;inset:0;border-radius:50%;border:3px solid var(--ac);animation:rp-ring 1.2s ease-out infinite}
.rp-ck svg{width:84px;height:84px}
.rp-ck circle{fill:var(--ac)}
.rp-ck path{fill:none;stroke:#fff;stroke-width:5;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:60;animation:rp-draw .6s .2s ease-out both}
.rp-ok h3{font:800 24px 'Sora',sans-serif;letter-spacing:-.03em}
.rp-ok p{color:var(--mute);margin-top:4px}
.rp-rc{margin:14px 0;background:var(--soft);border:1px dashed var(--line);border-radius:16px;padding:12px 14px;text-align:left}
.rp-cf{position:absolute;left:0;right:0;top:0;height:0;pointer-events:none}
.rp-cf i{position:absolute;top:0;width:8px;height:14px;border-radius:2px;animation:rp-fall 2.4s ease-in both}
.rp-bt{display:flex;gap:10px;margin-top:12px}
.rp-bt button{flex:1;height:46px;border-radius:14px;border:1.5px solid var(--line);background:#fff;color:var(--ink);font:800 14px 'Manrope',sans-serif;cursor:pointer}
.rp-bt button.pri{background:var(--dk);border-color:var(--dk);color:#fff}
.rp-er{background:#FFE4E6;border:1px solid #FDA4AF;color:#9F1239;border-radius:14px;padding:12px 14px;margin-bottom:10px;font-weight:600}
.rp-note{text-align:center;color:var(--mute);font-size:12px;margin-top:12px}
.rp-toast{position:fixed;left:50%;bottom:28px;transform:translateX(-50%);background:var(--dk);color:#fff;font-weight:700;padding:12px 22px;border-radius:99px;z-index:95}
.rp-em{text-align:center;padding:40px 10px;color:var(--mute)}
.rp-em div{font-size:50px}
@media (prefers-reduced-motion:reduce){.rp-b,.rp-md,.rp-ck::after,.rp-ck path,.rp-cf i{animation:none}.rp-ck path{stroke-dashoffset:0}}
`;

export default function RentPayment() {
  const { token, user } = useAuth();
  const api = useApi(token);
  const [pays, setPays] = useState(null);
  const [up, setUp] = useState(null);
  const [err, setErr] = useState("");
  const [f, setF] = useState("all");
  const [modal, setModal] = useState(null);
  const [step, setStep] = useState("select");
  const [method, setMethod] = useState("upi");
  const [stage, setStage] = useState(0);
  const [perr, setPerr] = useState("");
  const [paid, setPaid] = useState(null);
  const [rc, setRc] = useState(null);
  const [toast, setToast] = useState("");
  const say = (m) => { setToast(m); setTimeout(() => setToast(""), 2600); };

  const load = useCallback(async () => {
    const r = await api("/api/payments/my");
    if (r.ok) { setPays(Array.isArray(r.data) ? r.data : []); setErr(""); } else setErr((r.data && r.data.message) || "Could not load your payments");
  }, [api]);
  useEffect(() => { load(); api("/api/payments/my-next").then((r) => r.ok && setUp(r.data)); }, [load, api]);

  const open = (p) => { setModal(p); setStep("select"); setMethod("upi"); setPerr(""); setPaid(null); setStage(0); };
  const close = () => { setModal(null); setPaid(null); };

  const pay = async () => {
    setStep("processing"); setStage(0); setPerr("");
    const t1 = setTimeout(() => setStage(1), 800);
    const t2 = setTimeout(() => setStage(2), 1600);
    await new Promise((res) => setTimeout(res, 2400));
    clearTimeout(t1); clearTimeout(t2);
    const r = await api("/api/payments/" + modal._id + "/pay", "POST", { method: method.toUpperCase() });
    if (r.ok) { setPaid(r.data); setStep("success"); load(); } else { setPerr((r.data && r.data.message) || "The payment could not be completed"); setStep("error"); }
  };
  const pdf = (p) => { try { downloadReceiptPdf(p, user); } catch (e) { say("Could not create the PDF"); } };

  const list = pays || [];
  const unpaid = list.filter((p) => p.status !== "paid").sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
  const due = unpaid[0];
  const late = due && (due.status === "overdue" || (due.lateDays || 0) > 0 || new Date(due.dueDate) < Date.now() - DAY);
  const paidSum = list.filter((p) => p.status === "paid").reduce((a, p) => a + tot(p), 0);
  const dueSum = unpaid.reduce((a, p) => a + tot(p), 0);
  const lateSum = list.filter((p) => p.status === "paid").reduce((a, p) => a + Number(p.lateFee || 0), 0);
  const yr = new Date().getFullYear();
  const months = MN.map((m, i) => {
    const ps = list.filter((p) => { const x = new Date(p.dueDate); return x.getFullYear() === yr && x.getMonth() === i; });
    return { m, s: !ps.length ? "" : ps.some((p) => p.status === "overdue") ? "late" : ps.some((p) => p.status !== "paid") ? "due" : "paid" };
  });
  const shown = list.filter((p) => f === "all" || p.status === f).sort((a, b) => new Date(b.dueDate) - new Date(a.dueDate));

  return (
    <HzShell title="Rent and payments">
      <style>{CSS}</style>
      <Head kicker="Student" em={"\u{1F4B8}"} title="Rent and payments" sub="See what is due, pay in a few taps and keep every receipt." />
      {err && <div className="hz-err">{err}</div>}
      {!pays && !err && <div className="hz-sk" style={{ height: 240 }} />}

      {pays && (
        <>
          <div className="rp-top">
            <Card i={0} dark>
              <div className="rp-hero">
                {due ? (
                  <>
                    <small>Next payment | {due.month || fmtD(due.dueDate)}</small>
                    <b><Num v={tot(due)} f={(v) => "\u20B9" + Math.round(v).toLocaleString("en-IN")} /></b>
                    <span className={"rp-chip" + (late ? " late" : "")}>{when(due) || "Due soon"}</span>
                    <div className="rp-lines">
                      <div><span>Room rent</span><i>{inr(due.amount)}</i></div>
                      {Number(due.messFee) > 0 && <div><span>Mess</span><i>{inr(due.messFee)}</i></div>}
                      {Number(due.lateFee) > 0 && <div><span>Late fee</span><i>{inr(due.lateFee)}</i></div>}
                    </div>
                    <button type="button" className="rp-go" onClick={() => open(due)}>Pay {inr(tot(due))} {"\u2192"}</button>
                    {unpaid.length > 1 && <p style={{ marginTop: 10, fontSize: 13, color: "rgba(255,255,255,.7)" }}>{unpaid.length - 1} more bill{unpaid.length > 2 ? "s" : ""} waiting after this one</p>}
                  </>
                ) : (
                  <div style={{ textAlign: "center", padding: "10px 0" }}>
                    <div style={{ fontSize: 56 }}>{"\u{1F389}"}</div>
                    <small>Rent</small>
                    <b style={{ fontSize: 30 }}>You are all clear</b>
                    <p style={{ color: "rgba(255,255,255,.75)", marginTop: 6 }}>{list.length ? "No bill is waiting. Your receipts are below." : "No bill has been generated for you yet."}</p>
                    {up && up.amount ? <p style={{ marginTop: 10, fontSize: 13.5, color: "rgba(255,255,255,.8)" }}>Coming up: {inr(up.amount)}{up.dueDate ? " due " + fmtD(up.dueDate) : ""}</p> : null}
                  </div>
                )}
              </div>
            </Card>

            <Card i={1} title={"Your " + yr} sub="Filled circle is paid, ring is due, red is late">
              <div className="rp-yr">{months.map((m, i) => <span key={i} className={"rp-m " + m.s}>{m.m}</span>)}</div>
              <div className="rp-sum">
                <div className="rp-s"><b style={{ color: "#0B7A55" }}>{inr(paidSum)}</b><span>Paid so far</span></div>
                <div className="rp-s"><b style={{ color: dueSum ? "#B45309" : "inherit" }}>{inr(dueSum)}</b><span>Still to pay</span></div>
                <div className="rp-s"><b>{inr(lateSum)}</b><span>Late fees paid</span></div>
              </div>
            </Card>
          </div>

          <div className="hz-ctl" style={{ alignItems: "center" }}>
            <Seg value={f} onChange={setF} items={[["all", "All bills"], ["pending", "Pending"], ["overdue", "Overdue"], ["paid", "Paid"]]} />
          </div>

          {shown.length === 0 ? (
            <div className="rp-em"><div>{"\u{1F9FE}"}</div><p style={{ fontWeight: 800, fontSize: 18, marginTop: 6 }}>No bills here</p><p>Bills show up here when your warden generates them.</p></div>
          ) : (
            <div className="rp-list">
              {shown.map((p, i) => {
                const st = ST[p.status] || ST.pending;
                return (
                  <div className="rp-b" key={p._id} style={{ "--c": st[0], "--i": i }}>
                    <div className="rp-bh">
                      <div><b>{p.month || fmtD(p.dueDate)}</b><small>{p.status === "paid" ? "Paid on " + fmtD(p.paidDate) : "Due " + fmtD(p.dueDate)}</small></div>
                      <span className="hz-badge" style={{ background: st[0] + "2A", color: "#14201C" }}>{st[1]}</span>
                    </div>
                    <div className="rp-amt">{inr(tot(p))}</div>
                    <div className="rp-ln"><span>Room rent</span><i>{inr(p.amount)}</i></div>
                    {Number(p.messFee) > 0 && <div className="rp-ln"><span>Mess</span><i>{inr(p.messFee)}</i></div>}
                    {Number(p.lateFee) > 0 && <div className="rp-ln"><span>Late fee{p.lateDays ? " (" + p.lateDays + " days)" : ""}</span><i>{inr(p.lateFee)}</i></div>}
                    {p.status === "paid" && p.paymentMethod && <div className="rp-ln"><span>Paid by</span><i>{p.paymentMethod}</i></div>}
                    {p.status !== "paid" && <p className="rp-wh">{when(p)}</p>}
                    <div className="rp-ac">
                      {p.status === "paid" ? (
                        <><button type="button" onClick={() => setRc(p)}>Receipt</button><button type="button" onClick={() => pdf(p)}>Download PDF</button></>
                      ) : (
                        <button type="button" className="pri" onClick={() => open(p)}>Pay now {"\u2192"}</button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {modal && (
        <>
          <div className="rp-ov" onClick={() => step !== "processing" && close()} />
          <div className="rp-md" role="dialog" aria-modal="true">
            <div className="rp-mh">
              <svg width="30" height="30" viewBox="0 0 44 44" fill="none" aria-hidden="true"><rect width="44" height="44" rx="13" fill="#A5F3FC" /><path d="M11 21.5 22 12l11 9.5V32a1 1 0 0 1-1 1H12a1 1 0 0 1-1-1V21.5Z" fill="#0F2A4A" /><circle cx="22" cy="23" r="3.2" fill="#A5F3FC" /><rect x="21" y="25" width="2" height="5" rx="1" fill="#A5F3FC" /></svg>
              <b>Secure checkout</b><span>Demo gateway</span>
            </div>
            <div className="rp-mb">
              {step === "select" && (
                <>
                  <div className="rp-mt"><div><small>{modal.month || fmtD(modal.dueDate)}</small><br /><small>Rent + mess + late fee</small></div><b>{inr(tot(modal))}</b></div>
                  <p style={{ fontWeight: 800, margin: "16px 0 0" }}>Choose how to pay</p>
                  {METHODS.map((m) => (
                    <button type="button" key={m[0]} className={"rp-me" + (method === m[0] ? " on" : "")} onClick={() => setMethod(m[0])}>
                      <em>{m[3]}</em><div><b>{m[1]}</b><small>{m[2]}</small></div>
                    </button>
                  ))}
                  <button type="button" className="rp-go" style={{ width: "100%", justifyContent: "center", marginTop: 18 }} onClick={pay}>Pay {inr(tot(modal))}</button>
                  <p className="rp-note">This is a demo checkout. No real money moves.</p>
                </>
              )}
              {step === "processing" && (
                <div className="rp-st">
                  <p style={{ fontWeight: 800, fontSize: 18 }}>Processing {inr(tot(modal))}</p>
                  {STAGES.map((s, i) => (<div key={s} className={"rp-sl" + (stage === i ? " on" : stage > i ? " done" : "")}><i>{stage > i ? "\u2713" : ""}</i>{s}</div>))}
                  <p className="rp-note">Please do not close this window.</p>
                </div>
              )}
              {step === "success" && (
                <div className="rp-ok">
                  <div className="rp-cf">{Array.from({ length: 18 }, (_, i) => <i key={i} style={{ left: (i * 37) % 100 + "%", background: CONF[i % CONF.length], animationDelay: (i % 6) * 0.12 + "s" }} />)}</div>
                  <div className="rp-ck"><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="26" /><path d="M14 27 l8 8 l16 -18" /></svg></div>
                  <h3>Payment successful</h3>
                  <p>{inr(paid ? tot(paid) : tot(modal))} paid for {modal.month || "this bill"}</p>
                  {paid && (
                    <div className="rp-rc">
                      <div className="rp-ln"><span>Transaction</span><i>{paid.transactionId || "-"}</i></div>
                      <div className="rp-ln"><span>Method</span><i>{paid.paymentMethod || method.toUpperCase()}</i></div>
                      <div className="rp-ln"><span>Paid on</span><i>{fmtD(paid.paidDate || new Date())}</i></div>
                    </div>
                  )}
                  <div className="rp-bt">
                    <button type="button" onClick={() => { const x = paid || modal; close(); setRc(x); }}>View receipt</button>
                    <button type="button" className="pri" onClick={close}>Done</button>
                  </div>
                  {paid && <button type="button" className="rp-go" style={{ width: "100%", justifyContent: "center", marginTop: 10, height: 44, background: "var(--soft)", color: "var(--ink)" }} onClick={() => pdf(paid)}>Download PDF receipt</button>}
                </div>
              )}
              {step === "error" && (
                <div>
                  <div className="rp-er">{perr}</div>
                  <div className="rp-bt"><button type="button" onClick={close}>Cancel</button><button type="button" className="pri" onClick={() => setStep("select")}>Try again</button></div>
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {rc && <ReceiptModal payment={rc} student={user} onClose={() => setRc(null)} />}
      {toast && <div className="rp-toast">{toast}</div>}
    </HzShell>
  );
}
