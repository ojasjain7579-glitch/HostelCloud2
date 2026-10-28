import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Layout from "../../components/common/Layout";
import StudentBanner from "../../components/student/StudentBanner";
import StudentMessCard from "../../components/hc/StudentMessCard";
import { useAuth } from "../../context/AuthContext";
import { KitCSS, Reveal, INK, H, HAND, stk, API } from "../../components/student/StudentKit";
import {
  MdMeetingRoom, MdPayment, MdReport, MdCampaign, MdArrowForward, MdSearch, MdGroups, MdCelebration, MdPerson,
  MdSend, MdTimer, MdReceiptLong,
} from "react-icons/md";

const inr = (n) => Number(n || 0).toLocaleString("en-IN");
const RS = "\u20B9";

function Num({ to }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    let raf;
    const t0 = performance.now();
    const tick = (t) => { const p = Math.min(1, (t - t0) / 900); setV(Math.round((Number(to) || 0) * (1 - Math.pow(1 - p, 3)))); if (p < 1) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to]);
  return <span>{v}</span>;
}

const PRI = { info: "#7DF9C1", important: "#FFC93C", urgent: "#FF6A3D" };

const StudentDashboard = () => {
  const { user, token } = useAuth();
  const [d, setD] = useState({ me: null, pays: [], comps: [], notices: [], invites: [], rooms: [], next: null });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const headers = { Authorization: "Bearer " + token };
    const get = async (u) => {
      try { const r = await fetch(API + u, { headers, cache: "no-store" }); const j = await r.json().catch(() => null); return r.ok ? j : null; } catch (e) { return null; }
    };
    (async () => {
      const [me, pays, comps, notices, invites, rooms, next] = await Promise.all([
        get("/api/auth/me"), get("/api/payments/my"), get("/api/complaints/my"), get("/api/notices"), get("/api/room-invites/my"), get("/api/rooms"), get("/api/payments/my-next"),
      ]);
      const arr = (x) => (Array.isArray(x) ? x : []);
      setD({ me, pays: arr(pays), comps: arr(comps), notices: arr(notices), invites: arr(invites), rooms: arr(rooms), next });
      setLoading(false);
    })();
  }, [token]);

  const roomNumber = d.me && d.me.roomNumber ? d.me.roomNumber : "";
  const room = d.rooms.find((r) => String(r.roomNumber) === String(roomNumber));
  const unpaid = d.pays.filter((p) => p.status !== "paid").sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
  const due = unpaid[0];
  const rentStatus = !roomNumber ? "No room yet" : unpaid.some((p) => p.status === "overdue") ? "Overdue" : unpaid.length ? "Pending" : d.pays.length ? "All paid" : "No dues";
  const openComps = d.comps.filter((c) => c.status !== "resolved").length;
  const pendingOffers = d.invites.filter((i) => i.status === "pending").length;
  const name = (d.me && d.me.name) || (user && user.name) || "";

  const tiles = [
    { l: "My room", v: roomNumber || "Not allotted", bg: "#7DF9C1", i: <MdMeetingRoom />, to: roomNumber ? "/student/my-room" : "/student/rooms" },
    { l: "Rent status", v: rentStatus, bg: "#FFC93C", i: <MdPayment />, to: "/student/rent-payment" },
    { l: "Open complaints", n: openComps, bg: "#FF9A7A", i: <MdReport />, to: "/student/complaint" },
    { l: "Notices", n: d.notices.length, bg: "#ffffff", i: <MdCampaign />, to: "/student/notice-board" },
  ];
  const actions = [
    ["Browse rooms", "/student/rooms", <MdSearch />], ["My room", "/student/my-room", <MdMeetingRoom />], ["Pay rent", "/student/rent-payment", <MdReceiptLong />],
    ["Complaints", "/student/complaint", <MdReport />], ["Visitors", "/student/my-visitors", <MdGroups />], ["Moments", "/student/moments", <MdCelebration />],
    ["Notice board", "/student/notice-board", <MdCampaign />], ["Profile", "/student/profile", <MdPerson />],
  ];

  return (
    <Layout title="Dashboard">
      <KitCSS />
      <div className="space-y-6">
        <StudentBanner name={name} hostelName={d.me && d.me.hostelName} roomNumber={roomNumber} loading={loading} />

        {pendingOffers > 0 && (
          <Link to="/student/room-offers" className="sk-in sk-lift flex items-center justify-between gap-3 bg-[#FFC93C] rounded-2xl px-5 py-4" style={stk(4)}>
            <span className="flex items-center gap-3 font-extrabold"><MdSend className="text-2xl" /> You have {pendingOffers} room offer{pendingOffers > 1 ? "s" : ""} waiting for your answer</span>
            <span className="flex items-center gap-1 font-extrabold text-sm">Open <MdArrowForward /></span>
          </Link>
        )}

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {tiles.map((t, i) => (
            <Reveal key={t.l} delay={i * 70}>
              <Link to={t.to} className="sk-lift block h-full rounded-2xl p-5" style={{ ...stk(4), background: t.bg }}>
                <span className="w-11 h-11 rounded-xl bg-[#0F1F1C] text-[#7DF9C1] flex items-center justify-center text-xl">{t.i}</span>
                <p className="mt-3 text-xs font-bold opacity-60">{t.l}</p>
                <p className="text-2xl md:text-3xl font-extrabold leading-tight" style={H}>{t.n !== undefined ? <Num to={t.n} /> : t.v}</p>
              </Link>
            </Reveal>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-5">
          <Reveal className="lg:col-span-2">
            <div className="h-full rounded-3xl p-6 text-white relative overflow-hidden" style={{ background: "linear-gradient(115deg,#0F1F1C,#16302B 60%,#1F4A3E)", border: "3px solid " + INK, boxShadow: "6px 6px 0 #7DF9C1" }}>
              <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "radial-gradient(rgba(125,249,193,.4) 1px, transparent 1px)", backgroundSize: "22px 22px" }} />
              <div className="relative">
                <p className="text-2xl text-[#7DF9C1] leading-none" style={HAND}>{due ? "your next rent" : "rent"}</p>
                {due ? (
                  <>
                    <p className="text-5xl md:text-6xl font-extrabold mt-1" style={H}>{RS}{inr(due.totalPayable != null ? due.totalPayable : Number(due.amount || 0) + Number(due.lateFee || 0))}</p>
                    <p className="text-white/60 text-sm mt-1">{due.month}</p>
                    <div className="flex flex-wrap items-center gap-2 mt-3">
                      <span className="inline-flex items-center gap-1.5 text-xs font-extrabold px-3 py-1.5 rounded-full" style={{ background: due.lateDays > 0 ? "#FF6A3D" : "#7DF9C1", color: due.lateDays > 0 ? "#fff" : INK }}><MdTimer /> {due.lateDays > 0 ? "Late by " + due.lateDays + " day" + (due.lateDays > 1 ? "s" : "") : "Due " + new Date(due.dueDate).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</span>
                      {Number(due.lateFee) > 0 && <span className="text-xs font-bold text-[#FFB59E]">includes late fee {RS}{inr(due.lateFee)}</span>}
                    </div>
                    <Link to="/student/rent-payment" className="inline-flex items-center gap-2 mt-5 bg-[#FFC93C] text-[#0F1F1C] font-extrabold px-6 py-3 rounded-full" style={{ border: "3px solid #fff", boxShadow: "3px 3px 0 #7DF9C1" }}>Pay now <MdArrowForward /></Link>
                  </>
                ) : d.next && d.next.allotted ? (
                  <>
                    <p className="text-3xl md:text-4xl font-extrabold mt-1" style={H}>No dues right now</p>
                    <p className="text-white/70 mt-2">Next rent of <b className="text-[#7DF9C1]">{RS}{inr(d.next.rent)}</b> is due on <b className="text-[#FFC93C]">{new Date(d.next.nextDueDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</b>.</p>
                    {room && <p className="text-white/50 text-xs mt-1">Room {room.roomNumber} {"\u00B7"} floor {room.floor} {"\u00B7"} {room.type}</p>}
                  </>
                ) : (
                  <>
                    <p className="text-3xl font-extrabold mt-1" style={H}>Rent starts after allotment</p>
                    <p className="text-white/60 mt-2 text-sm">Pick a room and your monthly billing starts from the day it is allotted.</p>
                    <Link to="/student/rooms" className="inline-flex items-center gap-2 mt-5 bg-[#7DF9C1] text-[#0F1F1C] font-extrabold px-6 py-3 rounded-full">Browse rooms <MdArrowForward /></Link>
                  </>
                )}
              </div>
            </div>
          </Reveal>

          <Reveal delay={90}>
            <div className="h-full bg-white rounded-3xl p-5" style={stk(5)}>
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-extrabold text-xl" style={H}>Latest notices</h3>
                <Link to="/student/notice-board" className="text-xs font-extrabold underline">All</Link>
              </div>
              {d.notices.length === 0 ? <p className="text-sm text-[#0F1F1C]/50 py-6 text-center">No notices yet.</p> : (
                <div className="space-y-2">
                  {d.notices.slice(0, 3).map((n) => (
                    <Link to="/student/notice-board" key={n._id} className="block rounded-xl px-3 py-2.5 hover:bg-[#F5F7F2]" style={{ border: "2px solid " + INK }}>
                      <p className="text-sm font-extrabold flex items-center gap-2"><i className="w-2.5 h-2.5 rounded-full inline-block flex-shrink-0" style={{ background: PRI[n.priority] || "#7DF9C1", border: "1.5px solid " + INK }} /><span className="truncate">{n.title}</span></p>
                      <p className="text-[11px] font-semibold text-[#0F1F1C]/50 mt-0.5">{(n.postedBy && n.postedBy.name) || n.posterName || "Former warden"} {"\u00B7"} {new Date(n.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</p>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </Reveal>
        </div>

        <StudentMessCard />

        {/* jump-to-new */}
        <Reveal>
          <style>{`
            .jt{position:relative;overflow:hidden;transition:transform .25s ease,box-shadow .25s ease}
            .jt::before{content:"";position:absolute;inset:0;background:var(--c);transform:translateY(101%);transition:transform .38s cubic-bezier(.2,.8,.2,1)}
            .jt>*{position:relative}
            .jt:hover{transform:translate(-3px,-5px);box-shadow:8px 8px 0 #0F1F1C!important}
            .jt:hover::before{transform:none}
            .jt-ic{transition:transform .3s cubic-bezier(.2,.8,.2,1)}
            .jt:hover .jt-ic{transform:rotate(-10deg) scale(1.12)}
            .jt-ar{transition:transform .25s ease,background .25s}
            .jt:hover .jt-ar{transform:translateX(5px);background:#0F1F1C;color:#7DF9C1}
            @media (prefers-reduced-motion: reduce){.jt,.jt::before,.jt-ic,.jt-ar{transition:none}}
          `}</style>
          <div className="flex items-end justify-between flex-wrap gap-2 mb-4">
            <div>
              <p className="text-3xl text-[#FF6A3D] leading-none" style={HAND}>quick access</p>
              <h3 className="text-2xl md:text-3xl font-extrabold" style={H}>Jump to anything</h3>
            </div>
            <span className="text-xs font-bold px-3 py-1.5 rounded-full bg-white" style={{ border: "2px solid " + INK }}>8 shortcuts</span>
          </div>
          {(() => {
            const items = [
              ["Browse rooms", "Find and request a room", "/student/rooms", <MdSearch />, "#7DF9C1", 0],
              ["My room", "Photos, roommates, facilities", "/student/my-room", <MdMeetingRoom />, "#FFC93C", 0],
              ["Pay rent", "Bills, late fee and receipts", "/student/rent-payment", <MdReceiptLong />, "#FF9A7A", unpaid.length],
              ["Complaints", "Report and track issues", "/student/complaint", <MdReport />, "#FFC93C", openComps],
              ["Visitors", "Pre-approve a visit", "/student/my-visitors", <MdGroups />, "#7DF9C1", 0],
              ["Moments", "Festivals, trips, memories", "/student/moments", <MdCelebration />, "#FF9A7A", 0],
              ["Notice board", "Announcements from warden", "/student/notice-board", <MdCampaign />, "#7DF9C1", d.notices.length],
              ["Profile", "Details and verification", "/student/profile", <MdPerson />, "#FFC93C", 0],
            ];
            return (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {items.map(([l, hint, to, ic, col, badge], i) => (
                  <Link key={l} to={to} className="jt block bg-white rounded-3xl p-5" style={{ ...stk(4), "--c": col }}>
                    <div className="flex items-start justify-between">
                      <span className="jt-ic w-14 h-14 rounded-2xl flex items-center justify-center text-3xl" style={{ background: col, border: "3px solid " + INK, transform: "rotate(" + (i % 2 ? 4 : -4) + "deg)" }}>{ic}</span>
                      <span className="text-xs font-extrabold text-[#0F1F1C]/40">{String(i + 1).padStart(2, "0")}</span>
                    </div>
                    <p className="mt-4 text-xl font-extrabold leading-tight" style={H}>{l}</p>
                    <p className="text-xs font-semibold text-[#0F1F1C]/60 mt-1">{hint}</p>
                    <div className="mt-4 flex items-center justify-between">
                      {badge > 0 ? <span className="text-[11px] font-extrabold px-2.5 py-1 rounded-full bg-[#FF6A3D] text-white" style={{ border: "2px solid " + INK }}>{badge} {l === "Pay rent" ? "unpaid" : l === "Complaints" ? "open" : "new"}</span> : <span />}
                      <span className="jt-ar w-9 h-9 rounded-full bg-[#F5F7F2] flex items-center justify-center text-lg" style={{ border: "2px solid " + INK }}><MdArrowForward /></span>
                    </div>
                  </Link>
                ))}
              </div>
            );
          })()}
        </Reveal>
      </div>
    </Layout>
  );
};

export default StudentDashboard;
