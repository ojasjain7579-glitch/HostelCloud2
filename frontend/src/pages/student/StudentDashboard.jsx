import { Component, useState, useEffect } from "react";
import { Link } from "react-router-dom";
import StudentBanner from "../../components/student/StudentBanner";
import StudentMessCard from "../../components/hc/StudentMessCard";
import { useAuth } from "../../context/AuthContext";
import { KitCSS, API } from "../../components/student/StudentKit";
import { HzShell, Card, Ring, Num, inr, fmtD } from "../../components/ui/Hz";

// A broken side card must never take the whole dashboard down
class Safe extends Component {
  constructor(p) { super(p); this.state = { bad: false }; }
  static getDerivedStateFromError() { return { bad: true }; }
  render() { return this.state.bad ? null : this.props.children; }
}

const MN = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];
const MF = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DAY = 86400000;
const tot = (p) => Number(p.amount || 0) + Number(p.messFee || 0) + Number(p.lateFee || 0);
const stage = (s) => (/resolv|closed|done/i.test(String(s)) ? 3 : /progress|process|assign|work/i.test(String(s)) ? 2 : 1);
const NOTE = { info: ["#E0F2FE", "#0369A1"], important: ["#FEF3C7", "#B45309"], urgent: ["#FFE4E6", "#BE123C"] };
const TILT = [-2.2, 1.6, -1.2, 2];
const QA = [
  ["Browse rooms", "/student/rooms", "\u{1F50E}", "#E0F2FE"], ["My room", "/student/my-room", "\u{1F6CF}\uFE0F", "#E0E7FF"], ["Pay rent", "/student/rent-payment", "\u{1F4B8}", "#FEF3C7"],
  ["Complaints", "/student/complaint", "\u{1F4EE}", "#FFE4E6"], ["Visitors", "/student/my-visitors", "\u{1F44B}", "#DCFCE7"], ["Moments", "/student/moments", "\u{1F389}", "#FCE7F3"],
  ["Mess", "/student/mess", "\u{1F37D}\uFE0F", "#FFEDD5"], ["Leave", "/student/leave", "\u{1F558}", "#E0E7FF"], ["Notice board", "/student/notice-board", "\u{1F4CC}", "#CCFBF1"], ["Profile", "/student/profile", "\u{1F64B}", "#F1F5F9"],
];

