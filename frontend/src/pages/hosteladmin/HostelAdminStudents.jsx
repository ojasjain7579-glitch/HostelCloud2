import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useApi } from "../../components/ui/Premium";
import { HzShell, Head, Kpi, SearchBox, Pager, Badge, downloadCsv, C, inr, fmtD } from "../../components/ui/Hz";
import { MdPeople, MdMeetingRoom, MdPersonAdd, MdHome, MdDownload, MdOpenInNew, MdPhone, MdSchool } from "react-icons/md";

const CSS = `
.st-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:16px}
.st-card{position:relative;background:#fff;border:1px solid #E3E8DF;border-radius:22px;padding:18px;box-shadow:0 1px 2px rgba(20,32,28,.05),0 14px 30px -22px rgba(20,32,28,.3);animation:hz-up .5s both;animation-delay:calc(var(--i,0)*45ms);transition:transform .22s,box-shadow .22s}
.st-card:hover{transform:translateY(-4px);box-shadow:0 24px 38px -24px rgba(20,32,28,.45)}
.st-top{display:flex;gap:13px;align-items:center}
.st-av{width:50px;height:50px;border-radius:17px;display:flex;align-items:center;justify-content:center;font:800 22px 'Sora',sans-serif;color:#fff;flex:none;transform:rotate(-4deg);transition:transform .25s}
.st-card:hover .st-av{transform:rotate(4deg) scale(1.06)}
.st-name{font:800 17px 'Sora',sans-serif;color:#14201C;line-height:1.2}
.st-mini{font-size:13.5px;color:#5B6E65;display:flex;align-items:center;gap:6px;margin-top:3px}
.st-row{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:14px;padding-top:13px;border-top:1px dashed #DDE3D8}
.st-due{font-weight:800;font-size:14px}
.st-empty{text-align:center;padding:50px 10px;color:#5B6E65}
.st-empty div{font-size:60px}
@media (prefers-reduced-motion:reduce){.st-card{animation:none}.st-card:hover{transform:none}}
`;
const AV = [C.mint, C.sky, C.sun, C.violet, C.pink, C.coral];

export default function HostelAdminStudents() {
  const { token } = useAuth();
  const api = useApi(token);
  const [d, setD] = useState(null);
  const [err, setErr] = useState("");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);

  const load = useCallback(async () => {
    const qs = "?page=" + page + "&limit=12" + (q.trim() ? "&q=" + encodeURIComponent(q.trim()) : "");
    const r = await api("/api/hostel-admin/data/students" + qs);
    if (r.ok) { setD(r.data); setErr(""); } else setErr(r.data.message || "Could not load students");
  }, [api, page, q]);
  useEffect(() => { const t = setTimeout(load, 250); return () => clearTimeout(t); }, [load]);
  useEffect(() => { setPage(1); }, [q]);

  const s = d && d.summary;
  const pages = d ? Math.max(1, Math.ceil(d.total / d.limit)) : 1;

  return (
    <HzShell title="Students">
      <style>{CSS}</style>
      <Head kicker="Hostel Admin" em={"\u{1F393}"} title="Your students" sub="Everyone staying in your hostel, their room and any dues.">
        <Link to="/warden/students" className="hz-btn"><MdOpenInNew /> Classic list (KYC and rooms)</Link>
        {d && <button className="hz-btn main" onClick={() => downloadCsv("students.csv", ["Name", "Email", "Phone", "Room", "College", "Course", "Dues", "Joined"], d.items.map((x) => [x.name, x.email, x.phone, x.roomNumber, x.college, x.course, x.dueAmount, fmtD(x.createdAt)]))}><MdDownload /> CSV (this page)</button>}
      </Head>
      {err && <div className="hz-err">{err}</div>}
      {!d && !err && <div className="hz-kpis hz-k4">{[0, 1, 2, 3].map((i) => <div key={i} className="hz-sk" />)}</div>}
      {d && (
        <>
          <div className="hz-kpis hz-k4">
            <Kpi i={0} icon={<MdPeople />} label="Students" value={s.total} sub="In your hostel" color={C.sky} />
            <Kpi i={1} icon={<MdMeetingRoom />} label="With a room" value={s.allotted} sub="Allotted" color={C.mint} />
            <Kpi i={2} icon={<MdHome />} label="Waiting for room" value={s.unallotted} sub="No room yet" color={C.sun} />
            <Kpi i={3} icon={<MdPersonAdd />} label="Joined this month" value={s.newThisMonth} sub="New registrations" color={C.violet} />
          </div>
          <SearchBox value={q} onChange={setQ} placeholder="Search name, room, college or phone" />
          {d.items.length === 0 ? (
            <div className="st-empty"><div>{"\u{1F9D1}\u200D\u{1F393}"}</div><p style={{ fontWeight: 800, fontSize: 20, marginTop: 6 }}>No students found</p><p>Students appear here after they register for your hostel.</p></div>
          ) : (
            <div className="st-grid">
              {d.items.map((x, i) => (
                <div className="st-card" key={x._id} style={{ "--i": i }}>
                  <div className="st-top">
                    <span className="st-av" style={{ background: AV[i % AV.length] }}>{(x.name || "?").charAt(0).toUpperCase()}</span>
                    <div style={{ minWidth: 0 }}>
                      <p className="st-name">{x.name}</p>
                      <p className="st-mini"><MdPhone /> {x.phone || x.email}</p>
                    </div>
                  </div>
                  <p className="st-mini" style={{ marginTop: 12 }}><MdSchool /> {x.college || "College not added"}{x.course ? " | " + x.course : ""}</p>
                  <div className="st-row">
                    {x.roomNumber ? <Badge color={C.mint}>Room {x.roomNumber}</Badge> : <Badge color={C.sun}>No room yet</Badge>}
                    <span className="st-due" style={{ color: x.dueAmount ? "#C2410C" : "#0B7A55" }}>{x.dueAmount ? inr(x.dueAmount) + " due" : "No dues"}</span>
                  </div>
                  <p style={{ fontSize: 12.5, color: "#7a8c83", marginTop: 8 }}>Joined {fmtD(x.createdAt)}</p>
                </div>
              ))}
            </div>
          )}
          <Pager page={page} pages={pages} setPage={setPage} />
        </>
      )}
    </HzShell>
  );
}
