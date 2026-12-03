import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useApi } from "../../components/ui/Premium";
import { HzShell, Head, Kpi, SearchBox, Pager, Badge, Seg, downloadCsv, C, inr, short, fmtD } from "../../components/ui/Hz";
import ReceiptModal from "../../components/rent/ReceiptModal";
import { MdCurrencyRupee, MdPendingActions, MdWarning, MdPercent, MdSend, MdReceiptLong, MdNotificationsActive, MdDownload, MdOpenInNew } from "react-icons/md";

const ST = { paid: [C.mint, "Paid"], pending: [C.sun, "Pending"], overdue: [C.coral, "Overdue"] };
const AV = ["#0891B2", "#6366F1", "#0E7490", "#14B8A6", "#64748B", "#8B5CF6"];
const tot = (p) => Number(p.amount || 0) + Number(p.messFee || 0) + Number(p.lateFee || 0);

const CSS = `
.rt-flat:hover{transform:none!important;box-shadow:var(--sh)!important}
.rt-st{display:flex;gap:11px;align-items:center}
.rt-av{width:38px;height:38px;border-radius:11px;color:#fff;display:flex;align-items:center;justify-content:center;font:800 16px 'Sora',sans-serif;flex:none}
.rt-st b{display:block;font-size:14.5px}
.rt-st small{color:#64748B;font-size:12.5px}
.rt-bd{font-size:12px;color:#64748B;display:block;margin-top:2px}
.rt-sel{height:44px;border:1.5px solid var(--line);border-radius:14px;background:#fff;color:#0F172A;font:600 14px 'Manrope',sans-serif;padding:0 14px;outline:none}
.rt-sel:focus{border-color:var(--ac);box-shadow:0 0 0 4px rgba(var(--glow),.18)}
.rt-btn{display:inline-flex;gap:6px;align-items:center;border:1.5px solid var(--line);background:#fff;color:#0F172A;font:700 13px 'Manrope',sans-serif;padding:6px 12px;border-radius:10px;cursor:pointer;transition:background .15s,border-color .15s}
.rt-btn:hover{border-color:var(--ac);background:#F0FDFF}
.rt-btn:disabled{opacity:.5;cursor:not-allowed}
.rt-toast{position:fixed;left:50%;bottom:28px;transform:translateX(-50%);background:var(--dk);color:#fff;font-weight:700;padding:12px 22px;border-radius:99px;z-index:95;box-shadow:0 12px 24px rgba(0,0,0,.3)}
.rt-em{text-align:center;padding:42px 10px;color:#64748B}
.rt-em div{font-size:48px}
`;

