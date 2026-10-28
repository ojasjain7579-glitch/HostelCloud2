import { useState, useEffect, useMemo } from "react";
import Layout from "../../components/common/Layout";
import { useAuth } from "../../context/AuthContext";
import ReceiptModal from "../../components/rent/ReceiptModal";
import { HcCss, Hero, Toast, B, Pill, call, fmtD, inr, RS, INK, HEAD, HBar } from "../../components/hc/HcKit";
import { Search, Chips, DataTable, Panel, Err, csv } from "../../components/hc/AdminKit";
import { MdSend, MdNotificationsActive, MdReceiptLong, MdDownload, MdTrendingUp, MdPending, MdTimer, MdRestaurant } from "react-icons/md";

const compact = (n) => (n >= 100000 ? (n / 100000).toFixed(1).replace(".0", "") + "L" : n >= 1000 ? (n / 1000).toFixed(1).replace(".0", "") + "k" : String(n));

function Combo({ data }) {
  const [hv, setHv] = useState(-1);
  const [off, setOff] = useState({});
  const [go, setGo] = useState(false);
  useEffect(() => { const t = setTimeout(() => setGo(true), 100); return () => clearTimeout(t); }, []);
  const W = 600, H = 290, pl = 48, pr = 44, pt = 18, pb = 36;
  const S = [{ k: "collected", c1: "#34D399", c2: "#0B8A63", n: "Collected" }, { k: "pending", c1: "#FBBF24", c2: "#E8590C", n: "Pending" }];
  const ser = S.filter((s) => !off[s.k]);
  const raw = Math.max(1, ...data.flatMap((d) => ser.map((s) => d[s.k])));
  const p10 = Math.pow(10, Math.floor(Math.log10(raw)));
  const top = Math.ceil(raw / (p10 / 2)) * (p10 / 2);
  const gw = (W - pl - pr) / Math.max(1, data.length), bw = Math.min(26, gw / 3);
  const y = (v) => pt + (H - pt - pb) * (1 - v / top);
  const rate = (d) => ((d.collected + d.pending) > 0 ? Math.round((d.collected / (d.collected + d.pending)) * 100) : 0);
  const yr = (r) => pt + (H - pt - pb) * (1 - r / 100);
  const cx = (i) => pl + gw * i + gw / 2;
  const line = data.map((d, i) => (i ? "L" : "M") + cx(i) + " " + yr(rate(d))).join(" ");
  const tx = hv >= 0 ? Math.min(Math.max(cx(hv) - 80, pl), W - pr - 160) : 0;
  return (
    <div>
      <div className="flex gap-2 mb-2 flex-wrap items-center">
        {S.map((s) => <button key={s.k} onClick={() => setOff({ ...off, [s.k]: !off[s.k] })} className="hk-btn flex items-center gap-2 text-xs font-bold px-3 py-1.5 rounded-full" style={{ background: off[s.k] ? "#fff" : s.c1 + "33", border: "1.5px solid " + (off[s.k] ? "#D9E2DB" : s.c2), opacity: off[s.k] ? 0.5 : 1 }}><i className="w-3 h-3 rounded-sm inline-block" style={{ background: "linear-gradient(" + s.c1 + "," + s.c2 + ")" }} />{s.n}</button>)}
        <span className="flex items-center gap-2 text-xs font-bold px-3 py-1.5 rounded-full" style={{ background: "#EFE9FF", border: "1.5px solid #7950F2" }}><i className="w-4 h-1 rounded inline-block" style={{ background: "#7950F2" }} />Collection rate %</span>
      </div>
      <svg viewBox={"0 0 " + W + " " + H} className="w-full h-auto" onMouseLeave={() => setHv(-1)}>
        <defs>{S.map((s) => <linearGradient key={s.k} id={"cb" + s.k} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={s.c1} /><stop offset="100%" stopColor={s.c2} /></linearGradient>)}</defs>
        {[0, 0.25, 0.5, 0.75, 1].map((t) => (<g key={t}><line x1={pl} x2={W - pr} y1={y(top * t)} y2={y(top * t)} stroke={t === 0 ? INK : "#E3E9E4"} strokeWidth={t === 0 ? 2 : 1} strokeDasharray={t === 0 ? "0" : "4 5"} /><text x={pl - 8} y={y(top * t) + 3} textAnchor="end" fontSize="10" fontWeight="700" fill="#6B7B73">{compact(Math.round(top * t))}</text><text x={W - pr + 8} y={y(top * t) + 3} fontSize="10" fontWeight="700" fill="#7950F2">{Math.round(t * 100)}%</text></g>))}
        {data.map((d, i) => (
          <g key={d.key || d.label}>
            {hv === i && <rect x={pl + gw * i + 2} y={pt} width={gw - 4} height={H - pt - pb} rx="10" fill="#0F1F1C" opacity=".05" />}
            {ser.map((s, j) => { const x0 = cx(i) - (ser.length * bw + (ser.length - 1) * 4) / 2; return <rect key={s.k} x={x0 + j * (bw + 4)} y={go ? y(d[s.k]) : H - pb} width={bw} height={go ? Math.max(0, H - pb - y(d[s.k])) : 0} rx="6" fill={"url(#cb" + s.k + ")"} style={{ transition: "all .9s cubic-bezier(.2,.8,.2,1) " + (i * 70) + "ms", opacity: hv >= 0 && hv !== i ? 0.45 : 1 }} />; })}
            <text x={cx(i)} y={H - 12} textAnchor="middle" fontSize="11" fontWeight={hv === i ? 800 : 600} fill={hv === i ? INK : "#6B7B73"}>{d.label}</text>
            <rect x={pl + gw * i} y={pt} width={gw} height={H - pt - pb} fill="transparent" onMouseEnter={() => setHv(i)} />
          </g>
        ))}
        <path d={line} fill="none" stroke="#7950F2" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" pathLength="1" strokeDasharray="1" strokeDashoffset={go ? 0 : 1} style={{ transition: "stroke-dashoffset 1.6s cubic-bezier(.2,.8,.2,1) .3s" }} />
        {data.map((d, i) => <circle key={"p" + i} cx={cx(i)} cy={yr(rate(d))} r={hv === i ? 6 : 4} fill="#fff" stroke="#7950F2" strokeWidth="2.5" style={{ transition: "r .15s" }} />)}
        {hv >= 0 && (<g pointerEvents="none"><rect x={tx} y={pt} width="160" height={30 + (ser.length + 1) * 16} rx="10" fill={INK} /><text x={tx + 12} y={pt + 17} fontSize="10" fontWeight="700" fill="#B9CBC3">{data[hv].label}</text>{ser.map((s, j) => <text key={s.k} x={tx + 12} y={pt + 34 + j * 15} fontSize="11" fontWeight="800" fill={s.c1}>{s.n + " " + RS + inr(data[hv][s.k])}</text>)}<text x={tx + 12} y={pt + 34 + ser.length * 15} fontSize="11" fontWeight="800" fill="#C4A8FF">{"Rate " + rate(data[hv]) + "%"}</text></g>)}
      </svg>
    </div>
  );
}

