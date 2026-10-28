import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import MessLeaveWidget from "../../components/charts/MessLeaveWidget";
import Layout from "../../components/common/Layout"; // HC-MS2
import { useAuth } from "../../context/AuthContext";
import { C, RS, inr, ProCSS, PageHead, SectionLabel, Stat, Card, Legend, Bar, Donut, AreaChart } from "../../components/charts/Pro";
import { MdApartment, MdPeople, MdSupervisorAccount, MdMeetingRoom, MdBed, MdTrendingUp } from "react-icons/md";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";
const PAL = [C.primary, C.teal, C.amber, C.violet, C.sky, C.rose];

function AdminDashboard() {
  const { token } = useAuth();
  const [hostels, setHostels] = useState([]);
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const headers = { Authorization: "Bearer " + token };
    const get = async (u, auth) => {
      try { const r = await fetch(API + u, { headers: auth ? headers : {}, cache: "no-store" }); const j = await r.json().catch(() => null); return { ok: r.ok, j }; } catch (e) { return { ok: false, j: null }; }
    };
    (async () => {
      const [a, p, st] = await Promise.all([get("/api/admin/hostels", true), get("/api/hostels", false), get("/api/payments/analytics", true)]);
      if (!a.ok) setError((a.j && a.j.message) || "Could not load data");
      const pub = {};
      (Array.isArray(p.j) ? p.j : []).forEach((h) => (pub[h._id] = h));
      setHostels(a.ok && Array.isArray(a.j) ? a.j.map((h) => ({ ...h, freeBeds: pub[h._id] ? pub[h._id].freeBeds : 0, totalBeds: pub[h._id] ? pub[h._id].totalBeds : 0 })) : []);
      setStats(st.ok && st.j && st.j.summary ? st.j : null);
      setLoading(false);
    })();
  }, [token]);

  const sum = (k) => hostels.reduce((a, h) => a + (Array.isArray(h[k]) ? h[k].length : Number(h[k] || 0)), 0);
  const s = stats && stats.summary;
  const donut = hostels.map((h, i) => ({ label: h.name, value: h.studentCount || 0, color: PAL[i % PAL.length] }));

  return (
    <Layout title="Admin Dashboard">
      <ProCSS />
      <div className="pro pro-theme space-y-6">
        {error && <div className="pro-card px-4 py-3 text-sm font-semibold" style={{ color: C.rose }}>{error}</div>}
        {loading ? (
          <div className="text-center py-20" style={{ color: C.mute }}>
            <div className="w-9 h-9 rounded-full animate-spin mx-auto mb-4" style={{ border: "3px solid " + C.line, borderTopColor: C.primary }} />Loading dashboard...
          </div>
        ) : (
          <>
            <PageHead title="Platform overview" sub="All hostels, students and rent in one place." />

            <SectionLabel>Overview</SectionLabel>
            <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
              <Stat label="Hostels" value={hostels.length} icon={<MdApartment />} tone={C.primary} link="/admin/hostels" delay={0} />
              <Stat label="Students" value={sum("studentCount")} icon={<MdPeople />} tone={C.teal} delay={50} />
              <Stat label="Wardens" value={sum("wardens")} icon={<MdSupervisorAccount />} tone={C.violet} link="/admin/wardens" delay={100} />
              <Stat label="Rooms" value={sum("roomCount")} icon={<MdMeetingRoom />} tone={C.slate} delay={150} />
              <Stat label="Free beds" value={sum("freeBeds")} icon={<MdBed />} tone={C.sky} delay={200} />
              <Stat label="Collection rate" value={s ? s.collectionRate : 0} suffix="%" icon={<MdTrendingUp />} tone={C.amber} delay={250} sub={s ? RS + inr(s.collected) + " collected" : ""} />
            </div>

            <MessLeaveWidget />

            <SectionLabel>Rent</SectionLabel>
            <div className="grid lg:grid-cols-3 gap-5">
              <Card className="lg:col-span-2" title="Rent collection" sub="All hostels, last 6 months"
                right={s && <div className="text-right"><p className="text-xs font-semibold" style={{ color: C.mute }}>Pending now</p><p className="text-xl font-extrabold" style={{ color: C.amber }}>{RS}{inr(s.pending)}</p></div>}>
                {stats ? (
                  <>
                    <AreaChart data={stats.monthly} />
                    <div className="mt-2"><Legend items={[{ label: "Collected", color: C.teal, value: RS + inr(s.collected) }, { label: "Pending", color: C.amber, value: RS + inr(s.pending) }, { label: "Late fee earned", color: C.rose, value: RS + inr(s.lateCollected) }]} /></div>
                  </>
                ) : <p className="text-sm text-center py-12" style={{ color: C.mute }}>Rent data appears once students are billed.</p>}
              </Card>
              <Card title="Bills by status" sub="Payment health" className="flex flex-col items-center">
                {s ? (
                  <>
                    <Donut size={170} label="bills" parts={[{ label: "Paid", value: s.paidCount, color: C.teal }, { label: "Pending", value: s.pendingCount, color: C.amber }, { label: "Overdue", value: s.overdueCount, color: C.rose }]} />
                    <div className="mt-4"><Legend items={[{ label: "Paid", color: C.teal, value: s.paidCount }, { label: "Pending", color: C.amber, value: s.pendingCount }, { label: "Overdue", color: C.rose, value: s.overdueCount }]} /></div>
                  </>
                ) : <p className="text-sm text-center py-12" style={{ color: C.mute }}>No bills yet.</p>}
              </Card>
            </div>

            <SectionLabel>Hostels</SectionLabel>
            <div className="grid lg:grid-cols-3 gap-5">
              <Card className="lg:col-span-2" title="Occupancy by hostel" sub="Beds in use">
                {hostels.length === 0 ? <p className="text-sm text-center py-8" style={{ color: C.mute }}>No hostels yet.</p> : hostels.map((h, i) => {
                  const used = Math.max(0, (h.totalBeds || 0) - (h.freeBeds || 0));
                  const pct = h.totalBeds ? Math.round((used / h.totalBeds) * 100) : 0;
                  return <Bar key={h._id} label={h.name + (h.city ? " (" + h.city + ")" : "")} value={used} max={h.totalBeds || 1} color={PAL[i % PAL.length]} text={used + " / " + (h.totalBeds || 0) + " beds, " + pct + "%"} />;
                })}
              </Card>
              <Card title="Students per hostel" sub="Where students live" className="flex flex-col items-center">
                <Donut size={170} label="students" parts={donut} />
                <div className="mt-4"><Legend items={donut.map((x) => ({ label: x.label, color: x.color, value: x.value }))} /></div>
              </Card>
            </div>

            {stats && stats.topDefaulters.length > 0 && (
              <Card title="Top rent dues" sub="Students who owe the most across all hostels">
                {stats.topDefaulters.map((x, i) => <Bar key={x.name + i} label={x.name + " (Room " + x.room + ")"} value={x.due} max={stats.topDefaulters[0].due || 1} color={C.rose} text={RS + inr(x.due)} />)}
              </Card>
            )}

            <Card title="Hostels at a glance" sub="Details for every hostel" right={<Link to="/admin/hostels" className="text-sm font-bold" style={{ color: C.primary }}>Manage hostels</Link>}>
              <div className="overflow-x-auto -mx-1">
                <table className="w-full text-sm">
                  <thead>
                    <tr style={{ color: C.mute }} className="text-left text-xs uppercase tracking-wider">
                      {["Hostel", "City", "Rooms", "Students", "Free beds", "Warden"].map((x) => <th key={x} className="px-3 py-2 font-bold">{x}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {hostels.map((h) => (
                      <tr key={h._id} className="pro-link" style={{ borderTop: "1px solid " + C.line }}>
                        <td className="px-3 py-3 font-bold">{h.name}</td>
                        <td className="px-3 py-3">{h.city || "-"}</td>
                        <td className="px-3 py-3">{h.roomCount}</td>
                        <td className="px-3 py-3">{h.studentCount}</td>
                        <td className="px-3 py-3">{h.freeBeds} / {h.totalBeds}</td>
                        <td className="px-3 py-3">{(h.wardens || []).length ? h.wardens.map((w) => w.name).join(", ") : <span className="font-bold" style={{ color: C.rose }}>No warden</span>}</td>
                      </tr>
                    ))}
                    {hostels.length === 0 && <tr><td className="px-3 py-6" style={{ color: C.mute }} colSpan={6}>No hostels yet.</td></tr>}
                  </tbody>
                </table>
              </div>
            </Card>
          </>
        )}
      </div>
    </Layout>
  );
}

export default AdminDashboard;

