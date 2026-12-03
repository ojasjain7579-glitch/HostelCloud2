import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useApi, API } from "../../components/ui/Premium";
import BedMapPro from "../../components/ui/BedMapPro";
import { HzShell, Card, Kpi, Trend, Ring, Donut, Rows, Spark, Meter, Seg, Num, useIn, C, inr, short, nice, scol, ago } from "../../components/ui/Hz";
import {
  MdPeople, MdCurrencyRupee, MdWarning, MdReport, MdVerified, MdEdit, MdCampaign, MdSupervisorAccount,
  MdArrowForward, MdPersonAdd, MdLocationOn, MdShowChart, MdBarChart, MdHotel,
} from "react-icons/md";

const TYPE = { boys: "Boys hostel", girls: "Girls hostel", coed: "Co-ed hostel" };
const RT = { single: "Single", double: "Double", triple: "Triple", four: "4 sharing" };
const greet = () => { const h = new Date().getHours(); return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening"; };

function BedMap({ floors }) {
  const [sel, setSel] = useState(-1);
  if (!floors.length) return <p className="hz-empty">No rooms yet. Beds will appear here, floor by floor.</p>;
  const cur = sel >= 0 ? floors[sel] : null;
  const pct = (f) => (f.beds ? Math.round((f.occupied * 100) / f.beds) : 0);
  return (
    <div>
      <div className="hz-bedinfo">
        {cur ? <><b>{cur.floor === 0 ? "Ground floor" : "Floor " + cur.floor}</b> | {cur.occupied} of {cur.beds} beds filled | {Math.max(0, cur.beds - cur.occupied)} free</> : "Tap a floor to see its numbers"}
      </div>
      {floors.map((f, i) => {
        const cap = Math.min(f.beds, 36);
        const filled = f.beds ? Math.round((f.occupied / f.beds) * cap) : 0;
        return (
          <div key={f.floor} className={"hz-floor" + (sel === i ? " on" : "")} onClick={() => setSel(sel === i ? -1 : i)}>
            <span className="hz-fl">{f.floor === 0 ? "G" : "F" + f.floor}</span>
            <div className="hz-beds">
              {Array.from({ length: cap }, (_, k) => <i key={k} className={k < filled ? "f" : ""} style={{ animationDelay: i * 70 + k * 12 + "ms" }} />)}
              {f.beds > cap && <em>+{f.beds - cap}</em>}
            </div>
            <b className="hz-fp">{pct(f)}%</b>
          </div>
        );
      })}
      <div className="hz-key"><span><i style={{ background: "linear-gradient(135deg,#7DF9C1,#2fc58b)" }} />Filled</span><span><i style={{ background: "rgba(255,255,255,.14)" }} />Free</span></div>
    </div>
  );
}

function MoneyBar({ parts }) {
  const on = useIn(200);
  const [h, setH] = useState(-1);
  const total = parts.reduce((a, p) => a + p.value, 0);
  return (
    <div>
      <div className="hz-mbar">
        {total === 0 ? <i style={{ width: "100%", cursor: "default" }} /> : parts.map((p, i) => (
          <i key={p.label} onMouseEnter={() => setH(i)} onMouseLeave={() => setH(-1)} style={{ width: on ? (p.value / total) * 100 + "%" : "0%", background: p.color, opacity: h >= 0 && h !== i ? 0.35 : 1 }} />
        ))}
      </div>
      <div className="hz-ml">
        {parts.map((p, i) => (
          <div key={p.label} onMouseEnter={() => setH(i)} onMouseLeave={() => setH(-1)} style={{ opacity: h >= 0 && h !== i ? 0.45 : 1 }}>
            <span style={{ background: p.color }} /><div><small>{p.label}</small><b>{short(p.value)}</b></div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function HostelAdminHome() {
  const { token, user } = useAuth();
  const api = useApi(token);
  const [d, setD] = useState(null);
  const [err, setErr] = useState("");
  const [metric, setMetric] = useState("rent");
  const [mode, setMode] = useState("area");
  const [range, setRange] = useState(6);

  useEffect(() => {
    api("/api/hostel-admin/data/dashboard").then((r) => (r.ok ? setD(r.data) : setErr(r.data.message || "Could not load your dashboard")));
  }, [api]);

  if (!d) {
    return (
      <HzShell title="Dashboard">
        {err ? <div className="hz-err">{err}</div> : (<><div className="hz-sk" style={{ height: 170 }} /><div className="hz-kpis hz-k5">{[0, 1, 2, 3, 4].map((i) => <div key={i} className="hz-sk" />)}</div></>)}
      </HzShell>
    );
  }

  const h = d.hostel, rent = d.rent, rm = d.rooms, cm = d.complaints, ct = d.counts, rc = d.recent;
  const cover = h.images && h.images[0] ? API + "/" + h.images[0] : "";
  const first = ((user && user.name) || "").split(" ")[0] || "there";
  const bills = rent.paidBills + rent.pendingBills + rent.overdueBills;
  const dues = rent.pending + rent.overdue;

  const hp = [];
  if (rm.beds > 0) hp.push([rm.occupancy, 0.4]);
  if (bills > 0) hp.push([rent.rate, 0.35]);
  if (cm.total > 0) hp.push([cm.rate, 0.25]);
  const wsum = hp.reduce((a, p) => a + p[1], 0);
  const score = wsum ? Math.round(hp.reduce((a, p) => a + p[0] * p[1], 0) / wsum) : null;
  const grade = score === null ? "Getting started" : score >= 80 ? "Excellent" : score >= 60 ? "Good" : score >= 40 ? "Needs attention" : "At risk";
  const gcol = score === null ? "#A9C1B6" : score >= 80 ? C.mint : score >= 60 ? C.sky : score >= 40 ? C.sun : C.coral;

  const ins = [];
  if (ct.wardens === 0) ins.push([C.coral, "No warden yet. Appoint one.", "/hosteladmin/wardens"]);
  if (rent.overdueBills > 0) ins.push([C.coral, rent.overdueBills + " overdue bills (" + inr(rent.overdue) + ")", "/hosteladmin/rent"]);
  if (cm.open > 0) ins.push([C.sun, cm.open + " complaints need action", "/hosteladmin/complaints"]);
  if (rm.beds > 0 && rm.occupancy < 50) ins.push([C.sun, "Only " + rm.occupancy + "% beds filled", "/hosteladmin/my-hostel"]);
  if (rm.total === 0) ins.push([C.sun, "No rooms added yet", "/hosteladmin/wardens"]);
  if (!h.images || h.images.length === 0) ins.push([C.sky, "Add hostel photos", "/hosteladmin/my-hostel"]);
  if (ct.newStudents > 0) ins.push([C.mint, ct.newStudents + " new students this month", "/hosteladmin/students"]);
  if (ins.length === 0) ins.push([C.mint, "All healthy. Nothing needs your attention.", "/hosteladmin/dashboard"]);

  const series = (metric === "rent" ? rent.monthly : cm.monthly).slice(-range);
  const sum = series.reduce((a, x) => a + x.total, 0);
  const tcol = metric === "rent" ? C.mint : C.pink;
  const tfmt = metric === "rent" ? short : (v) => String(Math.round(v));

  const feed = []
    .concat((rc.payments || []).map((p) => ({ t: p.paidDate, c: C.mint, ic: <MdCurrencyRupee />, a: ((p.studentInfo && p.studentInfo.name) || "A student") + " paid " + inr(p.amount), b: p.month || "Rent payment" })))
    .concat((rc.students || []).map((s) => ({ t: s.createdAt, c: C.sky, ic: <MdPersonAdd />, a: s.name + " joined", b: s.roomNumber ? "Room " + s.roomNumber : s.college || "Waiting for a room" })))
    .concat((rc.complaints || []).map((x) => ({ t: x.createdAt, c: scol(x.status || ""), ic: <MdReport />, a: "Complaint: " + (x.title || x.subject || nice(x.category || x.type || "General")), b: nice(x.status || "open") })))
    .filter((x) => x.t)
    .sort((a, b) => new Date(b.t) - new Date(a.t))
    .slice(0, 7);
  const maxType = Math.max.apply(null, (rm.types || []).map((t) => t.rooms).concat([1]));

  return (
    <HzShell title="Dashboard">
      <div className="hv">
        <style>{`
.hv{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);border-radius:28px;overflow:hidden;color:#fff;background:#0D2820;box-shadow:0 34px 60px -38px rgba(8,24,19,.9);animation:hz-up .5s both}
@media (max-width:980px){.hv{grid-template-columns:minmax(0,1fr)}}
.hv-l{position:relative;padding:32px 34px 28px;background:radial-gradient(520px 260px at 0% 0%,rgba(31,203,141,.22),transparent 65%),linear-gradient(160deg,#0F3226,#0B1F19)}
.hv-top{display:inline-flex;align-items:center;gap:9px;font:700 13.5px 'Manrope',sans-serif;color:rgba(255,255,255,.78)}
.hv-top i{width:7px;height:7px;border-radius:50%;background:#7DF9C1;display:inline-block}
.hv-name{font:800 clamp(32px,4.4vw,54px) 'Sora',sans-serif;letter-spacing:-.04em;line-height:1.03;margin:14px 0 10px}
.hv-loc{display:flex;gap:16px;flex-wrap:wrap;color:rgba(255,255,255,.85);font:600 15px 'Manrope',sans-serif}
.hv-loc span{display:inline-flex;gap:6px;align-items:center}
.hv-chips{display:flex;gap:8px;flex-wrap:wrap;margin-top:18px}
.hv-chip{display:inline-flex;gap:6px;align-items:center;font:700 13px 'Manrope',sans-serif;padding:6px 13px;border-radius:99px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14)}
.hv-chip.ok{background:rgba(125,249,193,.16);border-color:rgba(125,249,193,.4);color:#7DF9C1}
.hv-acts{display:flex;gap:10px;flex-wrap:wrap;margin-top:24px}
.hv .hz-btn{background:rgba(255,255,255,.1);color:#fff;border-color:rgba(255,255,255,.2)}
.hv .hz-btn.main{background:#7DF9C1;color:#06130F;border-color:#7DF9C1}
.hv-r{position:relative;min-height:300px;overflow:hidden;background:linear-gradient(135deg,#1FCB8D,#0F5C45)}
.hv-r img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform 6s ease}
.hv:hover .hv-r img{transform:scale(1.05)}
.hv-r::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,#0B1F19 0%,rgba(11,31,25,0) 38%),linear-gradient(0deg,rgba(7,16,14,.5),transparent 45%);pointer-events:none}
@media (max-width:980px){.hv-r::after{background:linear-gradient(0deg,rgba(7,16,14,.5),transparent 45%)}}
.hv-ph{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;color:#fff}
.hv-ph b{font:800 120px 'Sora',sans-serif;line-height:1;opacity:.9}
.hv-ph a{font:700 13.5px 'Manrope',sans-serif;color:#06130F;background:#7DF9C1;padding:7px 16px;border-radius:99px;text-decoration:none;position:relative;z-index:3}
.hv-fc{position:absolute;z-index:2;background:rgba(255,255,255,.96);color:#14201C;border-radius:18px;padding:12px 16px;box-shadow:0 20px 30px -16px rgba(0,0,0,.6)}
.hv-fc.a{right:22px;top:22px;display:flex;gap:10px;align-items:center;font:700 13.5px 'Manrope',sans-serif}
.hv-fc.a svg{font-size:22px;color:#12B886}
.hv-fc.b{right:22px;bottom:22px;min-width:210px}
.hv-fc.b small{display:block;font:700 12px 'Manrope',sans-serif;color:#5B6E65}
.hv-fc.b strong{font:800 26px 'Sora',sans-serif;letter-spacing:-.03em}
.hv-fc.b em{font-style:normal;font:600 12.5px 'Manrope',sans-serif;color:#5B6E65;margin-left:6px}
.hv-pb{height:7px;border-radius:99px;background:#E8EDE5;margin-top:8px;overflow:hidden}
.hv-pb i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#1FCB8D,#7DF9C1)}
.hv-s{grid-column:1/-1;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));background:#0A1B16;border-top:1px solid rgba(255,255,255,.08)}
@media (max-width:760px){.hv-s{grid-template-columns:repeat(2,minmax(0,1fr))}}
.hv-s div{padding:16px 24px;border-left:1px solid rgba(255,255,255,.08)}
.hv-s div:first-child{border-left:0}
.hv-s b{display:block;font:800 26px 'Sora',sans-serif;letter-spacing:-.03em}
.hv-s span{display:inline-flex;gap:6px;align-items:center;font:600 13px 'Manrope',sans-serif;color:rgba(255,255,255,.72)}
.hv-s span i{width:8px;height:8px;border-radius:50%;display:inline-block}
@media (prefers-reduced-motion:reduce){.hv{animation:none}.hv-r img{transition:none}}
        `}</style>
        <div className="hv-l">
          <span className="hv-top"><i />{greet()}, {first}</span>
          <h1 className="hv-name">{h.name}</h1>
          <div className="hv-loc">
            <span>{TYPE[h.type] || h.type}</span>
            {(h.locality || h.city) && <span><MdLocationOn /> {[h.locality, h.city].filter(Boolean).join(", ")}</span>}
          </div>
          <div className="hv-chips">
            {h.status === "approved" && <span className="hv-chip ok"><MdVerified /> Verified by HostelCloud</span>}
            {(h.features || []).slice(0, 4).map((x) => <span key={x} className="hv-chip">{x}</span>)}
            {(h.features || []).length > 4 && <span className="hv-chip">+{h.features.length - 4} more</span>}
          </div>
          <div className="hv-acts">
            <Link to="/hosteladmin/my-hostel" className="hz-btn main"><MdEdit /> Edit hostel</Link>
            <Link to="/hosteladmin/announcements" className="hz-btn"><MdCampaign /> Announce</Link>
            <Link to="/hosteladmin/wardens" className="hz-btn"><MdSupervisorAccount /> Wardens</Link>
          </div>
        </div>
        <div className="hv-r">
          {cover ? <img src={cover} alt="" /> : (
            <div className="hv-ph"><b>{(h.name || "H").charAt(0).toUpperCase()}</b><Link to="/hosteladmin/my-hostel">Add a cover photo</Link></div>
          )}
          <div className="hv-fc a"><MdVerified />{h.status === "approved" ? "Verified by HostelCloud" : "Awaiting verification"}</div>
          <div className="hv-fc b">
            <small>Occupancy</small>
            <strong><Num v={rm.occupancy} f={(v) => Math.round(v) + "%"} /></strong><em>{rm.occupied} of {rm.beds} beds</em>
            <div className="hv-pb"><i style={{ width: rm.occupancy + "%" }} /></div>
          </div>
        </div>
        <div className="hv-s">
          <div><b><Num v={ct.students} /></b><span>Students</span></div>
          <div><b><Num v={rm.occupied} />/{rm.beds}</b><span>Beds filled</span></div>
          <div><b><Num v={rm.total} /></b><span>Rooms</span></div>
          <div><b><Num v={ct.wardens} /></b><span>Wardens</span></div>
          <div><b>{score === null ? "-" : <Num v={score} />}</b><span><i style={{ background: gcol }} />Health: {grade}</span></div>
        </div>
      </div>

      <div className="hz-chips">
        {ins.map((x, i) => (<Link key={i} to={x[2]} className="hz-chip"><i style={{ background: x[0], boxShadow: "0 0 10px " + x[0] }} />{x[1]}<MdArrowForward style={{ opacity: 0.55 }} /></Link>))}
      </div>

      <div className="hz-kpis hz-k5">
        <Kpi i={0} icon={<MdPeople />} label="Students" value={ct.students} sub={ct.newStudents > 0 ? "+" + ct.newStudents + " this month" : "No new joins this month"} color={C.sky} extra={<div className="hz-spark0" />} />
        <Kpi i={1} icon={<MdHotel />} label="Occupancy" value={rm.occupancy} f={(v) => Math.round(v) + "%"} sub={rm.occupied + " of " + rm.beds + " beds"} color={C.mint} extra={<Meter pct={rm.occupancy} color="linear-gradient(90deg,#4EE3A8,#7DF9C1)" />} />
        <Kpi i={2} icon={<MdCurrencyRupee />} label="Collected" value={rent.collected} f={short} sub={bills > 0 ? rent.rate + "% collection rate" : "No bills yet"} color={C.sun} extra={<Spark data={rent.monthly} color={C.sun} />} />
        <Kpi i={3} icon={<MdWarning />} label="Dues" value={dues} f={short} sub={rent.overdue > 0 ? short(rent.overdue) + " overdue" : "Nothing overdue"} color={C.coral} extra={<Meter pct={dues + rent.collected > 0 ? (dues * 100) / (dues + rent.collected) : 0} color="linear-gradient(90deg,#FF7A52,#FFC93C)" />} />
        <Kpi i={4} icon={<MdReport />} label="Open complaints" value={cm.open} sub={cm.total > 0 ? cm.rate + "% resolved" : "No complaints so far"} color={C.pink} extra={<Spark data={cm.monthly} color={C.pink} />} />
      </div>

      <div className="hz-r83">
        <Card i={1} title="Performance" sub={(metric === "rent" ? "Rent collected: " + inr(sum) : "New complaints: " + sum) + " in " + range + " months"}
          right={
            <div className="hz-ctl">
              <Seg value={metric} onChange={setMetric} items={[["rent", "Rent"], ["cmp", "Complaints"]]} />
              {null}
              <Seg value={String(range)} onChange={(v) => setRange(Number(v))} items={[["3", "3M"], ["6", "6M"]]} />
            </div>
          }>
          <Trend key={metric + mode + range} data={series} color={tcol} fmt={tfmt} mode={mode} />
        </Card>
        <Card i={2} dark title="Hostel health" sub="Occupancy, rent and complaints together">
          <div style={{ display: "flex", justifyContent: "center", margin: "6px 0 4px" }}><Ring value={score || 0} size={140} color={gcol} label={score === null ? "-" : score} sub={grade} /></div>
          <Rows items={[
            { label: "Occupancy", value: rm.beds ? rm.occupancy : 0, max: 100, text: rm.beds ? rm.occupancy + "%" : "n/a", color: C.mint },
            { label: "Rent collection", value: bills ? rent.rate : 0, max: 100, text: bills ? rent.rate + "%" : "n/a", color: C.sun },
            { label: "Complaints resolved", value: cm.total ? cm.rate : 0, max: 100, text: cm.total ? cm.rate + "%" : "n/a", color: C.pink },
          ]} />
        </Card>
      </div>

      <Card i={3} title="Bed map" sub="Every room and bed of your hostel. Hover a room for details." right={<b style={{ color: "#0B7A55" }}>{rm.occupied}/{rm.beds} beds</b>}><BedMapPro path="/api/warden-data/bedmap" /></Card>

      <div className="hz-r2">
        
        <Card i={4} dark title="Money flow" sub="Hover to focus">
          <MoneyBar parts={[{ label: "Paid", value: rent.collected, color: C.mint }, { label: "Pending", value: rent.pending, color: C.sun }, { label: "Overdue", value: rent.overdue, color: C.coral }]} />
          <div style={{ marginTop: 16 }}>
            <Donut size={130} stack center={short(rent.collected)} sub="collected" parts={[{ label: "Room rent", value: rent.room, color: C.mint }, { label: "Mess", value: rent.mess, color: C.sun }, { label: "Late fee", value: rent.late, color: C.coral }]} />
          </div>
          <Link to="/hosteladmin/rent" className="hz-more">Open rent report <MdArrowForward /></Link>
        </Card>
        <Card i={5} title="Live activity" sub="Payments, students, complaints" right={<span className="hz-tag" style={{ borderColor: "rgba(125,249,193,.3)" }}><i className="hz-live" /> Live</span>}>
          {feed.length === 0 ? <p className="hz-empty">Nothing yet. Activity shows up here as it happens.</p> : (
            <div className="hz-feed">
              {feed.map((x, i) => (
                <div className="hz-it" key={i} style={{ "--i": i }}>
                  <span className="hz-ic" style={{ background: x.c + "26", color: x.c, boxShadow: "0 0 0 4px #0b1613" }}>{x.ic}</span>
                  <div style={{ minWidth: 0 }}><b>{x.a}</b><small>{x.b}</small></div>
                  <span className="hz-tm">{ago(x.t)}</span>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <div className="hz-r2">
        <Card i={6} title="Complaints" sub={cm.total + " total, " + cm.open + " open"}>
          <div style={{ display: "flex", gap: 18, alignItems: "center", flexWrap: "wrap" }}>
            <Ring value={cm.rate} size={92} color={C.pink} label={cm.total ? cm.rate + "%" : "-"} />
            <div style={{ flex: 1, minWidth: 160 }}>
              {(cm.statuses || []).length === 0 ? <p className="hz-empty">No complaints. All good.</p> : <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>{cm.statuses.slice(0, 4).map((s) => (<span key={s.status} className="hz-badge" style={{ background: scol(s.status) + "2A", color: "#14201C" }}>{nice(s.status)}: {s.n}</span>))}</div>}
            </div>
          </div>
          <Link to="/hosteladmin/complaints" className="hz-more">All complaints <MdArrowForward /></Link>
        </Card>
        <Card i={7} title="Rooms by type" sub="Count and average monthly rent">
          {(rm.types || []).length === 0 ? <p className="hz-empty">No rooms yet</p> : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(130px,1fr))", gap: 10 }}>{rm.types.map((t) => (<div key={t.type} style={{ background: "var(--soft)", border: "1px solid var(--line)", borderRadius: 16, padding: "12px 14px" }}><b style={{ fontSize: 24, fontFamily: "Sora,sans-serif" }}>{t.rooms}</b><div style={{ fontSize: 13, color: "var(--mute)", fontWeight: 700 }}>{RT[t.type] || t.type} rooms</div><div style={{ fontSize: 12.5, marginTop: 4 }}>avg {inr(t.rent)}</div></div>))}</div>
          )}
        </Card>
      </div>
    </HzShell>
  );
}
