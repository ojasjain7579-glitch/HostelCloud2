import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import StudentBanner from "../../components/student/StudentBanner";
import { useAuth } from "../../context/AuthContext";
import { useApi } from "../../components/ui/Premium";
import { KitCSS } from "../../components/student/StudentKit";
import { HzShell, Card, Ring, Num, inr, fmtD, ago } from "../../components/ui/Hz";
import IconTile from "../../components/ui/IconTile";
import ExploreGrid from "../../components/student/ExploreGrid";
import HostelMomentsStrip from "../../components/student/HostelMomentsStrip";
import { dayPlan, items } from "../../utils/messMenu";
import { MdMeetingRoom, MdPayment, MdReport, MdCampaign, MdSearch, MdGroups, MdPhotoLibrary, MdPerson, MdRestaurant, MdExitToApp, MdReceiptLong, MdSend } from "react-icons/md";

const DAY = 86400000;
const MN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const TL = { single: "Single", double: "Double", triple: "Triple", four: "4 sharing" };
const tot = (p) => Number(p.amount || 0) + Number(p.messFee || 0) + Number(p.lateFee || 0);
const stage = (s) => (/resolv|closed|done/i.test(String(s)) ? 3 : /progress|process|assign|work/i.test(String(s)) ? 2 : 1);
const PRI = { info: ["#3B82F6", "Info"], important: ["#F59E0B", "Important"], urgent: ["#F43F5E", "Urgent"] };
const QA = [
  ["Browse rooms", "/student/rooms", <MdSearch />, "blue"], ["My room", "/student/my-room", <MdMeetingRoom />, ""], ["Pay rent", "/student/rent-payment", <MdPayment />, "amber"],
  ["Complaints", "/student/complaint", <MdReport />, "rose"], ["Visitors", "/student/my-visitors", <MdGroups />, "teal"], ["Mess", "/student/mess", <MdRestaurant />, "violet"],
  ["Leave", "/student/leave", <MdExitToApp />, "slate"], ["Moments", "/student/moments", <MdPhotoLibrary />, "rose"], ["Notice board", "/student/notice-board", <MdCampaign />, "amber"], ["Profile", "/student/profile", <MdPerson />, "blue"],
];