const CSS = `
@keyframes sd-pop{from{opacity:0;transform:translateY(22px) scale(.94)}to{opacity:1;transform:none}}
@keyframes sd-bob{0%,100%{transform:translateY(0) rotate(-6deg)}50%{transform:translateY(-8px) rotate(6deg)}}
@keyframes sd-draw{from{stroke-dashoffset:30}to{stroke-dashoffset:0}}
.sd-offer{display:flex;align-items:center;justify-content:space-between;gap:12px;background:linear-gradient(90deg,#FDE68A,#FCD34D);color:#422006;border-radius:20px;padding:14px 20px;font-weight:800;animation:sd-pop .5s both}
.sd-pulse{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}
@media (max-width:1100px){.sd-pulse{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:520px){.sd-pulse{grid-template-columns:minmax(0,1fr)}}
.sd-p{position:relative;overflow:hidden;display:flex;flex-direction:column;justify-content:space-between;min-height:158px;border-radius:26px;padding:18px;color:#0F2A4A;background:var(--g);animation:sd-pop .6s cubic-bezier(.2,1.4,.4,1) both;animation-delay:calc(var(--i,0)*80ms);transition:transform .2s,box-shadow .2s}
.sd-p:hover{transform:translateY(-6px) rotate(-1deg);box-shadow:0 24px 34px -22px rgba(15,42,74,.55)}
.sd-p em{position:absolute;right:14px;top:10px;font-size:42px;font-style:normal;animation:sd-bob 4.2s ease-in-out infinite;animation-delay:calc(var(--i,0)*-.8s)}
.sd-p small{font:800 11.5px 'Manrope',sans-serif;letter-spacing:.12em;text-transform:uppercase;opacity:.7}
.sd-p b{display:block;font:800 clamp(24px,2.4vw,32px) 'Sora',sans-serif;letter-spacing:-.035em;line-height:1.1;margin-top:6px}
.sd-p span{font-size:13px;font-weight:700;opacity:.75}
.sd-g{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:18px}
.sd-g2{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);gap:18px}
@media (max-width:1000px){.sd-g,.sd-g2{grid-template-columns:minmax(0,1fr)}}
.sd-g>*,.sd-g2>*{min-width:0}
.sd-rent small{font:800 11.5px 'Manrope',sans-serif;letter-spacing:.14em;text-transform:uppercase;color:var(--acl)}
.sd-rent b{display:block;font:800 clamp(34px,4vw,50px) 'Sora',sans-serif;letter-spacing:-.04em;line-height:1.05;margin-top:4px}
.sd-chip{display:inline-block;margin-top:8px;font:800 12.5px 'Manrope',sans-serif;padding:4px 12px;border-radius:99px;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.25)}
.sd-chip.late{background:#FB7185;border-color:#FB7185;color:#fff}
.sd-bk{display:flex;gap:18px;flex-wrap:wrap;margin-top:14px;font-size:13.5px;color:rgba(255,255,255,.8)}
.sd-bk i{font-style:normal;color:#fff;font-weight:800}
.sd-pay{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:48px;padding:0 26px;margin-top:16px;border-radius:99px;background:var(--acl);color:var(--dk);font:800 15px 'Manrope',sans-serif;transition:transform .15s}
.sd-pay:hover{transform:translateY(-3px)}
.sd-yr{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:6px;margin-top:16px}
.sd-m{aspect-ratio:1/1;border-radius:50%;display:flex;align-items:center;justify-content:center;font:800 11px 'Manrope',sans-serif;background:rgba(255,255,255,.1);color:rgba(255,255,255,.6);border:2px solid transparent}
.sd-m.paid{background:var(--acl);color:var(--dk)}
.sd-m.due{border-color:#FCD34D;color:#FCD34D}
.sd-m.late{background:#FB7185;color:#fff}
.sd-ok{text-align:center;padding:8px 0}
.sd-ok div{font-size:54px;animation:sd-bob 3.6s ease-in-out infinite}
.sd-ok b{font-size:26px!important}
.sd-ck{display:flex;gap:11px;align-items:center;padding:9px 0;border-top:1px solid var(--line);font-weight:700;font-size:14.5px}
.sd-ck:first-child{border-top:0}
.sd-ck i{width:26px;height:26px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-style:normal;font-size:13px;flex:none;background:var(--soft);color:var(--mute);border:2px solid var(--line)}
.sd-ck.on i{background:var(--ac);border-color:var(--ac);color:#fff}
.sd-ck.on{color:var(--ink)}
.sd-ck:not(.on){color:var(--mute)}
.sd-cb{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:18px;background:#F1F5F9;border:1.5px dashed #CBD5E1;border-radius:22px;padding:22px 18px 18px}
.sd-n{position:relative;border-radius:6px 6px 14px 6px;padding:20px 15px 14px;background:var(--b);color:var(--c);transform:rotate(var(--r,0deg));box-shadow:0 14px 20px -14px rgba(15,23,42,.55);transition:transform .25s;animation:sd-pop .6s both;animation-delay:calc(var(--i,0)*90ms)}
.sd-n:hover{transform:rotate(0) translateY(-5px)}
.sd-n::before{content:"";position:absolute;top:-9px;left:50%;width:62px;height:18px;background:rgba(255,255,255,.7);transform:translateX(-50%) rotate(-3deg);border:1px solid rgba(0,0,0,.05)}
.sd-n b{display:block;font:800 15.5px 'Sora',sans-serif;letter-spacing:-.02em;line-height:1.25}
.sd-n p{margin:6px 0 0;font-size:13px;line-height:1.5;color:#1e293b;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.sd-tr{display:grid;grid-template-columns:repeat(3,1fr);margin:16px 0 4px}
.sd-s{position:relative;text-align:center;font-size:12.5px;font-weight:800;color:var(--mute)}
.sd-s::before{content:"";position:absolute;top:13px;left:-50%;width:100%;height:3px;background:var(--line)}
.sd-s:first-child::before{display:none}
.sd-s.on::before{background:var(--ac)}
.sd-s i{position:relative;z-index:1;display:flex;width:28px;height:28px;margin:0 auto 6px;border-radius:50%;background:var(--soft);border:2px solid var(--line);align-items:center;justify-content:center;font-style:normal;font-size:13px}
.sd-s.on i{background:var(--ac);border-color:var(--ac);color:#fff}
.sd-s.on{color:var(--ink)}
.sd-q{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:14px}
.sd-qa{display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center;background:#fff;border:1px solid var(--line);border-radius:24px;padding:18px 10px;color:var(--ink);font-weight:800;font-size:14px;transition:transform .2s,box-shadow .2s;animation:sd-pop .5s both;animation-delay:calc(var(--i,0)*45ms)}
.sd-qa:hover{transform:translateY(-6px);box-shadow:0 22px 30px -22px rgba(15,42,74,.6)}
.sd-qa em{font-style:normal;width:58px;height:58px;border-radius:20px;display:flex;align-items:center;justify-content:center;font-size:30px;transition:transform .3s}
.sd-qa:hover em{transform:rotate(-10deg) scale(1.12)}
@media (prefers-reduced-motion:reduce){.sd-p,.sd-p em,.sd-n,.sd-qa,.sd-ok div,.sd-offer{animation:none}}
`;

