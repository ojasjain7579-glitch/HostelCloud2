import { useState, useEffect, useMemo } from "react";
import Layout from "../../components/common/Layout";
import { useAuth } from "../../context/AuthContext";
import ReceiptModal from "../../components/rent/ReceiptModal";
import { HcCss, Hero, B, Pill, call, fmtD, inr, RS, INK, HBar } from "../../components/hc/HcKit";
import { Search, Chips, DataTable, Panel, Err, csv } from "../../components/hc/AdminKit";
import { MdTrendingUp, MdPending, MdWarning, MdReceiptLong, MdDownload } from "react-icons/md";

export default function PaymentHistory() {
  const { token } = useAuth();
  const api = useMemo(() => call(token), [token]);
  const [pays, setPays] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [q, setQ] = useState("");
  const [f, setF] = useState("all");
  const [hf, setHf] = useState("all");
  const [receipt, setReceipt] = useState(null);

  useEffect(() => { api("/api/payments").then((r) => { if (r.ok && Array.isArray(r.data)) setPays(r.data); else setErr(r.data.message || "Could not load payments"); setLoading(false); }); }, []);

  const nm = (p) => (p.student && p.student.name) || (p.studentInfo && p.studentInfo.name) || "Deleted student";
  const em = (p) => (p.student && p.student.email) || (p.studentInfo && p.studentInfo.email) || "";
  const tot = (p) => (p.amount || 0) + (p.messFee || 0) + (p.lateFee || 0);
  const hostelsList = Array.from(new Set(pays.map((p) => p.hostelName).filter(Boolean)));
  const paid = pays.filter((p) => p.status === "paid"), un = pays.filter((p) => p.status !== "paid");
  const byHostel = hostelsList.map((h) => [h, paid.filter((p) => p.hostelName === h).reduce((a, p) => a + tot(p), 0)]);
  const list = pays.filter((p) => (f === "all" || p.status === f) && (hf === "all" || p.hostelName === hf) && (!q.trim() || (nm(p) + " " + em(p) + " " + (p.receiptNo || "")).toLowerCase().includes(q.trim().toLowerCase()))).sort((a, b) => new Date(b.dueDate) - new Date(a.dueDate));
  const cols = [
    { h: "Student", r: (p) => <><p className="font-extrabold">{nm(p)}</p><p className="text-xs" style={{ color: "#6B7B73" }}>{em(p)}</p></> },
    { h: "Hostel", r: (p) => p.hostelName || "-" },
    { h: "Period", r: (p) => <span className="text-xs">{p.month}</span> },
    { h: "Due", r: (p) => fmtD(p.dueDate) },
    { h: "Total", r: (p) => <><b>{RS}{inr(tot(p))}</b>{(p.messFee > 0 || p.lateFee > 0) && <span className="block text-[10px]" style={{ color: "#6B7B73" }}>{p.messFee > 0 ? "mess " + RS + inr(p.messFee) + " " : ""}{p.lateFee > 0 ? "late " + RS + inr(p.lateFee) : ""}</span>}</> },
    { h: "Status", r: (p) => <Pill s={p.status === "overdue" ? "unpaid" : p.status} label={p.status} /> },
    { h: "Paid on", r: (p) => (p.paidDate ? fmtD(p.paidDate) : "-") },
    { h: "Receipt", r: (p) => (p.status === "paid" ? <B c={INK} onClick={() => setReceipt(p)}><MdReceiptLong /> View</B> : "-") },
  ];

  return (
    <Layout title="Payments">
      <HcCss />
      <div className="hk space-y-6">
        <Hero kicker="Admin panel" title="Payments" sub="Every rent bill and receipt across all hostels." tiles={[["Collected", paid.reduce((a, p) => a + tot(p), 0), <MdTrendingUp />, "#7DF9C1", RS], ["Unpaid", un.reduce((a, p) => a + tot(p), 0), <MdPending />, "#FFC93C", RS], ["Overdue bills", pays.filter((p) => p.status === "overdue").length, <MdWarning />, "#FF8A5C"], ["Receipts", paid.length, <MdReceiptLong />, "#6CC4FF"]]}>
          <B c="#fff" disabled={!list.length} onClick={() => csv("payments.csv", ["Student", "Email", "Hostel", "Period", "Due", "Rent", "Mess", "Late fee", "Status", "Receipt"], list.map((p) => [nm(p), em(p), p.hostelName, p.month, fmtD(p.dueDate), p.amount, p.messFee || 0, p.lateFee, p.status, p.receiptNo || ""]))}><MdDownload /> Export CSV</B>
        </Hero>
        <Err>{err}</Err>
        {byHostel.length > 1 && <Panel title="Collected by hostel">{byHostel.map(([h, v], i) => <HBar key={h} label={h} value={v} max={Math.max(1, ...byHostel.map((x) => x[1]))} color={["#12B886", "#F59F00", "#7950F2", "#228BE6"][i % 4]} text={RS + inr(v)} />)}</Panel>}
        <Panel title="All payments">
          <div className="flex items-center gap-2 flex-wrap mb-3">
            <Search value={q} onChange={setQ} placeholder="Search student, email or receipt" />
            <select className="hk-inp" style={{ width: "auto" }} value={hf} onChange={(e) => setHf(e.target.value)}><option value="all">All hostels</option>{hostelsList.map((h) => <option key={h} value={h}>{h}</option>)}</select>
            <Chips items={[["all", "All"], ["paid", "Paid"], ["pending", "Pending"], ["overdue", "Overdue"]]} value={f} onChange={setF} />
          </div>
          {loading ? <p className="text-center py-10" style={{ color: "#6B7B73" }}>Loading payments...</p> : <DataTable cols={cols} rows={list} per={12} empty="No payments found." />}
        </Panel>
      </div>
      {receipt && <ReceiptModal payment={receipt} student={receipt.student} onClose={() => setReceipt(null)} />}
    </Layout>
  );
}