const CSS = `
@keyframes sh-in{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:none}}
.sh-r1{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:18px}
@media (max-width:1000px){.sh-r1{grid-template-columns:minmax(0,1fr)}}
.sh-r1>*{min-width:0}
.sh-pass{position:relative;overflow:hidden;border-radius:22px;padding:22px 24px;color:#fff;background:radial-gradient(420px 220px at 0% 0%,rgba(var(--glow),.35),transparent 65%),linear-gradient(135deg,var(--h1),var(--h2));box-shadow:0 30px 50px -34px rgba(10,20,40,.9);animation:sh-in .5s backwards}
.sh-pass::before,.sh-pass::after{content:"";position:absolute;top:56%;width:22px;height:22px;border-radius:50%;background:var(--page)}
.sh-pass::before{left:-11px}
.sh-pass::after{right:-11px}
.sh-ph{display:flex;justify-content:space-between;align-items:center;font:800 11.5px 'Manrope',sans-serif;letter-spacing:.22em;color:var(--acl)}
.sh-chip{width:38px;height:28px;border-radius:7px;background:linear-gradient(135deg,#E9D8A6,#B8963E);box-shadow:inset 0 0 0 1px rgba(0,0,0,.2)}
.sh-pn{font:800 clamp(24px,2.6vw,32px) 'Sora',sans-serif;letter-spacing:-.035em;line-height:1.1;margin-top:18px}
.sh-ps{color:rgba(255,255,255,.72);font-weight:600;margin-top:3px}
.sh-pg{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-top:30px;padding-top:20px;border-top:2px dashed rgba(255,255,255,.22)}
@media (max-width:520px){.sh-pg{grid-template-columns:repeat(2,minmax(0,1fr))}}
.sh-pg small{display:block;font:700 11px 'Manrope',sans-serif;letter-spacing:.12em;text-transform:uppercase;color:rgba(255,255,255,.6)}
.sh-pg b{display:block;font:800 18px 'Sora',sans-serif;letter-spacing:-.02em;margin-top:2px}
.sh-pf{display:flex;justify-content:space-between;gap:10px;margin-top:18px;font-size:13px;color:rgba(255,255,255,.7)}
.sh-pf a{color:var(--acl);font-weight:800}
.sh-ml{display:grid;gap:9px}
.sh-mr{display:grid;grid-template-columns:104px minmax(0,1fr);gap:12px;align-items:start;background:var(--soft);border:1px solid var(--line);border-radius:14px;padding:10px 12px;animation:sh-in .5s backwards;animation-delay:calc(var(--i,0)*70ms)}
.sh-mr b{display:block;font:800 13.5px 'Sora',sans-serif}
.sh-mr small{color:var(--mute);font-size:11.5px;font-weight:600}
.sh-mr span{font-size:14px;line-height:1.45}
.sh-mr.no span{color:var(--mute)}
.sh-sp{display:inline-block;font:800 11px 'Manrope',sans-serif;letter-spacing:.08em;background:#FEF3C7;color:#92400E;padding:3px 10px;border-radius:99px;margin-bottom:8px}
.sh-t4{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}
@media (max-width:1100px){.sh-t4{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:520px){.sh-t4{grid-template-columns:minmax(0,1fr)}}
.sh-t{position:relative;display:flex;gap:14px;align-items:center;background:#fff;border:1px solid var(--line);border-radius:20px;padding:16px;box-shadow:var(--sh);color:var(--ink);animation:sh-in .5s backwards;animation-delay:calc(var(--i,0)*70ms);transition:transform .2s,box-shadow .2s}
.sh-t:hover{transform:translateY(-4px);box-shadow:0 22px 30px -22px rgba(15,42,74,.55)}
.sh-t small{display:block;font:800 11.5px 'Manrope',sans-serif;letter-spacing:.1em;text-transform:uppercase;color:var(--mute)}
.sh-t b{display:block;font:800 22px 'Sora',sans-serif;letter-spacing:-.03em;line-height:1.15;margin-top:2px}
.sh-t span{font-size:12.5px;color:var(--mute);font-weight:600}
.sh-g{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:18px}
.sh-g2{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);gap:18px}
@media (max-width:1000px){.sh-g,.sh-g2{grid-template-columns:minmax(0,1fr)}}
.sh-g>*,.sh-g2>*{min-width:0}
.sh-rent small.k{font:800 11.5px 'Manrope',sans-serif;letter-spacing:.14em;text-transform:uppercase;color:var(--acl)}
.sh-rent b.v{display:block;font:800 clamp(34px,4vw,50px) 'Sora',sans-serif;letter-spacing:-.04em;line-height:1.05;margin-top:4px}
.sh-chp{display:inline-block;margin-top:8px;font:800 12.5px 'Manrope',sans-serif;padding:4px 12px;border-radius:99px;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.25)}
.sh-chp.late{background:#F43F5E;border-color:#F43F5E}
.sh-bk{display:flex;gap:18px;flex-wrap:wrap;margin-top:14px;font-size:13.5px;color:rgba(255,255,255,.8)}
.sh-bk i{font-style:normal;color:#fff;font-weight:800}
.sh-pay{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:48px;padding:0 26px;margin-top:16px;border-radius:14px;background:var(--acl);color:var(--dk);font:800 15px 'Manrope',sans-serif;transition:transform .15s}
.sh-pay:hover{transform:translateY(-3px)}
.sh-yr{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:6px;margin-top:18px}
.sh-m{padding:6px 0;border-radius:8px;text-align:center;font:800 10.5px 'Manrope',sans-serif;background:rgba(255,255,255,.1);color:rgba(255,255,255,.6)}
.sh-m.paid{background:var(--acl);color:var(--dk)}
.sh-m.due{background:#F59E0B;color:#2a1700}
.sh-m.late{background:#F43F5E;color:#fff}
.sh-ok b.v{font-size:28px!important}
.sh-ck{display:flex;gap:11px;align-items:center;padding:9px 0;border-top:1px solid var(--line);font-weight:700;font-size:14.5px}
.sh-ck:first-child{border-top:0}
.sh-ck i{width:24px;height:24px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-style:normal;font-size:12px;flex:none;background:var(--soft);color:var(--mute);border:2px solid var(--line)}
.sh-ck.on i{background:var(--ac);border-color:var(--ac);color:#fff}
.sh-ck:not(.on){color:var(--mute)}
.sh-nl{display:grid;gap:10px}
.sh-n{display:block;background:#fff;border:1px solid var(--line);border-left:5px solid var(--c);border-radius:14px;padding:12px 14px;color:var(--ink);animation:sh-in .5s backwards;animation-delay:calc(var(--i,0)*70ms)}
.sh-n b{display:block;font:800 15px 'Sora',sans-serif;letter-spacing:-.02em}
.sh-n p{margin:3px 0 0;font-size:13.5px;color:var(--mute);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.sh-n small{display:block;margin-top:6px;font-size:11.5px;font-weight:700;color:var(--c)}
.sh-tr{display:grid;grid-template-columns:repeat(3,1fr);margin:16px 0 4px}
.sh-s{position:relative;text-align:center;font-size:12.5px;font-weight:800;color:var(--mute)}
.sh-s::before{content:"";position:absolute;top:13px;left:-50%;width:100%;height:3px;background:var(--line)}
.sh-s:first-child::before{display:none}
.sh-s.on::before{background:var(--ac)}
.sh-s i{position:relative;z-index:1;display:flex;width:28px;height:28px;margin:0 auto 6px;border-radius:50%;background:var(--soft);border:2px solid var(--line);align-items:center;justify-content:center;font-style:normal;font-size:13px}
.sh-s.on i{background:var(--ac);border-color:var(--ac);color:#fff}
.sh-s.on{color:var(--ink)}
.sh-q{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:14px}
.sh-qa{display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center;background:#fff;border:1px solid var(--line);border-radius:20px;padding:18px 10px;color:var(--ink);font-weight:800;font-size:14px;animation:sh-in .5s backwards;animation-delay:calc(var(--i,0)*40ms);transition:transform .2s,box-shadow .2s}
.sh-qa:hover{transform:translateY(-6px);box-shadow:0 22px 30px -22px rgba(15,42,74,.6)}
.sh-of{display:flex;align-items:center;justify-content:space-between;gap:12px;background:linear-gradient(90deg,#FDE68A,#FCD34D);color:#422006;border-radius:16px;padding:14px 20px;font-weight:800}
@media (prefers-reduced-motion:reduce){.sh-pass,.sh-mr,.sh-t,.sh-n,.sh-qa{animation:none}}
`;