export default function StudentDashboard() {
  const { user, token } = useAuth();
  const [d, setD] = useState({ me: null, pays: [], comps: [], notices: [], invites: [], rooms: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const headers = { Authorization: "Bearer " + token };
    const get = async (u) => {
      try { const r = await fetch(API + u, { headers, cache: "no-store" }); const j = await r.json().catch(() => null); return r.ok ? j : null; } catch (e) { return null; }
    };
    (async () => {
      const [me, pays, comps, notices, invites, rooms] = await Promise.all([
        get("/api/auth/me"), get("/api/payments/my"), get("/api/complaints/my"), get("/api/notices"), get("/api/room-invites/my"), get("/api/rooms"),
      ]);
      const arr = (x) => (Array.isArray(x) ? x : []);
      setD({ me, pays: arr(pays), comps: arr(comps), notices: arr(notices), invites: arr(invites), rooms: arr(rooms) });
      setLoading(false);
    })();
  }, [token]);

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
    const s = !ps.length ? "" : ps.some((p) => p.status === "overdue") ? "late" : ps.some((p) => p.status !== "paid") ? "due" : "paid";
    return { m, s, full: MF[i] };
  });
  const steps = [["Account created", true], ["Room allotted", !!roomNumber], ["First rent paid", paidCount > 0], ["All dues clear", !!roomNumber && unpaid.length === 0 && d.pays.length > 0]];
  const pct = Math.round((steps.filter((s) => s[1]).length * 100) / steps.length);
  const notes = d.notices.slice(0, 4);
  const lastC = d.comps.slice().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0];
  const cs = lastC ? stage(lastC.status) : 0;

  const pulse = [
    ["#BAE6FD,#E0F2FE", "\u{1F6CF}\uFE0F", "My room", roomNumber || "Not allotted", room ? (room.type || "") + " | floor " + room.floor + " | " + inr(room.rent) : "Find your room", roomNumber ? "/student/my-room" : "/student/rooms"],
    ["#FDE68A,#FEF3C7", "\u{1F4B8}", "Rent", rentWord, due ? "Next due " + fmtD(due.dueDate) : "Nothing due", "/student/rent-payment"],
    ["#FBCFE8,#FCE7F3", "\u{1F4EE}", "Complaints", String(openComps), openComps ? "open right now" : "all clear", "/student/complaint"],
    ["#C7D2FE,#E0E7FF", "\u{1F4CC}", "Notices", String(d.notices.length), notes[0] ? (notes[0].title || "Latest notice") : "Nothing new", "/student/notice-board"],
  ];

  return (
    <HzShell title="Dashboard">
      <KitCSS />
      <style>{CSS}</style>
      <StudentBanner name={name} hostelName={d.me && d.me.hostelName} roomNumber={roomNumber} loading={loading} />

      {pendingOffers > 0 && (
        <Link to="/student/room-offers" className="sd-offer"><span>{"\u{1F48C}"} You have {pendingOffers} room offer{pendingOffers > 1 ? "s" : ""} waiting for your answer</span><span>Open {"\u2192"}</span></Link>
      )}

      <div className="sd-pulse">
        {pulse.map((p, i) => (
          <Link key={p[2]} to={p[5]} className="sd-p" style={{ "--g": "linear-gradient(135deg," + p[0] + ")", "--i": i }}>
            <em>{p[1]}</em>
            <small>{p[2]}</small>
            <div><b>{p[3]}</b><span>{p[4]}</span></div>
          </Link>
        ))}
      </div>

      <div className="sd-g">
        <Card i={1} dark>
          <div className="sd-rent">
            {due ? (
              <>
                <small>Next rent | {due.month || fmtD(due.dueDate)}</small>
                <b><Num v={tot(due)} f={(v) => "\u20B9" + Math.round(v).toLocaleString("en-IN")} /></b>
                <span className={"sd-chip" + (late ? " late" : "")}>{late ? "Overdue, pay now to stop late fees" : daysLeft <= 0 ? "Due today" : "Due in " + daysLeft + (daysLeft > 1 ? " days" : " day")}</span>
                <div className="sd-bk"><span>Rent <i>{inr(due.amount)}</i></span>{Number(due.messFee) > 0 && <span>Mess <i>{inr(due.messFee)}</i></span>}{Number(due.lateFee) > 0 && <span>Late fee <i>{inr(due.lateFee)}</i></span>}</div>
                <Link to="/student/rent-payment" className="sd-pay">Pay now {"\u2192"}</Link>
              </>
            ) : (
              <div className="sd-ok">
                <div>{"\u{1F389}"}</div>
                <small>Rent</small>
                <b>{roomNumber ? "You are all clear" : "Get a room first"}</b>
                <Link to={roomNumber ? "/student/rent-payment" : "/student/rooms"} className="sd-pay">{roomNumber ? "See payment history" : "Browse rooms"} {"\u2192"}</Link>
              </div>
            )}
            <div className="sd-yr" aria-label="Rent year tracker">
              {months.map((m, i) => <span key={i} className={"sd-m " + m.s} title={m.full + (m.s ? ": " + m.s : "")}>{m.m}</span>)}
            </div>
          </div>
        </Card>

        <Card i={2} title="Stay setup" sub={pct === 100 ? "Everything is in place" : "A few steps left"} right={<Ring value={pct} size={74} color="#3B9BFF" label={pct + "%"} />}>
          {steps.map((s) => (<div key={s[0]} className={"sd-ck" + (s[1] ? " on" : "")}><i>{s[1] ? "\u2713" : ""}</i>{s[0]}</div>))}
        </Card>
      </div>

      <div className="sd-g2">
        <Card i={3} title="Pinned on the board" sub="Latest notices from your hostel" right={<Link to="/student/notice-board" className="hz-more" style={{ marginTop: 0 }}>All notices {"\u2192"}</Link>}>
          {notes.length === 0 ? <p className="hz-empty">No notices right now.</p> : (
            <div className="sd-cb">
              {notes.map((n, i) => {
                const c = NOTE[n.priority] || NOTE.info;
                return (
                  <div key={n._id || i} className="sd-n" style={{ "--b": c[0], "--c": c[1], "--r": TILT[i % TILT.length] + "deg", "--i": i }}>
                    <b>{n.title || "Notice"}</b>
                    <p>{n.message || n.content || n.description || n.body || ""}</p>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        <Card i={4} title="Latest complaint" sub={lastC ? (lastC.title || lastC.subject || lastC.category || "Complaint") : "Nothing raised"} right={<Link to="/student/complaint" className="hz-more" style={{ marginTop: 0 }}>Open {"\u2192"}</Link>}>
          {!lastC ? <p className="hz-empty">No complaints. Everything is fine.</p> : (
            <div className="sd-tr">
              {["Raised", "In progress", "Resolved"].map((t, i) => (<div key={t} className={"sd-s" + (cs >= i + 1 ? " on" : "")}><i>{cs >= i + 1 ? "\u2713" : i + 1}</i>{t}</div>))}
            </div>
          )}
        </Card>
      </div>

      <Safe><StudentMessCard /></Safe>

      <div className="sd-q">
        {QA.map((q, i) => (<Link key={q[0]} to={q[1]} className="sd-qa" style={{ "--i": i }}><em style={{ background: q[3] }}>{q[2]}</em>{q[0]}</Link>))}
      </div>
    </HzShell>
  );
}
