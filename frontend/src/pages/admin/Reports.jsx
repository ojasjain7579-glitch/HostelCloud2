import { useState, useEffect, useMemo } from "react";
import Layout from "../../components/common/Layout";
import { useAuth } from "../../context/AuthContext";
import { HcCss, Hero, call, inr, RS } from "../../components/hc/HcKit";
import { Err, useHostels } from "../../components/hc/AdminKit";
import { ProCSS, SectionLabel, Card, Legend, Bar, Donut, AreaChart, C } from "../../components/charts/Pro";
import { MdApartment, MdPeople, MdMeetingRoom, MdTrendingUp } from "react-icons/md";

const PAL = [C.primary, C.teal, C.amber, C.violet, C.sky, C.rose];

export default function Reports() {
  const { token } = useAuth();
  const api = useMemo(() => call(token), [token]);
  const { hostels, error } = useHostels(token);
  const [pub, setPub] = useState({});
  const [pay, setPay] = useState(null);
  const [mess, setMess] = useState(null);
  const [leave, setLeave] = useState(null);

  useEffect(() => {
    fetch((import.meta.env.VITE_API_URL || "http://localhost:5000") + "/api/hostels").then((r) => r.json()).then((l) => { const m = {}; (Array.isArray(l) ? l : []).forEach((h) => (m[h._id] = h)); setPub(m); }).catch(() => {});
    api("/api/payments/analytics").then((r) => r.ok && r.data.summary && setPay(r.data));
    api("/api/mess/report").then((r) => r.ok && setMess(r.data));
    api("/api/leave/report").then((r) => r.ok && setLeave(r.data));
  }, []);

  const sum = (k) => hostels.reduce((a, h) => a + (Array.isArray(h[k]) ? h[k].length : Number(h[k] || 0)), 0);
  const ps = pay && pay.summary, ms = mess && mess.summary, ls = leave && leave.summary;
  const donut = hostels.map((h, i) => ({ label: h.name, value: h.studentCount || 0, color: PAL[i % PAL.length] }));
  const lmax = ls ? Math.max(1, ls.pending, ls.approved, ls.out, ls.completed) : 1;

  return (
    <Layout title="Reports">
      <HcCss /><ProCSS />
      <div className="hk space-y-6">
        <Hero kicker="Admin panel" title="Reports" sub="Occupancy, rent, mess and leave across all hostels." tiles={[["Hostels", hostels.length, <MdApartment />, "#7DF9C1"], ["Students", sum("studentCount"), <MdPeople />, "#FFC93C"], ["Rooms", sum("roomCount"), <MdMeetingRoom />, "#FF8A5C"], ["Collection rate", ps ? ps.collectionRate : 0, <MdTrendingUp />, "#6CC4FF", "", "%"]]} />
        <Err>{error}</Err>
        <div className="pro space-y-5">
          <SectionLabel>Occupancy</SectionLabel>
          <div className="grid lg:grid-cols-3 gap-5">
            <Card className="lg:col-span-2" title="Beds in use by hostel" sub="Occupied vs total beds">
              {hostels.map((h, i) => { const p = pub[h._id] || {}; const total = p.totalBeds || 0, used = Math.max(0, total - (p.freeBeds || 0)); return <Bar key={h._id} label={h.name + (h.city ? " (" + h.city + ")" : "")} value={used} max={total || 1} color={PAL[i % PAL.length]} text={used + " / " + total + " beds"} />; })}
            </Card>
            <Card title="Students per hostel" className="flex flex-col items-center"><Donut size={170} label="students" parts={donut} /><div className="mt-3"><Legend items={donut.map((x) => ({ label: x.label, color: x.color, value: x.value }))} /></div></Card>
          </div>
          <SectionLabel>Rent</SectionLabel>
          {pay ? (
            <div className="grid lg:grid-cols-3 gap-5">
              <Card className="lg:col-span-2" title="Rent collection" sub="All hostels, last 6 months"><AreaChart data={pay.monthly} /><div className="mt-2"><Legend items={[{ label: "Collected", color: C.teal, value: RS + inr(ps.collected) }, { label: "Pending", color: C.amber, value: RS + inr(ps.pending) }, { label: "Late fee earned", color: C.rose, value: RS + inr(ps.lateCollected) }]} /></div></Card>
              <Card title="Bills by status" className="flex flex-col items-center"><Donut size={170} label="bills" parts={[{ label: "Paid", value: ps.paidCount, color: C.teal }, { label: "Pending", value: ps.pendingCount, color: C.amber }, { label: "Overdue", value: ps.overdueCount, color: C.rose }]} /><div className="mt-3"><Legend items={[{ label: "Paid", color: C.teal, value: ps.paidCount }, { label: "Pending", color: C.amber, value: ps.pendingCount }, { label: "Overdue", color: C.rose, value: ps.overdueCount }]} /></div></Card>
            </div>
          ) : <p style={{ color: "#6B7B73" }}>No rent data yet.</p>}
          <SectionLabel>Mess and leave</SectionLabel>
          <div className="grid lg:grid-cols-3 gap-5">
            {ms && <Card title="Mess members" sub={ms.coverage + "% of allotted students"} className="flex flex-col items-center"><Donut size={160} label="in mess" value={ms.active} parts={[{ label: "In mess", value: ms.active, color: C.primary }, { label: "Not joined", value: Math.max(0, ms.students - ms.active), color: C.soft }]} /></Card>}
            {mess && <Card title="Mess by hostel" sub="Active members">{mess.byHostel.length ? mess.byHostel.map((x, i) => <Bar key={x.hostel} label={x.hostel} value={x.active} max={Math.max(1, ...mess.byHostel.map((y) => y.active))} color={PAL[i % PAL.length]} />) : <p className="text-sm" style={{ color: "#6B7B73" }}>No mess members yet.</p>}</Card>}
            {ls && <Card title="Leave and gate" sub={"Fines unpaid " + RS + inr(ls.finesUnpaid)}><Bar label="Pending" value={ls.pending} max={lmax} color={C.amber} /><Bar label="Approved" value={ls.approved} max={lmax} color={C.teal} /><Bar label="Out now" value={ls.out} max={lmax} color={C.sky} /><Bar label="Completed" value={ls.completed} max={lmax} color={C.violet} /></Card>}
          </div>
        </div>
      </div>
    </Layout>
  );
}
