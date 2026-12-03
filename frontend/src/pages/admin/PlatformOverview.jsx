import { useState, useEffect, useCallback } from "react";
import Layout from "../../components/common/Layout";
import { useAuth } from "../../context/AuthContext";
import { PremCss, Hero, useApi } from "../../components/ui/Premium";
import { ChartsCss, StatCard, Panel, AreaChart, Donut, Ring, StackedColumns, HBar, Legend, PAL, inr, short } from "../../components/ui/Charts";
import { MdApartment, MdPeople, MdCurrencyRupee, MdTrendingUp, MdDownload, MdRefresh } from "react-icons/md";

const ST = { approved: ["#12B886", "Live"], pending: ["#F59F00", "Pending"], rejected: ["#FF6A3D", "Rejected"], suspended: ["#FF6A3D", "Suspended"], draft: ["#6B7B73", "Draft"] };

export default function PlatformOverview() {
  const { token } = useAuth();
  const api = useApi(token);
  const [d, setD] = useState(null);
  const [err, setErr] = useState("");

  const load = useCallback(async () => {
    const r = await api("/api/platform/overview");
    if (r.ok) { setD(r.data); setErr(""); } else setErr(r.data.message || "Could not load the overview");
  }, [api]);
  useEffect(() => { load(); }, [load]);

  const csv = () => {
    if (!d) return;
    const head = ["Hostel", "City", "Status", "Students", "Wardens", "Rooms", "Beds", "Occupied", "Occupancy %", "Collected", "Pending", "Overdue"];
    const rows = d.hostels.map((h) => [h.name, h.city, h.status, h.students, h.wardens, h.rooms, h.beds, h.occupied, h.occupancy, h.collected, h.pending, h.overdue]);
    const text = [head].concat(rows).map((r) => r.map((v) => '"' + String(v == null ? "" : v).replace(/"/g, '""') + '"').join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([text], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url; a.download = "hostelcloud-report.csv"; a.click();
    URL.revokeObjectURL(url);
  };

  const t = d && d.totals;
  const hs = (d && d.hostels) || [];
  const cols = hs.map((h) => ({ label: h.name, parts: [{ name: "Paid", value: h.collected, color: "#12B886" }, { name: "Pending", value: h.pending, color: "#F59F00" }, { name: "Overdue", value: h.overdue, color: "#FF6A3D" }] }));
  const maxStu = Math.max(1, ...hs.map((h) => h.students));

  return (
    <Layout title="Platform Overview">
      <PremCss /><ChartsCss />
      <div className="pm-wrap space-y-6">
        <Hero kicker="Super Admin" title="Platform analytics" sub="Money, occupancy and people for every hostel, in one place.">
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button className="pm-btn" style={{ background: "#7DF9C1", color: "#0F1F1C" }} onClick={csv} disabled={!d}><MdDownload /> Download report (CSV)</button>
            <button className="pm-btn" style={{ background: "rgba(255,255,255,.12)", color: "#fff" }} onClick={load}><MdRefresh /> Refresh</button>
          </div>
        </Hero>
        {err && <div className="pm-err">{err}</div>}
        {!t && !err && <div className="pm-grid">{[0, 1, 2, 3].map((i) => <div key={i} className="pm-sk" />)}</div>}

        {t && (
          <>
            <div className="cx-kpis">
              <StatCard delay={0} icon={<MdApartment />} label="Hostels" value={t.hostels} sub={t.live + " live"} color="#12B886" />
              <StatCard delay={80} icon={<MdPeople />} label="Students" value={t.students} sub={t.wardens + " wardens"} color="#228BE6" />
              <StatCard delay={160} icon={<MdCurrencyRupee />} label="Collected" value={t.collected} format={(v) => short(v)} sub={short(t.pending) + " pending"} color="#F59F00" />
              <StatCard delay={240} icon={<MdTrendingUp />} label="Occupancy" value={t.occupancy} format={(v) => Math.round(v) + "%"} sub={t.occupied + " of " + t.beds + " beds"} color="#7950F2" />
            </div>

            <div className="cx-grid">
              <Panel className="cx-2" title="Money by hostel" sub="Paid, pending and overdue rent">
                <StackedColumns data={cols} format={short} />
                <Legend items={[{ label: "Paid", color: "#12B886" }, { label: "Pending", color: "#F59F00" }, { label: "Overdue", color: "#FF6A3D" }]} />
              </Panel>
              <Panel title="Share of collection" delay={100}>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                  <Donut size={180} center={short(t.collected)} sub="collected" parts={hs.map((h, i) => ({ label: h.name, value: h.collected, color: PAL[i % PAL.length] }))} />
                  <Legend items={hs.map((h, i) => ({ label: h.name, color: PAL[i % PAL.length] }))} />
                </div>
              </Panel>
            </div>

            <div className="cx-grid">
              <Panel className="cx-2" title="Collection trend" sub="Last 6 months"><AreaChart data={d.monthly} color="#228BE6" /></Panel>
              <Panel title="Students per hostel" delay={100}>
                {hs.map((h, i) => <HBar key={h._id} delay={i * 90} label={h.name} value={h.students} max={maxStu} color={PAL[i % PAL.length]} text={h.students} />)}
              </Panel>
            </div>

            <Panel title="Occupancy by hostel" sub="How full each hostel is">
              <div style={{ display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fill,minmax(150px,1fr))", marginTop: 10 }}>
                {hs.map((h, i) => (
                  <div key={h._id} style={{ textAlign: "center" }}>
                    <div style={{ display: "flex", justifyContent: "center" }}><Ring value={h.occupancy} size={92} color={PAL[i % PAL.length]} /></div>
                    <p style={{ fontWeight: 800, fontSize: 13, marginTop: 8, color: "#0F1F1C" }}>{h.name}</p>
                    <p style={{ fontSize: 12, color: "#6B7B73" }}>{h.occupied} / {h.beds} beds</p>
                  </div>
                ))}
              </div>
            </Panel>

            <Panel title="Hostel wise summary">
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", fontSize: 13, borderCollapse: "collapse", minWidth: 760 }}>
                  <thead><tr style={{ textAlign: "left", color: "#6B7B73", fontSize: 11, letterSpacing: ".08em", textTransform: "uppercase" }}>
                    {["Hostel", "Status", "Students", "Wardens", "Occupancy", "Collected", "Pending", "Overdue"].map((x) => <th key={x} style={{ padding: "8px 10px" }}>{x}</th>)}
                  </tr></thead>
                  <tbody>
                    {hs.map((h) => { const s = ST[h.status] || ST.draft; return (
                      <tr key={h._id} style={{ borderTop: "1px solid #eef1ec" }}>
                        <td style={{ padding: 10, fontWeight: 800, color: "#0F1F1C" }}>{h.name}<br /><span style={{ fontWeight: 500, color: "#6B7B73", fontSize: 12 }}>{h.city}</span></td>
                        <td style={{ padding: 10 }}><span className="pm-badge" style={{ background: s[0] + "22", color: s[0] }}>{h.isActive ? s[1] : "Inactive"}</span></td>
                        <td style={{ padding: 10 }}>{h.students}</td><td style={{ padding: 10 }}>{h.wardens}</td><td style={{ padding: 10 }}>{h.occupancy}%</td>
                        <td style={{ padding: 10, fontWeight: 700 }}>{inr(h.collected)}</td><td style={{ padding: 10 }}>{inr(h.pending)}</td>
                        <td style={{ padding: 10, color: h.overdue ? "#c4411f" : "inherit" }}>{inr(h.overdue)}</td>
                      </tr>
                    ); })}
                  </tbody>
                </table>
              </div>
            </Panel>
          </>
        )}
      </div>
    </Layout>
  );
}
