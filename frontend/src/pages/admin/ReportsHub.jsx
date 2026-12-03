import { useState, useEffect } from "react";
import Layout from "../../components/common/Layout";
import { useAuth } from "../../context/AuthContext";
import { PremCss, Hero, useApi } from "../../components/ui/Premium";
import { ChartsCss, StatCard, Panel, AreaChart, Donut, Ring, StackedColumns, HBar, PAL, inr, short } from "../../components/ui/Charts";
import { MdPrint, MdDownload, MdCurrencyRupee, MdPeople, MdApartment, MdTrendingUp, MdRestaurant, MdExitToApp } from "react-icons/md";

const TABS = [["overview", "Overview"], ["rent", "Rent"], ["mess", "Mess"], ["leave", "Leave"]];
const PRINT = "@media print{aside,header,.no-print{display:none!important}.hc-page{padding:0!important}body{background:#fff!important}}";

export default function ReportsHub() {
  const { token } = useAuth();
  const api = useApi(token);
  const [tab, setTab] = useState("overview");
  const [ov, setOv] = useState(null);
  const [pay, setPay] = useState(null);
  const [mess, setMess] = useState(null);
  const [leave, setLeave] = useState(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    api("/api/platform/overview").then((r) => (r.ok ? setOv(r.data) : setErr(r.data.message || "Could not load reports")));
    api("/api/platform/payments").then((r) => r.ok && setPay(r.data));
    api("/api/mess/report").then((r) => r.ok && setMess(r.data));
    api("/api/leave/report").then((r) => r.ok && setLeave(r.data));
  }, [api]);

  const t = ov && ov.totals;
  const hs = (ov && ov.hostels) || [];
  const ph = (pay && pay.hostels) || [];
  const csv = () => {
    if (!ov) return;
    const head = ["Hostel", "City", "Students", "Wardens", "Rooms", "Beds", "Occupied", "Occupancy %", "Collected", "Pending", "Overdue"];
    const rows = hs.map((h) => [h.name, h.city, h.students, h.wardens, h.rooms, h.beds, h.occupied, h.occupancy, h.collected, h.pending, h.overdue]);
    const text = [head].concat(rows).map((r) => r.map((v) => '"' + String(v == null ? "" : v).replace(/"/g, '""') + '"').join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([text], { type: "text/csv" }));
    const a = document.createElement("a"); a.href = url; a.download = "hostelcloud-report.csv"; a.click(); URL.revokeObjectURL(url);
  };

  const ms = mess && mess.summary;
  const ls = leave && leave.summary;
  const lmax = ls ? Math.max(1, ls.pending, ls.approved, ls.out, ls.completed) : 1;

  return (
    <Layout title="Reports">
      <PremCss /><ChartsCss /><style>{PRINT}</style>
      <div className="pm-wrap space-y-6">
        <Hero kicker="Super Admin" title="Reports" sub="One place for occupancy, rent, mess and leave. Print it or download the CSV.">
          <div className="no-print" style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button className="pm-btn" style={{ background: "#7DF9C1", color: "#0F1F1C" }} onClick={() => window.print()}><MdPrint /> Print or save as PDF</button>
            <button className="pm-btn" style={{ background: "rgba(255,255,255,.12)", color: "#fff" }} onClick={csv} disabled={!ov}><MdDownload /> CSV</button>
          </div>
        </Hero>
        {err && <div className="pm-err">{err}</div>}
        <div className="no-print" style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {TABS.map((x) => <button key={x[0]} className={"pm-chip" + (tab === x[0] ? " on" : "")} onClick={() => setTab(x[0])}>{x[1]}</button>)}
        </div>

        {tab === "overview" && t && (
          <>
            <div className="cx-kpis">
              <StatCard icon={<MdApartment />} label="Hostels" value={t.hostels} sub={t.live + " live"} color="#12B886" />
              <StatCard delay={80} icon={<MdPeople />} label="Students" value={t.students} sub={t.wardens + " wardens"} color="#228BE6" />
              <StatCard delay={160} icon={<MdCurrencyRupee />} label="Collected" value={t.collected} format={short} sub={short(t.pending) + " pending"} color="#F59F00" />
              <StatCard delay={240} icon={<MdTrendingUp />} label="Occupancy" value={t.occupancy} format={(v) => Math.round(v) + "%"} sub={t.occupied + " of " + t.beds + " beds"} color="#7950F2" />
            </div>
            <div className="cx-grid">
              <Panel className="cx-2" title="Collection trend" sub="Last 6 months"><AreaChart data={ov.monthly} color="#228BE6" /></Panel>
              <Panel title="Students per hostel" delay={100}>
                <div style={{ display: "flex", justifyContent: "center" }}><Donut size={180} center={t.students} sub="students" parts={hs.map((h, i) => ({ label: h.name, value: h.students, color: PAL[i % PAL.length] }))} /></div>
              </Panel>
            </div>
            <Panel title="Hostel wise summary">
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", fontSize: 13, borderCollapse: "collapse", minWidth: 720 }}>
                  <thead><tr style={{ textAlign: "left", color: "var(--cx-mute,#6B7B73)", fontSize: 11, letterSpacing: ".08em", textTransform: "uppercase" }}>{["Hostel", "Students", "Wardens", "Occupancy", "Collected", "Pending", "Overdue"].map((x) => <th key={x} style={{ padding: "8px 10px" }}>{x}</th>)}</tr></thead>
                  <tbody>{hs.map((h) => (
                    <tr key={h._id} style={{ borderTop: "1px solid var(--cx-line,#eef1ec)", color: "var(--cx-ink,#0F1F1C)" }}>
                      <td style={{ padding: 10, fontWeight: 800 }}>{h.name}</td><td style={{ padding: 10 }}>{h.students}</td><td style={{ padding: 10 }}>{h.wardens}</td><td style={{ padding: 10 }}>{h.occupancy}%</td>
                      <td style={{ padding: 10, fontWeight: 700 }}>{inr(h.collected)}</td><td style={{ padding: 10 }}>{inr(h.pending)}</td><td style={{ padding: 10 }}>{inr(h.overdue)}</td>
                    </tr>))}</tbody>
                </table>
              </div>
            </Panel>
          </>
        )}

        {tab === "rent" && (pay ? (
          <>
            <div className="cx-grid">
              <Panel className="cx-2" title="Rent by hostel" sub="Room rent, mess and late fee">
                <StackedColumns legend format={short} data={ph.map((h) => ({ label: h.name, parts: [{ name: "Room rent", value: h.room, color: "#12B886" }, { name: "Mess", value: h.mess, color: "#F59F00" }, { name: "Late fee", value: h.late, color: "#FF6A3D" }] }))} />
              </Panel>
              <Panel title="Collection rate" delay={100}>
                <div style={{ display: "flex", justifyContent: "center" }}><Ring size={150} value={pay.totals.rate} color="#12B886" /></div>
                <p className="cx-s" style={{ textAlign: "center", marginTop: 8 }}>{short(pay.totals.collected)} collected | {short(pay.totals.pending + pay.totals.overdue)} due</p>
              </Panel>
            </div>
            <Panel title="Monthly collection"><AreaChart data={pay.monthly} color="#228BE6" /></Panel>
          </>
        ) : <p className="cx-empty">No rent data yet.</p>)}

        {tab === "mess" && (ms ? (
          <div className="cx-grid">
            <Panel title="Mess members" sub={ms.coverage + "% of allotted students"}>
              <div style={{ display: "flex", justifyContent: "center" }}><Donut size={180} center={ms.active} sub="in mess" parts={[{ label: "In mess", value: ms.active, color: "#12B886" }, { label: "Not joined", value: Math.max(0, ms.students - ms.active), color: "#c9d3c6" }]} /></div>
            </Panel>
            <Panel title="Mess by hostel" sub="Active members">
              {(mess.byHostel || []).length ? mess.byHostel.map((x, i) => <HBar key={x.hostel} delay={i * 90} label={x.hostel} value={x.active} max={Math.max(1, ...mess.byHostel.map((y) => y.active))} color={PAL[i % PAL.length]} text={x.active} />) : <p className="cx-empty">No mess members yet.</p>}
            </Panel>
          </div>
        ) : <p className="cx-empty"><MdRestaurant /> No mess data yet.</p>)}

        {tab === "leave" && (ls ? (
          <div className="cx-grid">
            <Panel title="Leave and gate" sub={"Fines unpaid " + inr(ls.finesUnpaid)}>
              <HBar label="Pending" value={ls.pending} max={lmax} color="#F59F00" text={ls.pending} />
              <HBar label="Approved" value={ls.approved} max={lmax} color="#12B886" text={ls.approved} delay={90} />
              <HBar label="Out now" value={ls.out} max={lmax} color="#228BE6" text={ls.out} delay={180} />
              <HBar label="Completed" value={ls.completed} max={lmax} color="#7950F2" text={ls.completed} delay={270} />
            </Panel>
            <Panel title="Leave status mix" delay={100}>
              <div style={{ display: "flex", justifyContent: "center" }}><Donut size={180} center={ls.pending + ls.approved + ls.out + ls.completed} sub="requests" parts={[{ label: "Pending", value: ls.pending, color: "#F59F00" }, { label: "Approved", value: ls.approved, color: "#12B886" }, { label: "Out now", value: ls.out, color: "#228BE6" }, { label: "Completed", value: ls.completed, color: "#7950F2" }]} /></div>
            </Panel>
          </div>
        ) : <p className="cx-empty"><MdExitToApp /> No leave data yet.</p>)}
      </div>
    </Layout>
  );
}
