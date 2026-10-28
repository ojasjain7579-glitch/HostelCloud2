import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { C, RS, inr, ProCSS, SectionLabel, Card, Legend, Bar, Donut, AreaChart } from "./Pro";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function MessLeaveWidget() {
  const { token, user } = useAuth();
  const [m, setM] = useState(null);
  const [l, setL] = useState(null);
  useEffect(() => {
    const h = { Authorization: "Bearer " + token };
    const g = (u) => fetch(API + u, { headers: h, cache: "no-store" }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
    g("/api/mess/report").then(setM); g("/api/leave/report").then(setL);
  }, [token]);
  if (!m && !l) return null;
  const ms = m && m.summary, ls = l && l.summary, warden = user && user.role === "warden";
  const max = ls ? Math.max(1, ls.pending, ls.approved, ls.out, ls.completed) : 1;
  return (
    <>
      <ProCSS />
      <SectionLabel>Mess and leave</SectionLabel>
      <div className="grid lg:grid-cols-3 gap-5">
        {ms && <Card title="Mess coverage" sub={ms.pending + " join request(s) waiting"} className="flex flex-col items-center">
          <Donut size={160} label="in mess" value={ms.active} parts={[{ label: "In mess", value: ms.active, color: C.primary }, { label: "Not joined", value: Math.max(0, ms.students - ms.active), color: C.soft }]} />
          <div className="mt-3"><Legend items={[{ label: "In mess", color: C.primary, value: ms.active }, { label: "Not joined", color: C.soft, value: Math.max(0, ms.students - ms.active) }]} /></div>
          {warden && <Link to="/warden/mess" className="mt-3 text-sm font-bold" style={{ color: C.primary }}>Open mess</Link>}
        </Card>}
        {m && <Card title="Mess fee collection" sub="Last 6 months">
          <AreaChart data={m.monthly} />
          <div className="mt-2"><Legend items={[{ label: "Collected", color: C.teal, value: RS + inr(ms.collected) }, { label: "Pending", color: C.amber, value: RS + inr(ms.pendingFee) }]} /></div>
        </Card>}
        {ls && <Card title="Leave and gate" sub={"Fines unpaid " + RS + inr(ls.finesUnpaid)}>
          <Bar label="Pending" value={ls.pending} max={max} color={C.amber} />
          <Bar label="Approved" value={ls.approved} max={max} color={C.teal} />
          <Bar label="Out now" value={ls.out} max={max} color={C.sky} />
          <Bar label="Completed" value={ls.completed} max={max} color={C.violet} />
          {warden && <Link to="/warden/leave" className="mt-2 inline-block text-sm font-bold" style={{ color: C.primary }}>Open leave desk</Link>}
        </Card>}
      </div>
    </>
  );
}