function Gauge({ pct }) {
  const [go, setGo] = useState(false);
  useEffect(() => { const t = setTimeout(() => setGo(true), 120); return () => clearTimeout(t); }, []);
  const col = pct >= 75 ? "#12B886" : pct >= 40 ? "#F59F00" : "#FF6A3D";
  return (
    <div className="text-center">
      <svg viewBox="0 0 200 120" width="240" className="mx-auto">
        <path d="M 20 100 A 80 80 0 0 1 180 100" fill="none" stroke="#EEF2EF" strokeWidth="16" strokeLinecap="round" />
        <path d="M 20 100 A 80 80 0 0 1 180 100" fill="none" stroke={col} strokeWidth="16" strokeLinecap="round" pathLength="100" strokeDasharray={(go ? pct : 0) + " 100"} style={{ transition: "stroke-dasharray 1.4s cubic-bezier(.2,.8,.2,1)" }} />
        <text x="100" y="92" textAnchor="middle" fontSize="34" fontWeight="800" fill={INK} fontFamily="Sora,sans-serif">{pct}%</text>
        <text x="100" y="110" textAnchor="middle" fontSize="10" fontWeight="700" fill="#6B7B73">collected</text>
      </svg>
    </div>
  );
}

function Ring({ parts }) {
  const [hv, setHv] = useState(-1);
  const [go, setGo] = useState(false);
  useEffect(() => { const t = setTimeout(() => setGo(true), 100); return () => clearTimeout(t); }, []);
  const total = parts.reduce((s, p) => s + p.value, 0), R = 46, CI = 2 * Math.PI * R;
  let off = 0;
  const cur = hv >= 0 ? parts[hv] : null;
  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 120 120" width="180" height="180" onMouseLeave={() => setHv(-1)}>
        <circle cx="60" cy="60" r={R} fill="none" stroke="#EEF2EF" strokeWidth="14" />
        {total > 0 && parts.map((p, i) => { const len = (p.value / total) * CI; const el = <circle key={p.label} cx="60" cy="60" r={R} fill="none" stroke={p.color} strokeWidth={hv === i ? 19 : 14} strokeDasharray={go ? Math.max(0, len - 2) + " " + (CI - len + 2) : "0 " + CI} strokeDashoffset={-off} transform="rotate(-90 60 60)" style={{ transition: "stroke-dasharray 1.1s ease, stroke-width .2s", cursor: "pointer", opacity: hv >= 0 && hv !== i ? 0.5 : 1 }} onMouseEnter={() => setHv(i)} />; off += len; return el; })}
        <text x="60" y="62" textAnchor="middle" fontSize="22" fontWeight="800" fill={INK} fontFamily="Sora,sans-serif">{cur ? cur.value : total}</text>
        <text x="60" y="76" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#6B7B73">{cur ? cur.label : "bills"}</text>
      </svg>
      <div className="flex gap-3 flex-wrap justify-center mt-1">{parts.map((p, i) => <span key={p.label} onMouseEnter={() => setHv(i)} onMouseLeave={() => setHv(-1)} className="flex items-center gap-1.5 text-xs font-bold"><i className="w-3 h-3 rounded-full inline-block" style={{ background: p.color }} />{p.label} {p.value}</span>)}</div>
    </div>
  );
}