export default function StudentDashboard() {
  const { user, token } = useAuth();
  const api = useApi(token);
  const [d, setD] = useState({ me: null, pays: [], comps: [], notices: [], invites: [], rooms: [], menu: null });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const g = async (u) => { const r = await api(u); return r.ok ? r.data : null; };
      const [me, pays, comps, notices, invites, rooms, menu] = await Promise.all([
        g("/api/auth/me"), g("/api/payments/my"), g("/api/complaints/my"), g("/api/notices"), g("/api/room-invites/my"), g("/api/rooms"), g("/api/mess-menu"),
      ]);
      const arr = (x) => (Array.isArray(x) ? x : []);
      setD({ me, pays: arr(pays), comps: arr(comps), notices: arr(notices), invites: arr(invites), rooms: arr(rooms), menu });
      setLoading(false);
    })();
  }, [api]);

  const roomNumber = d.me && d.me.roomNumber ? d.me.roomNumber : "";
  const room = d.rooms.find((r) => String(r.roomNumber) === String(roomNumber));
  const unpaid = d.pays.filter((p) => p.status !== "paid").sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
  const due = unpaid[0];
  const paidCount = d.pays.filter((p) => p.status === "paid").length;
  const openComps = d.comps.filter((c) => stage(c.status) < 3).length;
  const pendingOffers = d.invites.filter((i) => i.status === "pending").length;
  const name = (d.me && d.me.name) || (user && user.name) || "";
  const rentWord = !roomNumber ? "No room yet" : unpaid.some((p) => p.status === "overdue") ? "Overdue" : unpaid.length ? "Pending" : d.pays.length ? "All paid" : "No dues";
  const daysLeft = due ? Math.floor((new Date(due.dueDate) - Date.now()) / DAY) : 0;
  const late = due && (due.status === "overdue" || daysLeft < 0);
  const yr = new Date().getFullYear();
  const months = MN.map((m, i) => {
    const ps = d.pays.filter((p) => { const x = new Date(p.dueDate); return x.getFullYear() === yr && x.getMonth() === i; });
    return { m, s: !ps.length ? "" : ps.some((p) => p.status === "overdue") ? "late" : ps.some((p) => p.status !== "paid") ? "due" : "paid" };
  });
  const steps = [["Account created", true], ["Room allotted", !!roomNumber], ["First rent paid", paidCount > 0], ["All dues clear", !!roomNumber && unpaid.length === 0 && d.pays.length > 0]];
  const pct = Math.round((steps.filter((s) => s[1]).length * 100) / steps.length);
  const notes = d.notices.slice(0, 4);
  const lastC = d.comps.slice().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0];
  const cs = lastC ? stage(lastC.status) : 0;
  const plan = d.menu ? dayPlan(d.menu, new Date()) : null;
  const hasMenu = plan && plan.meals.some((m) => items(m.text).length);

  const tiles = [
    ["My room", roomNumber || "Not allotted", room ? (TL[room.type] || room.type) + ", floor " + room.floor : "Find your room", <MdMeetingRoom />, "", roomNumber ? "/student/my-room" : "/student/rooms"],
    ["Rent", rentWord, due ? "Next due " + fmtD(due.dueDate) : "Nothing due", <MdPayment />, "amber", "/student/rent-payment"],
    ["Complaints", String(openComps), openComps ? "open right now" : "all clear", <MdReport />, "rose", "/student/complaint"],
    ["Notices", String(d.notices.length), notes[0] ? (notes[0].title || "Latest notice") : "Nothing new", <MdCampaign />, "blue", "/student/notice-board"],
  ];

  return (
    <HzShell title="Dashboard">
      <KitCSS />
      <style>{CSS}</style>
      <StudentBanner name={name} hostelName={d.me && d.me.hostelName} roomNumber={roomNumber} loading={loading} />

      {pendingOffers > 0 && (
        <Link to="/student/room-offers" className="sh-of"><span style={{ display: "flex", gap: 10, alignItems: "center" }}><MdSend /> You have {pendingOffers} room offer{pendingOffers > 1 ? "s" : ""} waiting for your answer</span><span>Open</span></Link>
      )}

      <div className="sh-r1">
        <div className="sh-pass">
          <div className="sh-ph"><span>HOSTEL PASS</span><i className="sh-chip" /></div>
          <p className="sh-pn">{name || "Student"}</p>
          <p className="sh-ps">{(d.me && d.me.hostelName) || "HostelCloud"}</p>
          <div className="sh-pg">
            <div><small>Room</small><b>{roomNumber || "-"}</b></div>
            <div><small>Floor</small><b>{room ? (room.floor === 0 ? "Ground" : room.floor) : "-"}</b></div>
            <div><small>Type</small><b>{room ? TL[room.type] || room.type : "-"}</b></div>
            <div><small>Rent</small><b>{rentWord}</b></div>
          </div>
          <div className="sh-pf"><span>{(d.me && d.me.email) || ""}</span><Link to={roomNumber ? "/student/my-room" : "/student/rooms"}>{roomNumber ? "View my room" : "Find a room"}</Link></div>
        </div>

        <Card i={1} title="Today in the mess" sub={new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })} right={<Link to="/student/mess" className="hz-more" style={{ marginTop: 0 }}>Full menu</Link>}>
          {plan && plan.special && <span className="sh-sp">SPECIAL DAY{plan.special.title ? ": " + plan.special.title.toUpperCase() : ""}</span>}
          {hasMenu ? (
            <div className="sh-ml">
              {plan.meals.map((m, i) => (
                <div className={"sh-mr" + (items(m.text).length ? "" : " no")} key={m.key} style={{ "--i": i }}>
                  <div><b>{m.label}</b><small>{m.time}</small></div>
                  <span>{items(m.text).length ? items(m.text).join(", ") : "Not added"}</span>
                </div>
              ))}
            </div>
          ) : <p className="hz-empty">The menu for today has not been added yet.</p>}
        </Card>
      </div>

      <div className="sh-t4">
        {tiles.map((t, i) => (
          <Link key={t[0]} to={t[5]} className="sh-t" style={{ "--i": i }}>
            <IconTile icon={t[3]} tone={t[4]} size={50} />
            <div style={{ minWidth: 0 }}><small>{t[0]}</small><b>{t[1]}</b><span>{t[2]}</span></div>
          </Link>
        ))}
      </div>

      <div className="sh-g">
        <Card i={2} dark>
          <div className="sh-rent">
            {due ? (
              <>
                <small className="k">Next rent | {due.month || fmtD(due.dueDate)}</small>
                <b className="v"><Num v={tot(due)} f={(v) => "\u20B9" + Math.round(v).toLocaleString("en-IN")} /></b>
                <span className={"sh-chp" + (late ? " late" : "")}>{late ? "Overdue. Pay now to stop late fees" : daysLeft <= 0 ? "Due today" : "Due in " + daysLeft + (daysLeft > 1 ? " days" : " day")}</span>
                <div className="sh-bk"><span>Rent <i>{inr(due.amount)}</i></span>{Number(due.messFee) > 0 && <span>Mess <i>{inr(due.messFee)}</i></span>}{Number(due.lateFee) > 0 && <span>Late fee <i>{inr(due.lateFee)}</i></span>}</div>
                <Link to="/student/rent-payment" className="sh-pay">Pay now</Link>
              </>
            ) : (
              <div className="sh-ok">
                <small className="k">Rent</small>
                <b className="v">{roomNumber ? "You are all clear" : "Get a room first"}</b>
                <Link to={roomNumber ? "/student/rent-payment" : "/student/rooms"} className="sh-pay">{roomNumber ? "See payment history" : "Browse rooms"}</Link>
              </div>
            )}
            <div className="sh-yr" aria-label="Rent year tracker">{months.map((m, i) => <span key={i} className={"sh-m " + m.s}>{m.m}</span>)}</div>
          </div>
        </Card>

        <Card i={3} title="Stay setup" sub={pct === 100 ? "Everything is in place" : "A few steps left"} right={<Ring value={pct} size={74} color="#3B82F6" label={pct + "%"} />}>
          {steps.map((s) => (<div key={s[0]} className={"sh-ck" + (s[1] ? " on" : "")}><i>{s[1] ? "\u2713" : ""}</i>{s[0]}</div>))}
        </Card>
      </div>

      <div className="sh-g2">
        <Card i={4} title="Notices" sub="Latest from your hostel" right={<Link to="/student/notice-board" className="hz-more" style={{ marginTop: 0 }}>All notices</Link>}>
          {notes.length === 0 ? <p className="hz-empty">No notices right now.</p> : (
            <div className="sh-nl">
              {notes.map((n, i) => {
                const c = PRI[n.priority] || PRI.info;
                return (
                  <div key={n._id || i} className="sh-n" style={{ "--c": c[0], "--i": i }}>
                    <b>{n.title || "Notice"}</b>
                    <p>{n.message || n.content || n.description || n.body || ""}</p>
                    <small>{c[1]} | {ago(n.createdAt)}</small>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        <Card i={5} title="Latest complaint" sub={lastC ? (lastC.title || lastC.subject || lastC.category || "Complaint") : "Nothing raised"} right={<Link to="/student/complaint" className="hz-more" style={{ marginTop: 0 }}>Open</Link>}>
          {!lastC ? <p className="hz-empty">No complaints. Everything is fine.</p> : (
            <div className="sh-tr">
              {["Raised", "In progress", "Solved"].map((t, i) => (<div key={t} className={"sh-s" + (cs >= i + 1 ? " on" : "")}><i>{cs >= i + 1 ? "\u2713" : i + 1}</i>{t}</div>))}
            </div>
          )}
        </Card>
      </div>

      <HostelMomentsStrip />

      <ExploreGrid />
    </HzShell>
  );
}