export default function RentTrackerPro() {
  const { token } = useAuth();
  const api = useApi(token);
  const [d, setD] = useState(null);
  const [err, setErr] = useState("");
  const [status, setStatus] = useState("");
  const [month, setMonth] = useState("");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [busy, setBusy] = useState("");
  const [toast, setToast] = useState("");
  const [rc, setRc] = useState(null);
  const say = (m) => { setToast(m); setTimeout(() => setToast(""), 2600); };

  const load = useCallback(async () => {
    const qs = "?page=" + page + "&limit=12" + (status ? "&status=" + status : "") + (month ? "&month=" + encodeURIComponent(month) : "") + (q.trim() ? "&q=" + encodeURIComponent(q.trim()) : "");
    const r = await api("/api/warden-data/rent" + qs);
    if (r.ok) { setD(r.data); setErr(""); } else setErr(r.data.message || "Could not load rent bills");
  }, [api, page, status, month, q]);
  useEffect(() => { const t = setTimeout(load, 250); return () => clearTimeout(t); }, [load]);
  useEffect(() => { setPage(1); }, [status, month, q]);

  const remind = async (id) => {
    setBusy(id);
    const r = await api("/api/payments/" + id + "/remind", "POST");
    setBusy("");
    say(r.ok ? "Reminder sent" : (r.data && r.data.message) || "Could not send the reminder");
  };
  const remindAll = async () => {
    setBusy("all");
    const r = await api("/api/payments/remind-all", "POST");
    setBusy("");
    say(r.ok ? (r.data.message || "Reminders sent to every unpaid student") : (r.data && r.data.message) || "Could not send reminders");
  };

  const s = d && d.summary;
  const unpaid = s ? s.pendingBills + s.overdueBills : 0;
  const pages = d ? Math.max(1, Math.ceil(d.total / d.limit)) : 1;

  return (
    <HzShell title="Rent tracker">
      <style>{CSS}</style>
      <Head kicker="Warden" em={"\u{1F4B8}"} title="Rent tracker" sub="Who has paid, who has not, and a nudge for the ones who forgot.">
        <Link to="/warden/rent-tracker-classic" className="hz-btn"><MdOpenInNew /> Classic view</Link>
        {d && <button type="button" className="hz-btn" onClick={() => downloadCsv("rent-bills.csv", ["Student", "Room", "Month", "Rent", "Mess", "Late fee", "Total", "Due date", "Status"], d.items.map((x) => [x.studentName, x.roomNumber, x.month, x.amount, x.messFee || 0, x.lateFee || 0, tot(x), fmtD(x.dueDate), x.status]))}><MdDownload /> CSV (this page)</button>}
        <button type="button" className="hz-btn main" disabled={busy === "all" || unpaid === 0} onClick={remindAll}><MdNotificationsActive /> {busy === "all" ? "Sending..." : "Remind all unpaid (" + unpaid + ")"}</button>
      </Head>
      {err && <div className="hz-err">{err}</div>}
      {!d && !err && <div className="hz-kpis hz-k4">{[0, 1, 2, 3].map((i) => <div key={i} className="hz-sk" />)}</div>}

      {d && (
        <>
          <div className="hz-kpis hz-k4">
            <Kpi i={0} icon={<MdCurrencyRupee />} label="Collected" value={s.collected} f={short} sub={s.paidBills + " bills paid"} color={C.mint} />
            <Kpi i={1} icon={<MdPendingActions />} label="Pending" value={s.pending} f={short} sub={s.pendingBills + " bills waiting"} color={C.sun} />
            <Kpi i={2} icon={<MdWarning />} label="Overdue" value={s.overdue} f={short} sub={s.overdueBills + " bills late"} color={C.coral} />
            <Kpi i={3} icon={<MdPercent />} label="Collection rate" value={s.rate} f={(v) => Math.round(v) + "%"} sub="of all billed money" color={C.sky} />
          </div>

          <div className="hz-ctl" style={{ alignItems: "center" }}>
            <Seg value={status} onChange={setStatus} items={[["", "All"], ["overdue", "Overdue (" + s.overdueBills + ")"], ["pending", "Pending (" + s.pendingBills + ")"], ["paid", "Paid (" + s.paidBills + ")"]]} />
            <SearchBox value={q} onChange={setQ} placeholder="Search student or room" />
            <select className="rt-sel" value={month} onChange={(e) => setMonth(e.target.value)} aria-label="Month">
              <option value="">All months</option>
              {d.months.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>

          <div className="hz-card rt-flat" style={{ padding: 0, overflow: "hidden" }}>
            {d.items.length === 0 ? (
              <div className="rt-em"><div>{"\u{1F9FE}"}</div><p style={{ fontWeight: 800, fontSize: 18, marginTop: 6 }}>No bills found</p><p>Try a different filter or month.</p></div>
            ) : (
              <div className="hz-tw">
                <table className="hz-tbl">
                  <thead><tr><th>Student</th><th>Month</th><th>Bill</th><th>Due</th><th>Status</th><th style={{ textAlign: "right" }}>Action</th></tr></thead>
                  <tbody>
                    {d.items.map((x, i) => {
                      const st = ST[x.status] || ST.pending;
                      return (
                        <tr key={x._id}>
                          <td><div className="rt-st"><span className="rt-av" style={{ background: AV[i % AV.length] }}>{(x.studentName || "?").charAt(0).toUpperCase()}</span><div><b>{x.studentName}</b><small>{x.roomNumber ? "Room " + x.roomNumber : "No room"}</small></div></div></td>
                          <td>{x.month || "-"}</td>
                          <td><b>{inr(tot(x))}</b><span className="rt-bd">{"Rent " + inr(x.amount) + (x.messFee ? " + mess " + inr(x.messFee) : "") + (x.lateFee ? " + late " + inr(x.lateFee) : "")}</span></td>
                          <td>{x.status === "paid" ? <small>Paid {fmtD(x.paidDate)}</small> : fmtD(x.dueDate)}</td>
                          <td><Badge color={st[0]}>{st[1]}</Badge></td>
                          <td style={{ textAlign: "right" }}>
                            {x.status === "paid"
                              ? <button type="button" className="rt-btn" onClick={() => setRc(x)}><MdReceiptLong /> Receipt</button>
                              : <button type="button" className="rt-btn" disabled={busy === x._id} onClick={() => remind(x._id)}><MdSend /> {busy === x._id ? "Sending" : "Remind"}</button>}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
          <Pager page={page} pages={pages} setPage={setPage} />
        </>
      )}

      {rc && <ReceiptModal payment={rc} student={{ name: rc.studentName, email: rc.studentEmail, phone: rc.studentPhone, roomNumber: rc.roomNumber }} onClose={() => setRc(null)} />}
      {toast && <div className="rt-toast">{toast}</div>}
    </HzShell>
  );
}
