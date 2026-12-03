import { useState, useEffect } from "react";
import Layout from "../../components/common/Layout";
import { useAuth } from "../../context/AuthContext";
import { PremCss, Hero, useApi } from "../../components/ui/Premium";
import { ChartsCss, StatCard, Panel, Donut, Ring, StackedColumns, HBar, AreaChart, PAL } from "../../components/ui/Charts";
import { MdReport, MdCheckCircle, MdHourglassTop, MdTrendingUp } from "react-icons/md";

const col = (s) => (/resolv|closed|done|complete/i.test(s) ? "#12B886" : /progress|process|assign/i.test(s) ? "#228BE6" : /reject|dismiss/i.test(s) ? "#7B8794" : /urgent|escal/i.test(s) ? "#FF6A3D" : "#F59F00");
const nice = (s) => String(s).replace(/[-_]/g, " ").replace(/^./, (c) => c.toUpperCase());

export default function ComplaintsOverview() {
  const { token } = useAuth();
  const api = useApi(token);
  const [d, setD] = useState(null);
  const [err, setErr] = useState("");
  const [sel, setSel] = useState("");
  useEffect(() => { api("/api/platform/complaints").then((r) => (r.ok ? setD(r.data) : setErr(r.data.message || "Could not load complaints"))); }, [api]);

  const hs = (d && d.hostels) || [];
  const sts = (d && d.statuses) || [];
  const view = sel ? hs.filter((h) => h._id === sel) : hs;
  const tot = view.reduce((a, h) => a + h.total, 0);
  const done = view.reduce((a, h) => a + h.resolved, 0);
  const byS = {};
  view.forEach((h) => Object.entries(h.byStatus).forEach(([k, n]) => { byS[k] = (byS[k] || 0) + n; }));
  const cols = hs.map((h) => ({ label: h.name, parts: sts.map((s) => ({ name: nice(s.status), value: h.byStatus[s.status] || 0, color: col(s.status) })) }));
  const cats = (d && d.categories) || [];
  const maxCat = Math.max(1, ...cats.map((c) => c.n));
  const selIdx = hs.findIndex((h) => h._id === sel);

  return (
    <Layout title="Complaints">
      <PremCss /><ChartsCss />
      <div className="pm-wrap space-y-6">
        <Hero kicker="Super Admin" title="Complaints across hostels" sub="How each hostel handles complaints. Counts only, no student details. Wardens resolve them at the hostel." />
        {err && <div className="pm-err">{err}</div>}
        {!d && !err && <div className="pm-grid">{[0, 1, 2, 3].map((i) => <div key={i} className="pm-sk" />)}</div>}
        {d && (
          <>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button className={"pm-chip" + (!sel ? " on" : "")} onClick={() => setSel("")}>All hostels</button>
              {hs.map((h) => <button key={h._id} className={"pm-chip" + (sel === h._id ? " on" : "")} onClick={() => setSel(sel === h._id ? "" : h._id)}>{h.name}</button>)}
            </div>
            <div className="cx-kpis">
              <StatCard delay={0} icon={<MdReport />} label="Total complaints" value={tot} color="#E64980" sub={sel ? "selected hostel" : "all hostels"} />
              <StatCard delay={80} icon={<MdCheckCircle />} label="Resolved" value={done} color="#12B886" sub="Closed by wardens" />
              <StatCard delay={160} icon={<MdHourglassTop />} label="Still open" value={tot - done} color="#F59F00" sub="Waiting for action" />
              <StatCard delay={240} icon={<MdTrendingUp />} label="Resolution rate" value={tot ? (done * 100) / tot : 0} format={(v) => Math.round(v) + "%"} color="#228BE6" sub="Resolved out of all" />
            </div>

            <div className="cx-grid">
              <Panel className="cx-2" title="Status by hostel" sub="Tap a column to filter. Tap a legend chip to hide a status.">
                <StackedColumns data={cols} legend selected={selIdx} onSelect={(i) => setSel(hs[i]._id === sel ? "" : hs[i]._id)} />
              </Panel>
              <Panel title="Status split" delay={100}>
                <div style={{ display: "flex", justifyContent: "center" }}>
                  <Donut size={190} center={tot} sub="complaints" parts={Object.keys(byS).map((k) => ({ label: nice(k), value: byS[k], color: col(k) }))} />
                </div>
              </Panel>
            </div>

            <div className="cx-grid">
              <Panel className="cx-2" title="New complaints per month" sub="Last 6 months, all hostels"><AreaChart data={d.monthly} color="#E64980" format={(v) => String(Math.round(v))} /></Panel>
              <Panel title="By category" delay={100}>
                {cats.length === 0 ? <p className="cx-empty">No complaints yet</p> : cats.map((c, i) => <HBar key={c.label} delay={i * 90} label={nice(c.label)} value={c.n} max={maxCat} color={PAL[i % PAL.length]} text={c.n} />)}
              </Panel>
            </div>

            <Panel title="How well each hostel resolves" sub="Resolution rate">
              <div style={{ display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fill,minmax(150px,1fr))", marginTop: 10 }}>
                {hs.map((h, i) => (
                  <div key={h._id} onClick={() => setSel(sel === h._id ? "" : h._id)} style={{ textAlign: "center", cursor: "pointer", opacity: sel && sel !== h._id ? 0.4 : 1, transition: "opacity .25s" }}>
                    <div style={{ display: "flex", justifyContent: "center" }}><Ring value={h.rate} size={90} color={h.rate >= 75 ? "#12B886" : h.rate >= 40 ? "#F59F00" : "#FF6A3D"} /></div>
                    <p style={{ fontWeight: 800, fontSize: 13, marginTop: 8, color: "var(--cx-ink,#0F1F1C)" }}>{h.name}</p>
                    <p style={{ fontSize: 12, color: "var(--cx-mute,#6B7B73)" }}>{h.resolved} of {h.total} resolved</p>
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