export default function RentTracker() {
  const { token } = useAuth();
  const api = useMemo(() => call(token), [token]);
  const [pays, setPays] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [f, setF] = useState("all");
  const [q, setQ] = useState("");
  const [toast, setToast] = useState("");
  const [busy, setBusy] = useState("");
  const [receipt, setReceipt] = useState(null);
  const say = (m) => { setToast(m); setTimeout(() => setToast(""), 2600); };

  const load = async () => {
    const [a, b] = await Promise.all([api("/api/payments"), api("/api/payments/analytics")]);
    if (a.ok && Array.isArray(a.data)) { setPays(a.data); setErr(""); } else setErr(a.data.message || "Could not load payments");
    setStats(b.ok && b.data && b.data.summary ? b.data : null);
    setLoading(false);
  };
  useEffect(() => { load(); }, []);
  const post = async (url, key) => { setBusy(key); const r = await api(url, "POST"); say(r.data.message || (r.ok ? "Done" : "Failed")); if (r.ok) load(); setBusy(""); };

  const s = stats && stats.summary;
  const nm = (p) => (p.student && p.student.name) || (p.studentInfo && p.studentInfo.name) || "Deleted student";
  const em = (p) => (p.student && p.student.email) || (p.studentInfo && p.studentInfo.email) || "";
  const rm = (p) => (p.student && p.student.roomNumber) || (p.studentInfo && p.studentInfo.roomNumber) || "-";
  const unpaid = pays.filter((p) => p.status !== "paid");
  const messPaid = pays.filter((p) => p.status === "paid").reduce((a, p) => a + (p.messFee || 0), 0);
  const aging = [["On time", unpaid.filter((p) => !p.lateDays).length, "#12B886"], ["1-7 days late", unpaid.filter((p) => p.lateDays >= 1 && p.lateDays <= 7).length, "#F59F00"], ["8-30 days late", unpaid.filter((p) => p.lateDays >= 8 && p.lateDays <= 30).length, "#FF6A3D"], ["30+ days late", unpaid.filter((p) => p.lateDays > 30).length, "#C2255C"]];
  const rows = useMemo(() => pays.filter((p) => (f === "all" || p.status === f) && (!q.trim() || (nm(p) + " " + em(p) + " " + rm(p)).toLowerCase().includes(q.trim().toLowerCase()))).sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate)), [pays, f, q]);

  const cols = [
    { h: "Student", r: (p) => <><p className="font-extrabold">{nm(p)}</p><p className="text-xs" style={{ color: "#6B7B73" }}>{em(p)}</p></> },
    { h: "Room", r: (p) => <b>{rm(p)}</b> },
    { h: "Period", r: (p) => <span className="text-xs">{p.month}</span> },
    { h: "Due", r: (p) => fmtD(p.dueDate) },
    { h: "Rent", r: (p) => <><b>{RS}{inr(p.amount)}</b>{p.messFee > 0 && <span className="block text-[10px] font-bold" style={{ color: "#C97B1A" }}>+ mess {RS}{inr(p.messFee)}</span>}</> },
    { h: "Late fee", r: (p) => (p.lateFee > 0 ? <span className="font-extrabold" style={{ color: "#D9421A" }}>{RS}{inr(p.lateFee)}<span className="block text-[10px]">{p.lateDays} day(s)</span></span> : <span style={{ color: "#B8C4BD" }}>-</span>) },
    { h: "Status", r: (p) => <Pill s={p.status === "overdue" ? "unpaid" : p.status} label={p.status} /> },
    { h: "Action", r: (p) => (p.status === "paid" ? <B c={INK} onClick={() => setReceipt(p)}><MdReceiptLong /> Receipt</B> : <B c="#FFC93C" onClick={() => post("/api/payments/" + p._id + "/remind", p._id)} disabled={busy === p._id}><MdSend /> Remind</B>) },
  ];
  const tiles = s ? [["Collected", s.collected, <MdTrendingUp />, "#7DF9C1", RS], ["Pending (with late fee)", s.pending, <MdPending />, "#FFC93C", RS], ["Late fee earned", s.lateCollected, <MdTimer />, "#FF8A5C", RS], ["Mess fee collected", messPaid, <MdRestaurant />, "#6CC4FF", RS]] : [];

  return (
    <Layout title="Rent Tracker">
      <HcCss />
      <div className="hk space-y-6">
        <Hero title="Rent tracker" sub={"Bills are created automatically from each allotment date. Late fee " + RS + (s ? s.lateRate : 100) + " per day."} tiles={tiles}>
          <B c="#fff" onClick={() => csv("rent-bills.csv", ["Student", "Email", "Room", "Period", "Due", "Rent", "Mess", "Late fee", "Status"], rows.map((p) => [nm(p), em(p), rm(p), p.month, fmtD(p.dueDate), p.amount, p.messFee || 0, p.lateFee, p.status]))} disabled={!rows.length}><MdDownload /> Export CSV</B>
          <B c="#FFC93C" onClick={() => post("/api/payments/remind-all", "all")} disabled={busy === "all" || unpaid.length === 0}><MdNotificationsActive /> {busy === "all" ? "Sending..." : "Remind all unpaid (" + unpaid.length + ")"}</B>
        </Hero>
        <Err>{err}</Err>
        {loading ? <p className="text-center py-16" style={{ color: "#6B7B73" }}>Loading rent data...</p> : (
          <>
            {stats && (
              <div className="grid lg:grid-cols-3 gap-5">
                <Panel className="lg:col-span-2" title="Collected vs pending" sub="Last 6 months with the collection rate line. Hover a month, tap the legend to hide a series."><Combo data={stats.monthly} /></Panel>
                <Panel title="Collection rate" sub="All bills so far"><Gauge pct={s.collectionRate} /><div className="mt-2"><Ring parts={[{ label: "Paid", value: s.paidCount, color: "#12B886" }, { label: "Pending", value: s.pendingCount, color: "#F59F00" }, { label: "Overdue", value: s.overdueCount, color: "#FF6A3D" }]} /></div></Panel>
              </div>
            )}
            <div className="grid lg:grid-cols-2 gap-5">
              <Panel title="How late are the unpaid bills?" sub="Aging of unpaid bills">{aging.map(([l, v, c]) => <HBar key={l} label={l} value={v} max={Math.max(1, ...aging.map((a) => a[1]))} color={c} />)}</Panel>
              <Panel title="Who owes the most" sub="Top dues including late fee">
                {stats && stats.topDefaulters.length ? stats.topDefaulters.map((d, i) => <HBar key={d.name + i} label={d.name + " (Room " + d.room + ")"} value={d.due} max={stats.topDefaulters[0].due || 1} color={["#FF6A3D", "#F59F00", "#7950F2", "#228BE6", "#12B886"][i % 5]} text={RS + inr(d.due)} />) : <p className="text-sm py-6 text-center" style={{ color: "#6B7B73" }}>No unpaid bills.</p>}
              </Panel>
            </div>
            <Panel title="All bills" right={null}>
              <div className="flex items-center gap-2 flex-wrap mb-3"><Search value={q} onChange={setQ} placeholder="Search student, email or room" /><Chips items={[["all", "All"], ["paid", "Paid"], ["pending", "Pending"], ["overdue", "Overdue"]]} value={f} onChange={setF} /></div>
              <DataTable cols={cols} rows={rows} per={10} empty="No bills yet. Bills appear automatically once students complete a month." />
            </Panel>
          </>
        )}
      </div>
      <Toast msg={toast} />
      {receipt && <ReceiptModal payment={receipt} student={receipt.student} onClose={() => setReceipt(null)} />}
    </Layout>
  );
}
