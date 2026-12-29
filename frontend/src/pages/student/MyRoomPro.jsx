import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useApi, API } from "../../components/ui/Premium";
import { HzShell, Head, inr, fmtD } from "../../components/ui/Hz";
import IconTile from "../../components/ui/IconTile";
import EmptyArt from "../../components/ui/EmptyArt";
import {
  MdWifi, MdAcUnit, MdBathtub, MdLocalLaundryService, MdKitchen, MdTv, MdChair, MdBolt, MdSecurity, MdCleaningServices, MdRestaurant,
  MdCheckCircle, MdClose, MdChevronLeft, MdChevronRight, MdPayment, MdReport, MdGroups, MdExitToApp,
} from "react-icons/md";

const TL = { single: "Single", double: "Double", triple: "Triple", four: "4 sharing" };
const TABS = [["overview", "Overview"], ["mates", "Roommates"], ["fac", "Facilities"], ["photos", "Photos"]];
const facIcon = (name) => {
  const n = String(name || "").toLowerCase();
  if (n.includes("wifi") || n.includes("internet")) return <MdWifi />;
  if (/\bac\b|air|cool/.test(n)) return <MdAcUnit />;
  if (n.includes("bath") || n.includes("toilet") || n.includes("geyser") || n.includes("water")) return <MdBathtub />;
  if (n.includes("laundry")) return <MdLocalLaundryService />;
  if (n.includes("fridge") || n.includes("kitchen")) return <MdKitchen />;
  if (n.includes("tv")) return <MdTv />;
  if (/table|chair|desk|cupboard|bed|furniture/.test(n)) return <MdChair />;
  if (/power|electric|backup|light/.test(n)) return <MdBolt />;
  if (/secur|cctv|lock/.test(n)) return <MdSecurity />;
  if (n.includes("clean")) return <MdCleaningServices />;
  if (/food|mess|meal/.test(n)) return <MdRestaurant />;
  return <MdCheckCircle />;
};

function Plan({ cap, occ, myId }) {
  const n = Math.max(cap, occ.length, 1);
  const cols = n <= 2 ? n : n <= 4 ? 2 : 3;
  const rows = Math.ceil(n / cols);
  const bw = 150, bh = 74, gx = 30, gy = 40;
  const W = 620, H = Math.max(330, 96 + rows * (bh + gy));
  const beds = Array.from({ length: n }, (_, i) => occ[i] || null);
  return (
    <svg viewBox={"0 0 " + W + " " + H} width="100%" role="img" aria-label="Room layout, top view" style={{ display: "block" }}>
      <rect x="8" y="8" width={W - 16} height={H - 16} rx="10" fill="var(--soft,#F1F5EE)" stroke="var(--dk,#0F3D2E)" strokeWidth="5" />
      <rect x="200" y="4" width="200" height="9" fill="#BFE3F5" stroke="var(--dk,#0F3D2E)" strokeWidth="1.5" />
      <text x="300" y="30" textAnchor="middle" fontSize="11" fontWeight="700" style={{ fill: "var(--mute,#64748B)" }}>WINDOW</text>
      <path d={"M34 " + (H - 12) + " L34 " + (H - 58) + " A46 46 0 0 1 80 " + (H - 12)} fill="none" stroke="var(--mute,#64748B)" strokeWidth="1.6" strokeDasharray="4 4" />
      <text x="92" y={H - 24} fontSize="11" fontWeight="700" style={{ fill: "var(--mute,#64748B)" }}>DOOR</text>
      <rect x={W - 112} y="40" width="80" height="120" rx="6" fill="#E7DCC8" stroke="#A8916B" strokeWidth="1.5" />
      <text x={W - 72} y="104" textAnchor="middle" fontSize="11" fontWeight="700" fill="#6B5A3A">CUPBOARD</text>
      <rect x={W - 112} y="184" width="80" height="58" rx="6" fill="#E7DCC8" stroke="#A8916B" strokeWidth="1.5" />
      <text x={W - 72} y="217" textAnchor="middle" fontSize="11" fontWeight="700" fill="#6B5A3A">STUDY DESK</text>
      {beds.map((s, i) => {
        const x = 40 + (i % cols) * (bw + gx), y = 52 + Math.floor(i / cols) * (bh + gy);
        const mine = s && String(s._id) === String(myId);
        const fill = mine ? "var(--ac,#1FCB8D)" : s ? "var(--dk,#0F3D2E)" : "none";
        return (
          <g key={i} className="mr2-bed" style={{ "--i": i }}>
            <title>{"Bed " + (i + 1) + ": " + (s ? s.name : "vacant")}</title>
            <rect x={x} y={y} width={bw} height={bh} rx="9" fill={fill} stroke={s ? "none" : "var(--mute,#64748B)"} strokeWidth="2" strokeDasharray={s ? "0" : "6 5"} />
            <rect x={x + 9} y={y + 10} width="36" height={bh - 20} rx="7" fill={s ? "rgba(255,255,255,.85)" : "none"} stroke={s ? "none" : "var(--mute,#64748B)"} strokeWidth="1.4" />
            <text x={x + 62} y={y + 32} fontSize="13" fontWeight="800" fill={s ? "#fff" : "var(--mute,#64748B)"}>{"Bed " + (i + 1)}</text>
            <text x={x + 62} y={y + 52} fontSize="12" fontWeight="600" fill={s ? "rgba(255,255,255,.85)" : "var(--mute,#64748B)"}>{s ? (mine ? "You" : String(s.name || "").slice(0, 18)) : "Vacant"}</text>
          </g>
        );
      })}
    </svg>
  );
}

