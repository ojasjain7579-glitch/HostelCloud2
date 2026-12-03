import { useState, useEffect } from "react";
import Layout from "../../components/common/Layout";
import { useAuth } from "../../context/AuthContext";
import { PremCss, Hero, useApi } from "../../components/ui/Premium";
import { ChartsCss, StatCard, Panel, AreaChart, Donut, Ring, StackedColumns, HBar, Legend, PAL, inr, short } from "../../components/ui/Charts";
import { MdCurrencyRupee, MdHourglassTop, MdWarning, MdTrendingUp } from "react-icons/md";

const RENT = "#12B886", MESS = "#F59F00", LATE = "#FF6A3D";

export default function PaymentOverview() {
  const { token } = useAuth();
  const api = useApi(token);
  const [d, setD] = useState(null);
  const [err, setErr] = useState("");
  useEffect(() => { api("/api/platform/payments").then((r) => (r.ok ? setD(r.data) : setErr(r.data.message || "Could not load payments"))); }, [api]);

  const t = d && d.totals;
  const hs = (d && d.hostels) || [];
  const cols = hs.map((h) => ({ label: h.name, parts: [{ name: "Room rent", value: h.room, color: RENT }, { name: "Mess", value: h.mess, color: MESS }, { name: "Late fee", value: h.late, color: LATE }] }));
  const methods = (d && d.methods) || [];
  const maxM = Math.max(1, ...methods.map((m) => m.total));
  const maxDue = Math.max(1, ...hs.map((h) => h.pending + h.overdue));

  return (
    <Layout title="Payments">
      <PremCss /><ChartsCss />
      <div className="pm-wrap space-y-6">
        <Hero kicker="Super Admin" title="Payments by hostel" sub="Where the money comes from: room rent, mess and late fees. No student details on this page." />
        {err && <div className="pm-err">{err}</div>}
        {!t && !err && <div className="pm-grid">{[0, 1, 2, 3].map((i) => <div key={i} className="pm-sk" />)}</div>}

        {t && (
          <>
            <div className="cx-kpis">
              <StatCard delay={0} icon={<MdCurrencyRupee />} label="Collected" value={t.collected} format={short} sub={"Room " + short(t.room) + ", Mess " + short(t.mess)} color={RENT} />
              <StatCard delay={80} icon={<MdTrendingUp />} label="Collection rate" value={t.rate} format={(v) => Math.round(v) + "%"} sub="Paid out of all billed" color="#228BE6" />
              <StatCard delay={160} icon={<MdHourglassTop />} label="Pending" value={t.pending} format={short} sub="Not yet due or unpaid" color={MESS} />
              <StatCard delay={240} icon={<MdWarning />} label="Overdue" value={t.overdue} format={short} sub={"Late fees earned " + short(t.late)} color={LATE} />
            </div>

            <div className="cx-grid">
              <Panel className="cx-2" title="Collected by hostel" sub="Split into room rent, mess and late fee">
                <StackedColumns data={cols} format={short} />
                <Legend items={[{ label: "Room rent", color: RENT }, { label: "Mess", color: MESS }, { label: "Late fee", color: LATE }]} />
              </Panel>
              <Panel title="What the money is for" delay={100}>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                  <Donut size={180} center={short(t.collected)} sub="collected" parts={[{ value: t.room, color: RENT }, { value: t.mess, color: MESS }, { value: t.late, color: LATE }]} />
                  <Legend items={[{ label: "Room ", color: RENT, value: short(t.room) }, { label: "Mess ", color: MESS, value: short(t.mess) }, { label: "Late ", color: LATE, value: short(t.late) }]} />
                </div>
              </Panel>
            </div>

            <div className="cx-grid">
              <Panel className="cx-2" title="Monthly collection" sub="Last 6 months, all hostels"><AreaChart data={d.monthly} color="#228BE6" /></Panel>
              <Panel title="Paid through" sub="Payment method" delay={100}>
                {methods.length === 0 ? <p className="cx-empty">No payments yet</p> : methods.map((m, i) => <HBar key={m.method} delay={i * 100} label={String(m.method).toUpperCase()} value={m.total} max={maxM} color={PAL[i % PAL.length]} text={short(m.total)} />)}
              </Panel>
            </div>

            <Panel title="Hostel wise health" sub="Collection rate and dues for each hostel">
              <div style={{ display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fill,minmax(260px,1fr))", marginTop: 12 }}>
                {hs.map((h, i) => (
                  <div key={h._id} style={{ border: "1px solid #e5e9e3", borderRadius: 20, padding: 16, display: "flex", gap: 14, alignItems: "center" }}>
                    <Ring value={h.rate} size={78} color={h.rate >= 75 ? RENT : h.rate >= 40 ? MESS : LATE} />
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <p style={{ fontWeight: 800, color: "#0F1F1C", fontSize: 14 }}>{h.name}</p>
                      <p style={{ fontSize: 12, color: "#6B7B73" }}>Collected {inr(h.collected)}</p>
                      <HBar label="Dues" value={h.pending + h.overdue} max={maxDue} color={LATE} text={short(h.pending + h.overdue)} delay={i * 80} />
                    </div>
                  </div>
                ))}
              </div>
            </Panel>
          </>
        )}
      </div>
    </Layout>
  );
}
