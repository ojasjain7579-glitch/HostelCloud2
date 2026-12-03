import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useApi } from "../../components/ui/Premium";
import { HzShell, Card, Ring, Spark, Num, short, inr, ago } from "../../components/ui/Hz";
import MultiLine from "../../components/ui/MultiLine";
import { MdArrowForward } from "react-icons/md";

const IN = "#7C6CFF", GD = "#F5B400", PK = "#F0529C";
const greet = () => { const h = new Date().getHours(); return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening"; };
const LINKS = [
  ["Platform Overview", "/admin/overview", "\u{1F4CA}"], ["Payments", "/admin/payments", "\u{1F4B8}"], ["Hostels", "/admin/hostels", "\u{1F3E2}"], ["Rooms and beds", "/admin/rooms", "\u{1F6CF}\uFE0F"],
  ["Complaints", "/admin/complaints", "\u{1F4EE}"], ["Reports", "/admin/reports", "\u{1F4C8}"], ["Wardens", "/admin/wardens", "\u{1F465}"], ["Announcements", "/admin/announcements", "\u{1F4E3}"],
];

const CSS = `
.sa2-rb{position:relative;overflow:hidden;display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:24px;align-items:center;border-radius:18px;padding:26px 28px;color:#fff;background:radial-gradient(520px 240px at 0% 0%,rgba(124,108,255,.35),transparent 65%),linear-gradient(120deg,#0F0D2E,#2A2566 62%,#312E81);animation:hz-up .5s both}
.sa2-rb::after{content:"";position:absolute;left:0;right:0;bottom:0;height:4px;background:linear-gradient(90deg,#7C6CFF,#F5B400,#F0529C)}
@media (max-width:1000px){.sa2-rb{grid-template-columns:minmax(0,1fr)}}
.sa2-day{font:700 13px 'Manrope',sans-serif;color:#CFC8FF;letter-spacing:.06em;text-transform:uppercase}
.sa2-rb h1{font:800 clamp(28px,3.6vw,44px) 'Sora',sans-serif;letter-spacing:-.04em;line-height:1.08;margin-top:6px}
.sa2-rb p{color:rgba(255,255,255,.72);margin-top:8px;max-width:440px}
.sa2-ac{display:flex;gap:10px;flex-wrap:wrap;margin-top:20px}
.sa2-rb .hz-btn{background:rgba(255,255,255,.1);color:#fff;border-color:rgba(255,255,255,.2)}
.sa2-rb .hz-btn.main{background:#F5B400;color:#1b1500;border-color:#F5B400}
.sa2-pl{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.sa2-p{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.16);border-radius:14px;padding:14px 16px;backdrop-filter:blur(6px);transition:transform .2s,background .2s}
.sa2-p:hover{transform:translateY(-3px);background:rgba(255,255,255,.14)}
.sa2-p em{font-style:normal;font-size:24px}
.sa2-p b{display:block;font:800 28px 'Sora',sans-serif;letter-spacing:-.03em;margin-top:4px}
.sa2-p span{font-size:13px;color:rgba(255,255,255,.7);font-weight:600}
.sa2-g1{display:grid;grid-template-columns:minmax(0,1.7fr) minmax(0,1fr);gap:18px}
.sa2-g2{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.5fr);gap:18px}
@media (max-width:1100px){.sa2-g1,.sa2-g2{grid-template-columns:minmax(0,1fr)}}
.sa2-g1>*,.sa2-g2>*{min-width:0}
.sa2-tl{position:relative;padding-left:22px}
.sa2-tl::before{content:"";position:absolute;left:6px;top:6px;bottom:6px;width:2px;background:linear-gradient(180deg,#7C6CFF,transparent)}
.sa2-ti{position:relative;display:block;padding:9px 0;color:inherit}
.sa2-ti::before{content:"";position:absolute;left:-21px;top:16px;width:12px;height:12px;border-radius:50%;background:#fff;border:3px solid #7C6CFF}
.sa2-ti b{display:block;font-size:14.5px}
.sa2-ti small{color:#5B6E65;font-size:12.5px}
.sa2-gs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}
@media (max-width:1000px){.sa2-gs{grid-template-columns:repeat(2,minmax(0,1fr))}}
.sa2-ga{display:flex;gap:14px;align-items:center}
.sa2-ga b{display:block;font:800 15px 'Sora',sans-serif}
.sa2-ga small{color:#5B6E65;font-size:12.5px}
.sa2-lh,.sa2-lr{display:grid;grid-template-columns:30px minmax(0,1.6fr) 64px 70px 80px minmax(80px,1fr);gap:10px;align-items:center}
.sa2-lh{font-size:11.5px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#5B6E65;padding:0 6px 8px;border-bottom:1px solid #E3E9DF}
.sa2-lr{padding:11px 6px;border-bottom:1px solid #EEF1EA;animation:hz-up .5s both;animation-delay:calc(var(--i,0) * 45ms);font-size:14px;transition:background .15s}
.sa2-lr:hover{background:#F6F5FC}
.sa2-rk{width:26px;height:26px;border-radius:9px;background:#ECE9FF;color:#4B3FD1;font:800 13px 'Sora',sans-serif;display:flex;align-items:center;justify-content:center}
.sa2-lr:nth-child(2) .sa2-rk{background:#F5B400;color:#1b1500}
.sa2-lr b{font-weight:800;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sa2-lr small{display:block;color:#5B6E65;font-size:12px;font-weight:500}
@media (max-width:760px){.sa2-lh,.sa2-lr{grid-template-columns:26px minmax(0,1fr) 60px 70px}.sa2-lh>*:nth-child(n+5),.sa2-lr>*:nth-child(n+5){display:none}}
.sa2-q{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:12px}
.sa2-q a{display:flex;gap:11px;align-items:center;background:#fff;border:1px solid #E3E9DF;border-radius:14px;padding:11px 13px;color:#14201C;font-weight:700;font-size:14px;transition:transform .15s,box-shadow .2s,border-color .2s}
.sa2-q a:hover{transform:translateY(-3px);border-color:#7C6CFF;box-shadow:0 16px 26px -20px rgba(75,63,209,.7)}
.sa2-q em{font-style:normal;width:36px;height:36px;border-radius:11px;background:#ECE9FF;display:flex;align-items:center;justify-content:center;font-size:19px}
`;

export default function AdminHome() {
  const { token, user } = useAuth();
  const api = useApi(token);
  const [ov, setOv] = useState(null);
  const [pay, setPay] = useState(null);
  const [cmp, setCmp] = useState(null);
  const [tr, setTr] = useState(null);
  const [apps, setApps] = useState([]);
  const [err, setErr] = useState("");

  useEffect(() => {
    api("/api/platform/overview").then((r) => (r.ok ? setOv(r.data) : setErr(r.data.message || "Could not load the dashboard")));
    api("/api/platform/payments").then((r) => r.ok && setPay(r.data));
    api("/api/platform/complaints").then((r) => r.ok && setCmp(r.data));
    api("/api/platform/trends").then((r) => r.ok && setTr(r.data));
    api("/api/hostel-requests?status=pending&limit=5").then((r) => r.ok && setApps(r.data.items || []));
  }, [api]);

  if (!ov) {
    return (
      <HzShell title="Dashboard">
        {err ? <div className="hz-err">{err}</div> : (<><div className="hz-sk" style={{ height: 200 }} /><div className="hz-sk" style={{ height: 320 }} /></>)}
      </HzShell>
    );
  }

  const t = ov.totals;
  const first = ((user && user.name) || "").split(" ")[0] || "there";
  const ct = cmp ? cmp.totals : null;
  const rate = pay ? pay.totals.rate : 0;
  const top = (tr ? tr.series : []).slice().sort((a, b) => b.rent.reduce((x, y) => x + y, 0) - a.rent.reduce((x, y) => x + y, 0)).slice(0, 6);
  const topC = (tr ? tr.series : []).slice().sort((a, b) => b.complaints.reduce((x, y) => x + y, 0) - a.complaints.reduce((x, y) => x + y, 0)).slice(0, 6);
  const spark = {};
  (tr ? tr.series : []).forEach((s) => { spark[s.id] = s.rent.map((v) => ({ total: v })); });
  const league = ov.hostels.slice().sort((a, b) => b.collected - a.collected).slice(0, 8);

  return (
    <HzShell title="Dashboard">
      <style>{CSS}</style>
      <section className="sy">
        <style>{`
.sy{position:relative;overflow:hidden;isolation:isolate;display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,.95fr);gap:26px;align-items:center;border-radius:22px;padding:30px;color:#fff;background:linear-gradient(120deg,#05070F 0%,#0B1230 50%,#1A1F52 100%);box-shadow:0 36px 64px -38px rgba(5,7,15,.95);animation:hz-up .5s backwards}
.sy::before{content:"";position:absolute;inset:0;z-index:-1;background:radial-gradient(520px 260px at 8% 0%,rgba(124,108,255,.38),transparent 65%),radial-gradient(420px 240px at 100% 100%,rgba(245,196,81,.2),transparent 65%)}
.sy::after{content:"";position:absolute;left:0;right:0;top:0;height:2px;background:linear-gradient(90deg,transparent,#F5C451,transparent)}
@media (max-width:1000px){.sy{grid-template-columns:minmax(0,1fr)}}
.sy-net{position:absolute;right:0;top:0;width:62%;height:100%;z-index:-1;opacity:.9}
@media (max-width:1000px){.sy-net{width:100%;opacity:.4}}
.sy-e{fill:none;stroke:rgba(207,200,255,.28);stroke-width:1.2;stroke-dasharray:4 7;animation:sy-d 24s linear infinite}
@keyframes sy-d{to{stroke-dashoffset:-220}}
.sy-n{fill:#CFC8FF;transform-box:fill-box;transform-origin:center;animation:sy-p 3.4s ease-in-out infinite}
.sy-n.g{fill:#F5C451}
@keyframes sy-p{0%,100%{transform:scale(.7);opacity:.55}50%{transform:scale(1.35);opacity:1}}
.sy-day{display:inline-flex;gap:8px;align-items:center;font:700 12.5px 'Manrope',sans-serif;color:#F5C451;letter-spacing:.1em;text-transform:uppercase;border:1px solid rgba(245,196,81,.45);background:rgba(245,196,81,.08);padding:5px 14px;border-radius:99px}
.sy h1{font:800 clamp(28px,3.8vw,46px) 'Sora',sans-serif;letter-spacing:-.04em;line-height:1.08;margin-top:14px}
.sy-p{display:flex;gap:10px;align-items:flex-start;margin-top:10px;color:rgba(255,255,255,.78);max-width:480px;font-size:15px}
.sy-ok{width:9px;height:9px;border-radius:50%;background:#34D399;margin-top:7px;flex:none;animation:hz-pulse 1.8s infinite}
.sy-ac{display:flex;gap:10px;flex-wrap:wrap;margin-top:22px}
.sy .hz-btn{background:rgba(255,255,255,.08);color:#fff;border-color:rgba(255,255,255,.2)}
.sy .hz-btn.main{background:linear-gradient(135deg,#FDE9A9,#F5C451 50%,#C99A2E);color:#2a1d00;border-color:#F5C451}
.sy-r{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.14);border-radius:20px;padding:20px 22px;backdrop-filter:blur(10px)}
.sy-r small{font:800 11.5px 'Manrope',sans-serif;letter-spacing:.16em;color:#F5C451}
.sy-big{display:block;font:800 clamp(38px,4.6vw,58px) 'Sora',sans-serif;letter-spacing:-.045em;line-height:1.05;margin:4px 0 4px;background:linear-gradient(100deg,#FDE9A9,#F5C451 45%,#C99A2E);-webkit-background-clip:text;background-clip:text;color:transparent}
.sy-st{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));margin-top:16px;border-top:1px solid rgba(255,255,255,.14)}
.sy-st>*{padding:14px 12px 0;border-left:1px solid rgba(255,255,255,.12);color:#fff;display:block}
.sy-st>*:first-child{border-left:0;padding-left:0}
.sy-st b{display:block;font:800 24px 'Sora',sans-serif;letter-spacing:-.03em}
.sy-st span{font-size:12.5px;color:rgba(255,255,255,.7);font-weight:600}
.sy-st .gold b{color:#F5C451}
@media (prefers-reduced-motion:reduce){.sy,.sy-e,.sy-n,.sy-ok{animation:none}}
        `}</style>
        <svg className="sy-net" viewBox="0 0 640 300" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
          <path className="sy-e" d="M60 70 L150 36 L238 86 L330 44 L420 96 L510 52 L596 104" />
          <path className="sy-e" d="M104 168 L212 190 L322 160 L434 192 L548 168" />
          <path className="sy-e" d="M150 36 L104 168 M238 86 L212 190 M330 44 L322 160 M420 96 L434 192 M510 52 L548 168 M212 190 L168 262 L292 270 L322 160 M434 192 L398 262" />
          {[[60, 70], [150, 36], [238, 86], [330, 44], [420, 96], [510, 52], [596, 104], [104, 168], [212, 190], [322, 160], [434, 192], [548, 168], [168, 262], [292, 270], [398, 262]].map((p, i) => (
            <circle key={i} className={"sy-n" + (i % 4 === 0 ? " g" : "")} cx={p[0]} cy={p[1]} r="4.5" style={{ animationDelay: i * 0.35 + "s" }} />
          ))}
        </svg>
        <div>
          <span className="sy-day">{new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}</span>
          <h1>{greet()}, {first}</h1>
          <p className="sy-p"><i className="sy-ok" /><span>All systems online. {t.live} hostels are live, with {t.students} students and {t.wardens} wardens on the platform.</span></p>
          <div className="sy-ac">
            <Link to="/admin/hostel-requests" className="hz-btn main">Review applications</Link>
            <Link to="/admin/reports" className="hz-btn">Reports</Link>
            <Link to="/admin/announcements" className="hz-btn">Announce</Link>
          </div>
        </div>
        <div className="sy-r">
          <small>RENT COLLECTED, ALL HOSTELS</small>
          <b className="sy-big"><Num v={t.collected} f={short} /></b>
          <Spark data={tr ? tr.labels.map((l, i) => ({ total: tr.series.reduce((a, s) => a + (s.rent[i] || 0), 0) })) : []} color="#F5C451" />
          <div className="sy-st">
            <div><b><Num v={t.live} /></b><span>Hostels live</span></div>
            <div><b><Num v={t.students} /></b><span>Students</span></div>
            <Link to="/admin/hostel-requests" className="gold"><b><Num v={t.pendingApplications} /></b><span>Applications waiting</span></Link>
          </div>
        </div>
      </section>

      <div className="sa2-g1">
        <Card i={1} title="Rent by hostel" sub="Last 6 months. One line per hostel. Hover to compare, tap a name to hide it.">
          {tr ? <MultiLine labels={tr.labels} series={top.map((s) => ({ name: s.name, values: s.rent }))} /> : <div className="hz-sk" style={{ height: 280 }} />}
        </Card>
        <Card i={2} title="Approval queue" sub={t.pendingApplications + " waiting for your stamp"} right={<Link to="/admin/hostel-requests" className="hz-more" style={{ marginTop: 0 }}>Open <MdArrowForward /></Link>}>
          {apps.length === 0 ? <p className="hz-empty">All caught up. No pending applications.</p> : (
            <div className="sa2-tl">
              {apps.map((a) => (
                <Link key={a._id} to="/admin/hostel-requests" className="sa2-ti"><b>{a.hostelName}</b><small>{a.city} | {a.ownerName} | {ago(a.createdAt)}</small></Link>
              ))}
            </div>
          )}
        </Card>
      </div>

      <div className="sa2-gs">
        <Card i={3}><div className="sa2-ga"><Ring value={t.occupancy} size={86} color={IN} label={t.occupancy + "%"} /><div><b>Bed occupancy</b><small>{t.occupied} of {t.beds} beds</small></div></div></Card>
        <Card i={4}><div className="sa2-ga"><Ring value={rate} size={86} color={GD} label={rate + "%"} /><div><b>Rent collected</b><small>of everything billed</small></div></div></Card>
        <Card i={5}><div className="sa2-ga"><Ring value={ct ? ct.rate : 0} size={86} color={PK} label={ct && ct.total ? ct.rate + "%" : "-"} /><div><b>Complaints solved</b><small>{ct ? ct.open + " still open" : ""}</small></div></div></Card>
        <Card i={6}><b style={{ font: "800 28px 'Sora',sans-serif", letterSpacing: "-.03em", color: t.overdue ? "#C2410C" : "inherit" }}><Num v={t.pending + t.overdue} f={short} /></b><p style={{ color: "#5B6E65", fontWeight: 700, marginTop: 2 }}>Rent still to collect</p><small style={{ color: "#5B6E65" }}>{inr(t.overdue)} of it is overdue</small></Card>
      </div>

      <div className="sa2-g2">
        <Card i={7} title="Complaints by hostel" sub="New complaints per month, last 6 months">
          {tr ? <MultiLine labels={tr.labels} series={topC.map((s) => ({ name: s.name, values: s.complaints }))} fmt={(v) => String(Math.round(v))} height={230} /> : <div className="hz-sk" style={{ height: 230 }} />}
        </Card>
        <Card i={8} title="Hostel league" sub="Ranked by rent collected">
          <div className="sa2-lh"><span>#</span><span>Hostel</span><span>Students</span><span>Beds</span><span>Collected</span><span>6 month trend</span></div>
          {league.map((h, i) => (
            <div className="sa2-lr" key={h._id} style={{ "--i": i }}>
              <span className="sa2-rk">{i + 1}</span>
              <span style={{ minWidth: 0 }}><b>{h.name}</b><small>{h.city || "City not set"}</small></span>
              <span>{h.students}</span>
              <span>{h.occupancy}%</span>
              <b>{short(h.collected)}</b>
              <Spark data={spark[h._id] || []} color={IN} />
            </div>
          ))}
        </Card>
      </div>

      <div className="sa2-q">
        {LINKS.map((l) => (<Link key={l[0]} to={l[1]}><em>{l[2]}</em>{l[0]}<MdArrowForward style={{ marginLeft: "auto", color: "#8DA096" }} /></Link>))}
      </div>
    </HzShell>
  );
}
