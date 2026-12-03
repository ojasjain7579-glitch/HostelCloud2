import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useApi } from "../../components/ui/Premium";
import { HzShell, Head, Card, Kpi, Trend, Ring, Donut, Rows, Seg, SearchBox, Pager, Badge, downloadCsv, C, inr, short, fmtD } from "../../components/ui/Hz";
import { MdCurrencyRupee, MdHourglassTop, MdWarning, MdTrendingUp, MdDownload, MdOpenInNew } from "react-icons/md";

const ST = { paid: C.mint, pending: C.sun, overdue: C.coral };

export default function HostelAdminRent() {
  const { token } = useAuth();
  const api = useApi(token);
  const [d, setD] = useState(null);
  const [err, setErr] = useState("");
  const [status, setStatus] = useState("");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [mode, setMode] = useState("area");

  const load = useCallback(async () => {
    const qs = "?page=" + page + "&limit=12" + (status ? "&status=" + status : "") + (q.trim() ? "&q=" + encodeURIComponent(q.trim()) : "");
    const r = await api("/api/hostel-admin/data/rent" + qs);
    if (r.ok) { setD(r.data); setErr(""); } else setErr(r.data.message || "Could not load rent");
  }, [api, page, status, q]);
  useEffect(() => { const t = setTimeout(load, 250); return () => clearTimeout(t); }, [load]);
  useEffect(() => { setPage(1); }, [status, q]);

  const s = d && d.summary;
  const pages = d ? Math.max(1, Math.ceil(d.total / d.limit)) : 1;
  const maxM = d ? Math.max.apply(null, d.methods.map((m) => m.total).concat([1])) : 1;

  return (
    <HzShell title="Rent">
      <Head kicker="Hostel Admin" em={"\u{1F4B8}"} title="Rent and payments" sub="Every bill of your hostel: collected, due and how students pay.">
        <Link to="/warden/rent-tracker" className="hz-btn"><MdOpenInNew /> Classic bill manager</Link>
      </Head>
      {err && <div className="hz-err">{err}</div>}
      {!d && !err && <div className="hz-kpis hz-k4">{[0, 1, 2, 3].map((i) => <div key={i} className="hz-sk" />)}</div>}
      {d && (
        <>
          <div className="hz-kpis hz-k4">
            <Kpi i={0} icon={<MdCurrencyRupee />} label="Collected" value={s.collected} f={short} sub={s.paidBills + " bills paid"} color={C.mint} />
            <Kpi i={1} icon={<MdTrendingUp />} label="Collection rate" value={s.rate} f={(v) => Math.round(v) + "%"} sub="Paid out of all billed" color={C.sky} />
            <Kpi i={2} icon={<MdHourglassTop />} label="Pending" value={s.pending} f={short} sub={s.pendingBills + " bills"} color={C.sun} />
            <Kpi i={3} icon={<MdWarning />} label="Overdue" value={s.overdue} f={short} sub={s.overdueBills + " bills, late fees " + short(s.late)} color={C.coral} />
          </div>

          <div className="hz-r83">
            <Card i={1} title="Monthly collection" sub="Last 6 months, hover the chart" right={<Seg value={mode} onChange={setMode} items={[["area", "Area"], ["bars", "Bars"]]} />}>
              <Trend key={mode} data={d.monthly} color={C.sky} fmt={short} mode={mode} />
            </Card>
            <Card i={2} title="Where it comes from">
              <Donut size={150} stack center={short(s.collected)} sub="collected" parts={[{ label: "Room rent", value: s.room, color: C.mint }, { label: "Mess", value: s.mess, color: C.sun }, { label: "Late fee", value: s.late, color: C.coral }]} />
            </Card>
          </div>

          <div className="hz-r2">
            <Card i={3} title="Collection health" sub="Share of billed money already paid">
              <div style={{ display: "flex", justifyContent: "center", padding: "8px 0" }}><Ring size={130} value={s.rate} color={s.rate >= 75 ? C.mint : s.rate >= 40 ? C.sun : C.coral} label={s.rate + "%"} sub="collected" /></div>
            </Card>
            <Card i={4} title="Paid through" sub="Payment method">
              {d.methods.length === 0 ? <p className="hz-empty">No payments yet</p> : <Rows items={d.methods.map((m, i) => ({ label: String(m.method).toUpperCase(), value: m.total, max: maxM, text: short(m.total), color: [C.mint, C.sky, C.sun, C.violet][i % 4] }))} />}
            </Card>
          </div>

          <Card i={5} title="All bills" sub={d.total + " bills"}
            right={<button className="hz-btn main" onClick={() => downloadCsv("rent-bills.csv", ["Student", "Room", "Period", "Amount", "Mess", "Late fee", "Status", "Due", "Paid on"], d.items.map((p) => [(p.studentInfo || {}).name, (p.studentInfo || {}).roomNumber, p.month, p.amount, p.messFee, p.lateFee, p.status, fmtD(p.dueDate), fmtD(p.paidDate)]))}><MdDownload /> CSV (this page)</button>}>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 12 }}>
              <SearchBox value={q} onChange={setQ} placeholder="Search student name or room" />
              <Seg value={status} onChange={setStatus} items={[["", "All"], ["paid", "Paid"], ["pending", "Pending"], ["overdue", "Overdue"]]} />
            </div>
            {d.items.length === 0 ? <p className="hz-empty">No bills match</p> : (
              <div className="hz-tw">
                <table className="hz-tbl">
                  <thead><tr>{["Student", "Room", "Period", "Amount", "Status", "Due", "Paid on"].map((x) => <th key={x}>{x}</th>)}</tr></thead>
                  <tbody>{d.items.map((p) => (
                    <tr key={p._id}>
                      <td style={{ fontWeight: 700 }}>{(p.studentInfo || {}).name || "Student"}</td>
                      <td>{(p.studentInfo || {}).roomNumber || "-"}</td>
                      <td>{p.month}</td>
                      <td style={{ fontWeight: 800 }}>{inr(p.amount)}</td>
                      <td><Badge color={ST[p.status] || "#A9C1B6"}>{p.status}</Badge></td>
                      <td>{fmtD(p.dueDate)}</td>
                      <td>{p.status === "paid" ? fmtD(p.paidDate) : "-"}</td>
                    </tr>))}</tbody>
                </table>
              </div>
            )}
            <Pager page={page} pages={pages} setPage={setPage} />
          </Card>
        </>
      )}
    </HzShell>
  );
}
