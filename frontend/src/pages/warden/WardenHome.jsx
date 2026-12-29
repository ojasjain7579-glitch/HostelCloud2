import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useApi, API } from "../../components/ui/Premium";
import { HzShell, Card, Badge, Num, inr, short, nice, scol, ago } from "../../components/ui/Hz";
import BedMapPro from "../../components/ui/BedMapPro";
import { MdArrowForward, MdMeetingRoom, MdAssignment, MdMoveToInbox, MdReceiptLong, MdPeople, MdGroups, MdExitToApp, MdRestaurant, MdPhotoLibrary, MdCampaign, MdReport, MdHotel } from "react-icons/md";

const TYPE = { boys: "Boys hostel", girls: "Girls hostel", coed: "Co-ed hostel" };
const RT = { single: "Single", double: "Double", triple: "Triple", four: "4 sharing" };
const greet = () => { const h = new Date().getHours(); return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening"; };
const SC = [
  ["Manage Rooms", "/warden/manage-rooms", <MdMeetingRoom />, "#E0F2FE"], ["Room Allotment", "/warden/room-allotment", <MdAssignment />, "#E0E7FF"],
  ["Booking Requests", "/warden/booking-requests", <MdMoveToInbox />, "#CCFBF1"], ["Rent Tracker", "/warden/rent-tracker", <MdReceiptLong />, "#DCFCE7"],
  ["Students", "/warden/students", <MdPeople />, "#FEF3C7"], ["Visitors", "/warden/visitors", <MdGroups />, "#E0F2FE"],
  ["Leave and Gate", "/warden/leave", <MdExitToApp />, "#FCE7F3"], ["Mess", "/warden/mess", <MdRestaurant />, "#FEF3C7"],
  ["Moments", "/warden/moments", <MdPhotoLibrary />, "#E0E7FF"], ["Notice Board", "/warden/notice-board", <MdCampaign />, "#CCFBF1"],
  ["Complaints", "/warden/complaints", <MdReport />, "#FFE4E6"],
];
const AV = ["#0891B2", "#6366F1", "#0E7490", "#14B8A6", "#64748B", "#8B5CF6"];

const CSS = `
.wh{position:relative;overflow:hidden;display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,.7fr);gap:28px;border-radius:20px;padding:28px;color:#fff;background:radial-gradient(620px 300px at 0% 0%,rgba(var(--glow),.3),transparent 65%),linear-gradient(135deg,var(--h1),var(--h2));box-shadow:0 34px 60px -38px rgba(10,16,32,.9);animation:hz-up .5s both}
.wh::before{content:"";position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.045) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.045) 1px,transparent 1px);background-size:34px 34px;-webkit-mask-image:linear-gradient(90deg,transparent,#000 75%);mask-image:linear-gradient(90deg,transparent,#000 75%);pointer-events:none}
.wh>*{position:relative}
@media (max-width:1000px){.wh{grid-template-columns:minmax(0,1fr)}.wh-r{display:none}}
.wh-crumb{display:inline-flex;align-items:center;gap:9px;font:700 13px 'Manrope',sans-serif;color:var(--acl);background:rgba(var(--glow),.14);border:1px solid rgba(var(--glow),.35);padding:5px 14px;border-radius:99px}
.wh-crumb b{opacity:.5}
.wh-dot{width:8px;height:8px;border-radius:50%;background:var(--ac);animation:hz-pulse 1.8s infinite}
.wh h1{font:800 clamp(28px,3.6vw,46px) 'Sora',sans-serif;letter-spacing:-.04em;line-height:1.08;margin-top:14px}
.wh-p{margin-top:8px;color:rgba(255,255,255,.75);font-size:15.5px;max-width:520px}
.wh-ac{display:flex;gap:10px;flex-wrap:wrap;margin-top:20px}
.wh .hz-btn{background:rgba(255,255,255,.08);color:#fff;border-color:rgba(255,255,255,.18)}
.wh .hz-btn.main{background:var(--ac);color:#04212A;border-color:var(--ac)}
.wh-tl{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;margin-top:24px}
.wh-t{position:relative;display:flex;gap:12px;align-items:center;padding:13px 15px;border-radius:16px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);backdrop-filter:blur(8px);color:#fff;transition:transform .18s,background .2s;animation:hz-up .55s both;animation-delay:calc(var(--i,0)*70ms + 150ms)}
.wh-t:hover{transform:translateY(-4px);background:rgba(255,255,255,.12)}
.wh-t.hot{border-color:rgba(var(--glow),.65)}
.wh-t.hot::after{content:"";position:absolute;right:12px;top:12px;width:8px;height:8px;border-radius:50%;background:#FB7185;animation:hz-pulse 1.6s infinite}
.wh-ti{width:42px;height:42px;border-radius:13px;background:rgba(var(--glow),.2);display:flex;align-items:center;justify-content:center;font-size:21px;flex:none}
.wh-t b{display:block;font:800 26px 'Sora',sans-serif;letter-spacing:-.03em;line-height:1.05}
.wh-t span{font-size:12.5px;color:rgba(255,255,255,.7);font-weight:600}
.wh-r{display:flex}
.wh-pc{position:relative;flex:1;min-height:300px;border-radius:18px;overflow:hidden;background:linear-gradient(135deg,var(--ac),var(--dk2));box-shadow:0 26px 40px -24px rgba(0,0,0,.8)}
.wh-pc img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.wh-pc>b{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font:800 110px 'Sora',sans-serif;color:#fff;opacity:.85}
.wh-pc::after{content:"";position:absolute;inset:0;background:linear-gradient(0deg,rgba(7,12,24,.78),transparent 55%)}
.wh-pill{position:absolute;left:14px;top:14px;z-index:2;display:inline-flex;gap:7px;align-items:center;background:rgba(255,255,255,.95);color:#0F172A;font:800 12.5px 'Manrope',sans-serif;padding:5px 12px;border-radius:99px}
.wh-pill i{width:7px;height:7px;border-radius:50%;background:#22C55E;animation:hz-pulse 1.8s infinite}
.wh-in{position:absolute;left:14px;right:14px;bottom:14px;z-index:2;background:rgba(10,16,32,.62);backdrop-filter:blur(10px);border:1px solid rgba(255,255,255,.16);border-radius:14px;padding:12px 14px}
.wh-in b{display:block;font:800 16px 'Sora',sans-serif;letter-spacing:-.02em}
.wh-in small{color:rgba(255,255,255,.7);font-size:12.5px}
.wh-bar{height:7px;border-radius:99px;background:rgba(255,255,255,.18);margin-top:10px;overflow:hidden}
.wh-bar i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,var(--ac),var(--acl))}
.wh-row{display:flex;justify-content:space-between;margin-top:6px;font-size:12.5px;font-weight:700}
.wh-wm{position:absolute;right:-28px;bottom:-40px;width:240px;color:#fff;opacity:.05;pointer-events:none}
.wd-li{display:flex;gap:12px;align-items:center;padding:11px 0;border-top:1px solid #E2E8F0;color:inherit}
.wd-li:first-child{border-top:0}
.wd-av{width:40px;height:40px;border-radius:12px;display:flex;align-items:center;justify-content:center;font:800 17px 'Sora',sans-serif;flex:none;color:#fff}
.wd-li b{display:block;font-size:14.5px}
.wd-li small{color:#64748B;font-size:12.5px}
.wd-sc{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:12px}
.wd-s{display:flex;gap:11px;align-items:center;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:12px;padding:11px 13px;color:#0F172A;font-weight:700;font-size:14px;transition:transform .15s,border-color .2s,background .2s}
.wd-s:hover{transform:translateY(-3px);border-color:var(--ac);background:#fff}
.wd-s em{font-style:normal;width:36px;height:36px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:19px;flex:none}
.wd-mn{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.wd-m{background:#F8FAFC;border:1px solid #E2E8F0;border-radius:12px;padding:12px 14px}
.wd-m b{display:block;font:800 22px 'Sora',sans-serif;letter-spacing:-.03em}
.wd-m span{font-size:12.5px;font-weight:700;color:#64748B}
.wd-ns{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:12px}
.wd-n{display:flex;gap:11px;align-items:center;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:12px;padding:10px 13px}
@media (prefers-reduced-motion:reduce){.wh,.wh-t,.wh-dot,.wh-pill i{animation:none}}
`;

export default function WardenHome() {
  const { token, user } = useAuth();
  const api = useApi(token);
  const [d, setD] = useState(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    api("/api/warden-data/dashboard").then((r) => (r.ok ? setD(r.data) : setErr(r.data.message || "Could not load your dashboard")));
  }, [api]);

  if (!d) {
    return (
      <HzShell title="Dashboard">
        {err ? <div className="hz-err">{err}</div> : (<><div className="hz-sk" style={{ height: 300 }} /><div className="hz-sk" style={{ height: 240 }} /></>)}
      </HzShell>
    );
  }

  const h = d.hostel, ct = d.counts, rm = d.rooms, rent = d.rent, rq = d.requests, cm = d.complaints;
  const cover = h.images && h.images[0] ? API + "/" + h.images[0] : "";
  const first = ((user && user.name) || "").split(" ")[0] || "there";
  const todo = rq.pending + cm.open;
  const tiles = [
    [<MdMoveToInbox />, rq.pending, "Booking requests", "/warden/booking-requests", rq.pending > 0, null],
    [<MdReport />, cm.open, "Open complaints", "/warden/complaints", cm.open > 0, null],
    [<MdReceiptLong />, rent.overdue, "Rent overdue", "/warden/rent-tracker", rent.overdue > 0, short],
    [<MdHotel />, rm.free, "Free beds", "/warden/room-allotment", false, null],
  ];

  return (
    <HzShell title="Dashboard">
      <style>{CSS}</style>
      <section className="wh">
        <svg className="wh-wm" viewBox="0 0 44 44" aria-hidden="true"><path d="M11 21.5 22 12l11 9.5V32a1 1 0 0 1-1 1H12a1 1 0 0 1-1-1V21.5Z" fill="currentColor" /></svg>
        <div>
          <span className="wh-crumb"><i className="wh-dot" />Warden desk <b>/</b> {h.name}</span>
          <h1>{greet()}, {first}</h1>
          <p className="wh-p">{todo > 0 ? rq.pending + " booking request" + (rq.pending === 1 ? "" : "s") + " and " + cm.open + " open complaint" + (cm.open === 1 ? "" : "s") + " need you today." : "Nothing is waiting for you. Enjoy the calm."}</p>
          <div className="wh-ac">
            <Link to="/warden/room-allotment" className="hz-btn main">Room allotment</Link>
            <Link to="/warden/booking-requests" className="hz-btn">Booking requests</Link>
            <Link to="/warden/notice-board" className="hz-btn">Notice board</Link>
          </div>
          <div className="wh-tl">
            {tiles.map((t, i) => (
              <Link key={t[2]} to={t[3]} className={"wh-t" + (t[4] ? " hot" : "")} style={{ "--i": i }}>
                <span className="wh-ti">{t[0]}</span>
                <div><b><Num v={t[1]} f={t[5] || undefined} /></b><span>{t[2]}</span></div>
              </Link>
            ))}
          </div>
        </div>
        <div className="wh-r">
          <div className="wh-pc">
            {cover ? <img src={cover} alt="" /> : <b>{(h.name || "H").charAt(0).toUpperCase()}</b>}
            <span className="wh-pill"><i />On duty</span>
            <div className="wh-in">
              <b>{h.name}</b>
              <small>{TYPE[h.type] || h.type}{(h.locality || h.city) ? " | " + [h.locality, h.city].filter(Boolean).join(", ") : ""}</small>
              <div className="wh-bar"><i style={{ width: rm.occupancy + "%" }} /></div>
              <div className="wh-row"><span>{rm.occupancy}% occupied</span><span>{rm.free} free beds</span></div>
            </div>
          </div>
        </div>
      </section>

      <div className="hz-r3">
        <Card i={1} title="Booking requests" sub={rq.pending + " pending"} right={<Link to="/warden/booking-requests" className="hz-more" style={{ marginTop: 0 }}>Review <MdArrowForward /></Link>}>
          {rq.recent.length === 0 ? <p className="hz-empty">No pending requests. All caught up.</p> : rq.recent.slice(0, 4).map((x, i) => (
            <Link key={x._id} to="/warden/booking-requests" className="wd-li">
              <span className="wd-av" style={{ background: AV[i % AV.length] }}>{((x.student && x.student.name) || "S").charAt(0).toUpperCase()}</span>
              <span style={{ minWidth: 0, flex: 1 }}><b>{(x.student && x.student.name) || "Student"}</b><small>{x.room ? "Room " + x.room.roomNumber + " | " + (RT[x.room.type] || x.room.type) + " | " + inr(x.room.rent) : "Room not set"}</small></span>
              <small>{ago(x.createdAt)}</small>
            </Link>
          ))}
        </Card>
        <Card i={2} title="Latest complaints" sub={cm.total + " total, " + cm.resolved + " solved"} right={<Link to="/warden/complaints" className="hz-more" style={{ marginTop: 0 }}>Open <MdArrowForward /></Link>}>
          {cm.recent.length === 0 ? <p className="hz-empty">No complaints. All good.</p> : cm.recent.slice(0, 4).map((c) => (
            <Link key={c._id} to="/warden/complaints" className="wd-li">
              <span style={{ minWidth: 0, flex: 1 }}><b>{c.title || c.subject || nice(c.category || c.type || "Complaint")}</b><small>{c.studentName ? c.studentName + " | " : ""}{ago(c.createdAt)}</small></span>
              <Badge color={scol(c.status || "")}>{nice(c.status || "open")}</Badge>
            </Link>
          ))}
        </Card>
        <Card i={3} title="Rent today" sub="Money in numbers" right={<Link to="/warden/rent-tracker" className="hz-more" style={{ marginTop: 0 }}>Open <MdArrowForward /></Link>}>
          <div className="wd-mn">
            <div className="wd-m"><b style={{ color: "#0B7A55" }}><Num v={rent.collected} f={short} /></b><span>Collected</span></div>
            <div className="wd-m"><b style={{ color: "#B45309" }}><Num v={rent.pending} f={short} /></b><span>Pending</span></div>
            <div className="wd-m"><b style={{ color: "#C2410C" }}><Num v={rent.overdue} f={short} /></b><span>Overdue</span></div>
          </div>
          <p className="hz-sub" style={{ marginTop: 12 }}>{rent.pendingBills + rent.overdueBills} bills waiting | {rent.rate}% of billed money is paid</p>
        </Card>
      </div>

      <Card i={4} title="Bed map" sub="Every room and bed of your hostel. Hover a room for details." right={<b style={{ color: "var(--acText)" }}>{rm.occupied}/{rm.beds} beds</b>}>
        <BedMapPro path="/api/warden-data/bedmap" />
      </Card>

      <div className="hz-r83">
        <Card i={5} title="Your desk" sub="Jump to any part of the hostel">
          <div className="wd-sc">
            {SC.map((s) => (<Link key={s[0]} to={s[1]} className="wd-s"><em style={{ background: s[3] }}>{s[2]}</em>{s[0]}</Link>))}
          </div>
        </Card>
        <Card i={6} title="New students" sub="Recently joined" right={<Link to="/warden/students" className="hz-more" style={{ marginTop: 0 }}>All <MdArrowForward /></Link>}>
          {d.recent.students.length === 0 ? <p className="hz-empty">No students yet</p> : (
            <div style={{ display: "grid", gap: 10 }}>
              {d.recent.students.slice(0, 5).map((s, i) => (
                <div className="wd-n" key={s._id}>
                  <span className="wd-av" style={{ background: AV[i % AV.length] }}>{(s.name || "?").charAt(0).toUpperCase()}</span>
                  <span style={{ minWidth: 0, flex: 1 }}><b style={{ fontSize: 14.5, display: "block" }}>{s.name}</b><small style={{ color: "#64748B", fontSize: 12.5 }}>{s.roomNumber ? "Room " + s.roomNumber : s.college || "Waiting for a room"}</small></span>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </HzShell>
  );
}