const CSS = `
@keyframes mr2-in{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:none}}
@keyframes mr2-pop{from{opacity:0;transform:scale(.7)}to{opacity:1;transform:none}}
.mr2-hero{position:relative;overflow:hidden;border-radius:26px;min-height:270px;color:#fff;background:linear-gradient(135deg,var(--h1),var(--h2)) center/cover;box-shadow:0 34px 60px -36px rgba(10,24,52,.9);animation:mr2-in .55s backwards}
.mr2-sh{position:absolute;inset:0;background:linear-gradient(100deg,rgba(6,14,32,.92) 22%,rgba(6,14,32,.5) 70%,rgba(6,14,32,.25))}
.mr2-in{position:relative;display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:26px;align-items:center;padding:30px}
@media (max-width:900px){.mr2-in{grid-template-columns:minmax(0,1fr)}}
.mr2-plate{width:150px;border-radius:22px;padding:14px 10px;text-align:center;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.3);backdrop-filter:blur(10px)}
.mr2-plate small{font:800 11px 'Manrope',sans-serif;letter-spacing:.3em;color:var(--acl)}
.mr2-plate b{display:block;font:800 66px 'Sora',sans-serif;letter-spacing:-.05em;line-height:1.05}
.mr2-k{font:800 11.5px 'Manrope',sans-serif;letter-spacing:.2em;text-transform:uppercase;color:var(--acl)}
.mr2-in h2{font:800 clamp(24px,3vw,36px) 'Sora',sans-serif;letter-spacing:-.04em;line-height:1.1;margin-top:6px}
.mr2-ch{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}
.mr2-ch span{font:700 13px 'Manrope',sans-serif;padding:6px 14px;border-radius:99px;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.26)}
.mr2-rent{text-align:right;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.24);border-radius:20px;padding:14px 20px;backdrop-filter:blur(8px)}
@media (max-width:900px){.mr2-rent{text-align:left}}
.mr2-rent small{display:block;font:800 11px 'Manrope',sans-serif;letter-spacing:.14em;color:var(--acl);text-transform:uppercase}
.mr2-rent b{display:block;font:800 30px 'Sora',sans-serif;letter-spacing:-.04em}
.mr2-rent span{font-size:12.5px;opacity:.8}
.mr2-tabs{display:flex;gap:6px;border-bottom:1px solid var(--line);overflow-x:auto}
.mr2-tab{position:relative;border:0;background:none;padding:12px 18px;font:800 14.5px 'Manrope',sans-serif;color:var(--mute);cursor:pointer;white-space:nowrap}
.mr2-tab::after{content:"";position:absolute;left:14px;right:14px;bottom:-1px;height:3px;border-radius:3px;background:var(--ac);transform:scaleX(0);transition:transform .25s}
.mr2-tab.on{color:var(--ink)}
.mr2-tab.on::after{transform:scaleX(1)}
.mr2-pn{animation:mr2-in .4s backwards}
.mr2-g{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:18px}
@media (max-width:1000px){.mr2-g{grid-template-columns:minmax(0,1fr)}}
.mr2-g>*{min-width:0}
.mr2-dl{margin:0}
.mr2-r{display:flex;align-items:baseline;gap:8px;padding:9px 0;font-size:14.5px}
.mr2-r span:first-child{color:var(--mute);font-weight:700;white-space:nowrap}
.mr2-r i{flex:1;border-bottom:2px dotted var(--line);transform:translateY(-4px)}
.mr2-r b{font-weight:800;text-align:right}
.mr2-bed{animation:mr2-pop .5s cubic-bezier(.2,1.4,.4,1) backwards;animation-delay:calc(var(--i,0)*140ms + 200ms);transform-box:fill-box;transform-origin:center}
.mr2-rm{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:12px}
.mr2-m{display:flex;gap:13px;align-items:center;border:1px solid var(--line);border-radius:18px;padding:14px;background:#fff;box-shadow:var(--sh);animation:mr2-in .5s backwards;animation-delay:calc(var(--i,0)*80ms)}
.mr2-m.me{background:linear-gradient(135deg,var(--h1),var(--h2));color:#fff;border-color:transparent}
.mr2-av{width:48px;height:48px;border-radius:15px;background:var(--dk);color:var(--acl);display:flex;align-items:center;justify-content:center;font:800 20px 'Sora',sans-serif;flex:none}
.mr2-m.me .mr2-av{background:var(--acl);color:var(--dk)}
.mr2-m b{display:block;font-size:15px}
.mr2-m small{color:var(--mute);font-size:12.5px;display:block;overflow:hidden;text-overflow:ellipsis}
.mr2-m.me small{color:var(--acl)}
.mr2-fc{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:12px}
.mr2-f{display:flex;gap:12px;align-items:center;background:#fff;border:1px solid var(--line);border-radius:16px;padding:12px 14px;font-weight:700;font-size:14px;box-shadow:var(--sh);transition:transform .15s,border-color .15s}
.mr2-f:hover{transform:translateY(-3px);border-color:var(--ac)}
.mr2-f i{width:38px;height:38px;border-radius:12px;background:var(--soft);color:var(--acText);display:flex;align-items:center;justify-content:center;font-size:20px;flex:none}
.mr2-ph{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px}
.mr2-ph img{width:100%;height:160px;object-fit:cover;border-radius:16px;cursor:pointer;transition:transform .25s,box-shadow .25s}
.mr2-ph img:hover{transform:translateY(-4px) scale(1.02);box-shadow:0 20px 28px -18px rgba(0,0,0,.6)}
.mr2-q{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:12px}
.mr2-q a{display:flex;gap:12px;align-items:center;background:#fff;border:1px solid var(--line);border-radius:16px;padding:12px 14px;font-weight:800;font-size:14px;color:var(--ink);transition:transform .15s,box-shadow .2s}
.mr2-q a:hover{transform:translateY(-4px);box-shadow:0 18px 26px -20px rgba(15,42,74,.6)}
.mr2-lb{position:fixed;inset:0;z-index:90;background:rgba(5,10,20,.92);display:flex;align-items:center;justify-content:center;padding:20px}
.mr2-lb img{max-width:min(94vw,1100px);max-height:82vh;border-radius:14px}
.mr2-nv{position:absolute;top:50%;width:48px;height:48px;border-radius:50%;border:0;background:rgba(255,255,255,.15);color:#fff;font-size:28px;cursor:pointer;display:flex;align-items:center;justify-content:center}
.mr2-em{text-align:center;padding:44px 12px;color:var(--mute)}
.mr2-go{display:inline-flex;align-items:center;gap:8px;height:48px;padding:0 26px;margin-top:14px;border-radius:14px;background:var(--dk);color:#fff;font-weight:800}
@media (prefers-reduced-motion:reduce){.mr2-hero,.mr2-pn,.mr2-bed,.mr2-m{animation:none}}
`;

