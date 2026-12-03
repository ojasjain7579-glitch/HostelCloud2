import { useState, useEffect } from "react";
import Layout from "../../components/common/Layout";
import { useAuth } from "../../context/AuthContext";
import { PremCss, Hero, useApi } from "../../components/ui/Premium";
import { ChartsCss, StatCard, Panel, Donut, Ring, StackedColumns, HBar, PAL, inr } from "../../components/ui/Charts";
import { MdMeetingRoom, MdHotel, MdTrendingUp, MdHome } from "react-icons/md";

const TYPES = [["single", "Single", "#12B886"], ["double", "Double", "#228BE6"], ["triple", "Triple", "#F59F00"], ["four", "4 sharing", "#7950F2"]];

export default function RoomsOverview() {
  const { token } = useAuth();
  const api = useApi(token);
  const [d, setD] = useState(null);
  const [err, setErr] = useState("");
  const [sel, setSel] = useState("");
  useEffect(() => { api("/api/platform/rooms").then((r) => (r.ok ? setD(r.data) : setErr(r.data.message || "Could not load rooms"))); }, [api]);

  const hs = (d && d.hostels) || [];
  const view = sel ? hs.filter((h) => h._id === sel) : hs;
  const sum = (f) => view.reduce((a, h) => a + f(h), 0);
  const rooms = sum((h) => h.rooms), beds = sum((h) => h.beds), occ = sum((h) => h.occupied);
  const st = { empty: sum((h) => h.status.empty), partial: sum((h) => h.status.partial), full: sum((h) => h.status.full) };
  const cols = hs.map((h) => ({ label: h.name, parts: TYPES.map((t) => ({ name: t[1], value: (h.types[t[0]] || {}).rooms || 0, color: t[2] })) }));
  const typeParts = TYPES.map((t) => ({ label: t[1], color: t[2], value: view.reduce((a, h) => a + ((h.types[t[0]] || {}).rooms || 0), 0) }));
  const avgRent = TYPES.map((t) => {
    let n = 0, s = 0;
    view.forEach((h) => { const x = h.types[t[0]]; if (x) { n += x.rooms; s += x.rent * x.rooms; } });
    return { label: t[1], color: t[2], value: n ? Math.round(s / n) : 0 };
  });
  const maxRent = Math.max(1, ...avgRent.map((a) => a.value));
  const fl = {};
  view.forEach((h) => h.floors.forEach((f) => { const o = (fl[f.floor] = fl[f.floor] || { beds: 0, occupied: 0 }); o.beds += f.beds; o.occupied += f.occupied; }));
  const floors = Object.keys(fl).map(Number).sort((a, b) => a - b);
  const selIdx = hs.findIndex((h) => h._id === sel);
  const name = sel ? (hs.find((h) => h._id === sel) || {}).name : "all hostels";

  return (
    <Layout title="Rooms">
      <PremCss /><ChartsCss />
      <div className="pm-wrap space-y-6">
        <Hero kicker="Super Admin" title="Rooms and beds" sub="Tap a hostel to filter every chart. Hover for details. Hostel Admins manage the rooms themselves." />
        {err && <div className="pm-err">{err}</div>}
        {!d && !err && <div className="pm-grid">{[0, 1, 2, 3].map((i) => <div key={i} className="pm-sk" />)}</div>}
        {d && (
          <>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button className={"pm-chip" + (!sel ? " on" : "")} onClick={() => setSel("")}>All hostels</button>
              {hs.map((h) => <button key={h._id} className={"pm-chip" + (sel === h._id ? " on" : "")} onClick={() => setSel(sel === h._id ? "" : h._id)}>{h.name}</button>)}
            </div>

            <div className="cx-kpis">
              <StatCard delay={0} icon={<MdMeetingRoom />} label="Rooms" value={rooms} sub={name} color="#12B886" />
              <StatCard delay={80} icon={<MdHotel />} label="Beds" value={beds} sub={occ + " occupied"} color="#228BE6" />
              <StatCard delay={160} icon={<MdTrendingUp />} label="Occupancy" value={beds ? (occ * 100) / beds : 0} format={(v) => Math.round(v) + "%"} sub={Math.max(0, beds - occ) + " beds free"} color="#7950F2" />
              <StatCard delay={240} icon={<MdHome />} label="Empty rooms" value={st.empty} sub={st.full + " completely full"} color="#FF6A3D" />
            </div>

            <div className="cx-grid">
              <Panel className="cx-2" title="Room types by hostel" sub="Tap a column to filter. Tap a legend chip to hide a type.">
                <StackedColumns data={cols} legend selected={selIdx} onSelect={(i) => setSel(hs[i]._id === sel ? "" : hs[i]._id)} />
              </Panel>
              <Panel title="Room status" sub={name} delay={100}>
                <div style={{ display: "flex", justifyContent: "center" }}>
                  <Donut size={190} center={rooms} sub="rooms" parts={[{ label: "Full", value: st.full, color: "#FF6A3D" }, { label: "Partly filled", value: st.partial, color: "#F59F00" }, { label: "Empty", value: st.empty, color: "#12B886" }]} />
                </div>
              </Panel>
            </div>

            <div className="cx-grid">
              <Panel title="Rooms by type" sub={name}>
                <div style={{ display: "flex", justifyContent: "center" }}><Donut size={190} center={rooms} sub="rooms" parts={typeParts} /></div>
              </Panel>
              <Panel title="Average rent by type" sub="Per month">
                {avgRent.map((a, i) => <HBar key={a.label} delay={i * 100} label={a.label} value={a.value} max={maxRent} color={a.color} text={inr(a.value)} />)}
              </Panel>
            </div>

            <div className="cx-grid">
              <Panel title="Floor wise occupancy" sub={name}>
                {floors.length === 0 ? <p className="cx-empty">No rooms yet</p> : floors.map((f, i) => <HBar key={f} delay={i * 90} label={"Floor " + f} value={fl[f].occupied} max={fl[f].beds || 1} color={PAL[i % PAL.length]} text={fl[f].occupied + " / " + fl[f].beds + " beds"} />)}
              </Panel>
              <Panel title="Occupancy by hostel" sub="Tap a ring to filter">
                <div style={{ display: "grid", gap: 14, gridTemplateColumns: "repeat(auto-fill,minmax(120px,1fr))", marginTop: 10 }}>
                  {hs.map((h, i) => (
                    <div key={h._id} onClick={() => setSel(sel === h._id ? "" : h._id)} style={{ textAlign: "center", cursor: "pointer", opacity: sel && sel !== h._id ? 0.4 : 1, transition: "opacity .25s" }}>
                      <div style={{ display: "flex", justifyContent: "center" }}><Ring value={h.occupancy} size={84} color={PAL[i % PAL.length]} /></div>
                      <p style={{ fontWeight: 800, fontSize: 12, marginTop: 6, color: "var(--cx-ink,#0F1F1C)" }}>{h.name}</p>
                    </div>
                  ))}
                </div>
              </Panel>
            </div>
          </>
        )}
      </div>
    </Layout>
  );
}
