import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Layout from "../../components/common/Layout";
import MessLeaveWidget from "../../components/charts/MessLeaveWidget";
import WardenBanner from "../../components/warden/WardenBanner"; // HC-MS2
import { useAuth } from "../../context/AuthContext";
import { C, RS, inr, ProCSS, PageHead, SectionLabel, Stat, Card, Legend, Bar, Donut, AreaChart } from "../../components/charts/Pro";
import { MdMeetingRoom, MdPeople, MdBookOnline, MdReport, MdGroups, MdSend, MdPayments, MdBed, MdArrowForward } from "react-icons/md";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

function WardenDashboard() {
  const { token } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [d, setD] = useState({ rooms: [], reqs: [], comps: [], vis: [], inv: [], stats: null });

  useEffect(() => {
    const headers = { Authorization: "Bearer " + token };
    const get = async (u) => {
      try { const r = await fetch(API + u, { headers, cache: "no-store" }); const j = await r.json().catch(() => null); return r.ok ? j : null; } catch (e) { return null; }
    };
    (async () => {
      const [rooms, reqs, comps, vis, inv, stats] = await Promise.all([get("/api/rooms"), get("/api/room-requests"), get("/api/complaints"), get("/api/visitors"), get("/api/room-invites"), get("/api/payments/analytics")]);
      if (!rooms && !reqs) setError("Could not load dashboard data.");
      const arr = (x) => (Array.isArray(x) ? x : []);
      setD({ rooms: arr(rooms), reqs: arr(reqs), comps: arr(comps), vis: arr(vis), inv: arr(inv), stats: stats && stats.summary ? stats : null });
      setLoading(false);
    })();
  }, [token]);

  const cap = d.rooms.reduce((s, r) => s + (r.capacity || 0), 0);
  const occ = d.rooms.reduce((s, r) => s + (r.occupied || 0), 0);
  const free = Math.max(0, cap - occ);
  const pReq = d.reqs.filter((r) => r.status === "pending");
  const pComp = d.comps.filter((c) => c.status === "pending");
  const pVis = d.vis.filter((v) => v.status === "pending");
  const pInv = d.inv.filter((i) => i.status === "pending");
  const s = d.stats && d.stats.summary;
  const overdue = s ? s.overdueCount : 0;
  const work = [
    { label: "Room requests", value: pReq.length, color: C.amber, link: "/warden/booking-requests" },
    { label: "Complaints", value: pComp.length, color: C.rose, link: "/warden/complaints" },
    { label: "Visitor requests", value: pVis.length, color: C.sky, link: "/warden/visitors" },
    { label: "Room offers", value: pInv.length, color: C.violet, link: "/warden/room-allotment" },
    { label: "Overdue bills", value: overdue, color: C.rose, link: "/warden/rent-tracker" },
  ];
  const wmax = Math.max(1, ...work.map((w) => w.value));

  return (
    <Layout title="Dashboard">
      <ProCSS />
      <div className="pro pro-theme space-y-6">
        <WardenBanner />
        {error && <div className="pro-card px-4 py-3 text-sm font-semibold" style={{ color: C.rose }}>{error}</div>}
        {loading ? (
          <div className="text-center py-20" style={{ color: C.mute }}>
            <div className="w-9 h-9 rounded-full animate-spin mx-auto mb-4" style={{ border: "3px solid " + C.line, borderTopColor: C.primary }} />Loading dashboard...
          </div>
        ) : (
          <>
            <PageHead title="Hostel overview" sub="Beds, rent and pending work for your hostel at a glance." />

            <MessLeaveWidget />

            <SectionLabel>Hostel overview</SectionLabel>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <Stat label="Students housed" value={occ} icon={<MdPeople />} tone={C.primary} link="/warden/students" delay={0} />
              <Stat label="Available beds" value={free} icon={<MdBed />} tone={C.teal} link="/warden/manage-rooms" delay={50} />
              <Stat label="Total rooms" value={d.rooms.length} icon={<MdMeetingRoom />} tone={C.slate} link="/warden/manage-rooms" delay={100} />
              <Stat label="Collection rate" value={s ? s.collectionRate : 0} suffix="%" icon={<MdPayments />} tone={C.violet} link="/warden/rent-tracker" delay={150} sub={s ? RS + inr(s.collected) + " collected" : ""} />
            </div>

            <SectionLabel>Needs action</SectionLabel>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <Stat label="Room requests" value={pReq.length} icon={<MdBookOnline />} tone={C.amber} link="/warden/booking-requests" delay={0} />
              <Stat label="Open complaints" value={pComp.length} icon={<MdReport />} tone={C.rose} link="/warden/complaints" delay={50} />
              <Stat label="Visitor requests" value={pVis.length} icon={<MdGroups />} tone={C.sky} link="/warden/visitors" delay={100} />
              <Stat label="Pending offers" value={pInv.length} icon={<MdSend />} tone={C.violet} link="/warden/room-allotment" delay={150} />
            </div>

            <div className="grid lg:grid-cols-3 gap-5">
              <Card className="lg:col-span-2" title="Rent collection" sub="Collected vs pending, last 6 months"
                right={s && <div className="text-right"><p className="text-xs font-semibold" style={{ color: C.mute }}>Pending now</p><p className="text-xl font-extrabold" style={{ color: C.amber }}>{RS}{inr(s.pending)}</p></div>}>
                {d.stats ? (
                  <>
                    <AreaChart data={d.stats.monthly} />
                    <div className="mt-2"><Legend items={[{ label: "Collected", color: C.teal, value: RS + inr(s.collected) }, { label: "Pending", color: C.amber, value: RS + inr(s.pending) }]} /></div>
                  </>
                ) : <p className="text-sm text-center py-12" style={{ color: C.mute }}>Rent data will appear once students are billed.</p>}
              </Card>
              <Card title="Bed occupancy" sub="Occupied vs free beds" className="flex flex-col items-center">
                <Donut size={170} label="beds" value={cap} parts={[{ label: "Occupied", value: occ, color: C.primary }, { label: "Free", value: free, color: C.teal }]} />
                <div className="mt-4"><Legend items={[{ label: "Occupied", color: C.primary, value: occ }, { label: "Free", color: C.teal, value: free }]} /></div>
              </Card>
            </div>

            <div className="grid lg:grid-cols-3 gap-5">
              <Card title="Work waiting" sub="Click a row to open it">
                {work.map((w) => <Bar key={w.label} {...w} max={wmax} />)}
              </Card>
              <Card title="Latest requests" sub="Most recent items to review">
                {pReq.length + pComp.length + pVis.length === 0 ? (
                  <p className="text-sm text-center py-8" style={{ color: C.mute }}>Nothing pending. You are all caught up.</p>
                ) : (
                  <div className="space-y-1">
                    {pReq.slice(0, 3).map((r) => <Row key={r._id} to="/warden/booking-requests" tone={C.amber} icon={<MdBookOnline />} text={<><b>{(r.student && r.student.name) || "Student"}</b> requested Room {r.room && r.room.roomNumber}</>} />)}
                    {pComp.slice(0, 3).map((c) => <Row key={c._id} to="/warden/complaints" tone={C.rose} icon={<MdReport />} text={<><b>{c.title}</b> ({c.category})</>} />)}
                    {pVis.slice(0, 3).map((v) => <Row key={v._id} to="/warden/visitors" tone={C.sky} icon={<MdGroups />} text={<>Visitor <b>{v.visitorName}</b></>} />)}
                  </div>
                )}
              </Card>
              <Card title="Top rent dues" sub="Students who owe the most">
                {d.stats && d.stats.topDefaulters.length > 0 ? d.stats.topDefaulters.map((x, i) => (
                  <Bar key={x.name + i} label={x.name + " (Room " + x.room + ")"} value={x.due} max={d.stats.topDefaulters[0].due || 1} color={C.rose} text={RS + inr(x.due)} link="/warden/rent-tracker" />
                )) : <p className="text-sm text-center py-8" style={{ color: C.mute }}>No unpaid bills.</p>}
              </Card>
            </div>
          </>
        )}
      </div>
    </Layout>
  );
}

function Row({ to, tone, icon, text }) {
  return (
    <Link to={to} className="flex items-center gap-3 rounded-xl px-2 py-2.5 pro-link">
      <span className="w-8 h-8 rounded-lg flex items-center justify-center text-base flex-shrink-0" style={{ background: tone + "1A", color: tone }}>{icon}</span>
      <span className="text-sm flex-1 truncate">{text}</span>
      <MdArrowForward style={{ color: C.mute }} />
    </Link>
  );
}

export default WardenDashboard;