export default function MyRoomPro() {
  const { token } = useAuth();
  const api = useApi(token);
  const [me, setMe] = useState(null);
  const [reqs, setReqs] = useState([]);
  const [room, setRoom] = useState(null);
  const [up, setUp] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("overview");
  const [lb, setLb] = useState(-1);

  useEffect(() => {
    (async () => {
      const [a, b] = await Promise.all([api("/api/auth/me"), api("/api/room-requests/my")]);
      const m = a.ok ? a.data : null;
      setMe(m);
      setReqs(b.ok && Array.isArray(b.data) ? b.data : []);
      if (m && m.roomNumber) {
        const rs = await api("/api/rooms");
        const found = rs.ok && Array.isArray(rs.data) ? rs.data.find((r) => String(r.roomNumber) === String(m.roomNumber)) : null;
        if (found) { const d = await api("/api/rooms/" + found._id); if (d.ok) setRoom(d.data); }
        api("/api/payments/my-next").then((r) => r.ok && setUp(r.data));
      }
      setLoading(false);
    })();
  }, [api]);

  const myId = me && (me._id || me.id);
  const approved = reqs.find((r) => r.status === "approved");
  const waiting = reqs.find((r) => r.status === "pending");
  const imgs = (room && room.images) || [];
  const url = (n) => API + "/uploads/rooms/" + n;
  const occ = (room && room.students) || [];
  const mates = occ.filter((s) => String(s._id) !== String(myId));
  const since = approved ? approved.updatedAt : me && me.allottedAt;
  const step = (d) => setLb((i) => (i + d + imgs.length) % imgs.length);

  return (
    <HzShell title="My room">
      <style>{CSS}</style>
      <Head kicker="Student" title="My room" sub="Your allotment, your bed and your roommates." />
      {loading && <div className="hz-sk" style={{ height: 300 }} />}

      {!loading && !room && (
        <div className="hz-card">
          <div className="mr2-em">
            <EmptyArt size={96} />
            <p style={{ fontWeight: 800, fontSize: 20, color: "var(--ink)" }}>{waiting ? "Your request is waiting" : "No room allotted yet"}</p>
            <p>{waiting ? "You asked for room " + ((waiting.room && waiting.room.roomNumber) || "") + ". Your warden will answer soon." : "Walk the hostel map and ask for a room."}</p>
            <Link to="/student/rooms" className="mr2-go">Browse rooms</Link>
          </div>
        </div>
      )}

      {room && (
        <>
          <div className="mr2-hero" style={imgs[0] ? { backgroundImage: "url(" + url(imgs[0]) + ")" } : undefined}>
            <div className="mr2-sh" />
            <div className="mr2-in">
              <div className="mr2-plate"><small>ROOM</small><b>{room.roomNumber}</b></div>
              <div>
                <p className="mr2-k">{(me && me.hostelName) || "Your hostel"}</p>
                <h2>{TL[room.type] || room.type} room, {room.floor === 0 ? "ground floor" : "floor " + room.floor}</h2>
                <div className="mr2-ch"><span>{occ.length} of {room.capacity} beds filled</span><span>{mates.length ? mates.length + " roommate" + (mates.length > 1 ? "s" : "") : "No roommates"}</span>{since && <span>Since {fmtD(since)}</span>}</div>
              </div>
              <div className="mr2-rent"><small>Monthly rent</small><b>{inr(room.rent)}</b><span>{up && up.amount ? "Next bill " + inr(up.amount) + (up.dueDate ? ", due " + fmtD(up.dueDate) : "") : "Nothing due right now"}</span></div>
            </div>
          </div>

          <div className="mr2-tabs">{TABS.map((t) => <button type="button" key={t[0]} className={"mr2-tab" + (tab === t[0] ? " on" : "")} onClick={() => setTab(t[0])}>{t[1]}</button>)}</div>

          {tab === "overview" && (
            <div className="mr2-pn">
              <div className="mr2-g">
                <div className="hz-card"><p className="hz-h">Room layout</p><p className="hz-sub" style={{ marginBottom: 8 }}>Top view. Your bed is highlighted.</p><Plan cap={room.capacity} occ={occ} myId={myId} /></div>
                <div className="hz-card">
                  <p className="hz-h" style={{ marginBottom: 6 }}>Allotment details</p>
                  <div className="mr2-dl">
                    <div className="mr2-r"><span>Allotted to</span><i /><b>{(me && me.name) || "-"}</b></div>
                    <div className="mr2-r"><span>Hostel</span><i /><b>{(me && me.hostelName) || "-"}</b></div>
                    <div className="mr2-r"><span>Room</span><i /><b>{room.roomNumber} | {TL[room.type] || room.type}</b></div>
                    <div className="mr2-r"><span>Floor</span><i /><b>{room.floor === 0 ? "Ground" : room.floor}</b></div>
                    <div className="mr2-r"><span>Monthly rent</span><i /><b>{inr(room.rent)}</b></div>
                    <div className="mr2-r"><span>Staying since</span><i /><b>{since ? fmtD(since) : "-"}</b></div>
                  </div>
                  {approved && approved.wardenNote && <p className="hz-sub" style={{ marginTop: 10, borderLeft: "4px solid var(--ac)", paddingLeft: 10 }}>Warden: {approved.wardenNote}</p>}
                </div>
              </div>
              <div className="mr2-q" style={{ marginTop: 18 }}>
                {[["Pay rent", "/student/rent-payment", <MdPayment />, "amber"], ["Raise a complaint", "/student/complaint", <MdReport />, "rose"], ["Add a visitor", "/student/my-visitors", <MdGroups />, "teal"], ["Ask for leave", "/student/leave", <MdExitToApp />, "slate"]].map((q) => (
                  <Link key={q[0]} to={q[1]}><IconTile icon={q[2]} tone={q[3]} size={40} />{q[0]}</Link>
                ))}
              </div>
            </div>
          )}

          {tab === "mates" && (
            <div className="mr2-pn mr2-rm">
              <div className="mr2-m me" style={{ "--i": 0 }}><span className="mr2-av">{((me && me.name) || "Y").charAt(0).toUpperCase()}</span><div style={{ minWidth: 0 }}><b>{(me && me.name) || "You"}</b><small>You</small></div></div>
              {mates.map((s, i) => (
                <div className="mr2-m" key={s._id} style={{ "--i": i + 1 }}><span className="mr2-av">{(s.name || "?").charAt(0).toUpperCase()}</span><div style={{ minWidth: 0 }}><b>{s.name}</b><small>{s.email}</small></div></div>
              ))}
              {mates.length === 0 && <p className="hz-sub" style={{ gridColumn: "1/-1" }}>You have the room to yourself right now.</p>}
            </div>
          )}

          {tab === "fac" && (
            <div className="mr2-pn">
              {(room.facilities || []).length === 0 ? <p className="hz-empty">No facilities listed.</p> : <div className="mr2-fc">{room.facilities.map((f) => <div className="mr2-f" key={f}><i>{facIcon(f)}</i>{f}</div>)}</div>}
            </div>
          )}

          {tab === "photos" && (
            <div className="mr2-pn">
              {imgs.length === 0 ? <p className="hz-empty">Your warden has not added photos of this room yet.</p> : <div className="mr2-ph">{imgs.map((x, k) => <img key={x} src={url(x)} alt="Room" onClick={() => setLb(k)} />)}</div>}
            </div>
          )}
        </>
      )}

      {lb >= 0 && imgs.length > 0 && (
        <div className="mr2-lb" onClick={() => setLb(-1)}>
          <button type="button" className="mr2-nv" style={{ right: 18, top: 18 }} onClick={() => setLb(-1)} aria-label="Close"><MdClose /></button>
          {imgs.length > 1 && <button type="button" className="mr2-nv" style={{ left: 18 }} onClick={(e) => { e.stopPropagation(); step(-1); }} aria-label="Previous"><MdChevronLeft /></button>}
          <img src={url(imgs[lb])} alt="Room" onClick={(e) => e.stopPropagation()} />
          {imgs.length > 1 && <button type="button" className="mr2-nv" style={{ right: 18 }} onClick={(e) => { e.stopPropagation(); step(1); }} aria-label="Next"><MdChevronRight /></button>}
        </div>
      )}
    </HzShell>
  );
}
