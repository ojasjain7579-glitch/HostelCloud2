import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useApi } from "../../components/ui/Premium";
import { HzShell, Head, Kpi, SearchBox, Pager, Badge, downloadCsv, C, inr, fmtD } from "../../components/ui/Hz";
import { MdPeople, MdMeetingRoom, MdPersonAdd, MdHome, MdDownload, MdOpenInNew, MdPhone, MdSchool, MdEmail } from "react-icons/md";

const AV = ["#0891B2", "#6366F1", "#0E7490", "#14B8A6", "#64748B", "#8B5CF6"];
const CSS = `
.ws-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:16px}
.ws-c{background:#fff;border:1px solid var(--line);border-radius:20px;padding:18px;box-shadow:var(--sh);animation:hz-up .5s backwards;animation-delay:calc(var(--i,0) * 45ms);transition:transform .2s,box-shadow .2s}
.ws-c:hover{transform:translateY(-4px);box-shadow:0 22px 32px -22px rgba(15,23,42,.5)}
.ws-t{display:flex;gap:13px;align-items:center}
.ws-av{width:50px;height:50px;border-radius:16px;color:#fff;display:flex;align-items:center;justify-content:center;font:800 22px 'Sora',sans-serif;flex:none}
.ws-n{font:800 17px 'Sora',sans-serif;letter-spacing:-.02em;line-height:1.2}
.ws-m{display:flex;gap:6px;align-items:center;color:var(--mute);font-size:13.5px;margin-top:3px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ws-r{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:14px;padding-top:13px;border-top:1px dashed var(--line)}
.ws-e{text-align:center;padding:50px 10px;color:var(--mute)}
.ws-e div{font-size:56px}
`;

export default function WardenStudents() {
  const { token } = useAuth();
  const api = useApi(token);
  const [d, setD] = useState(null);
  const [err, setErr] = useState("");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);

  const load = useCallback(async () => {
    const r = await api("/api/warden-data/students?page=" + page + "&limit=12" + (q.trim() ? "&q=" + encodeURIComponent(q.trim()) : ""));
    if (r.ok) { setD(r.data); setErr(""); } else setErr((r.data && r.data.message) || "Could not load students");
  }, [api, page, q]);
  useEffect(() => { const t = setTimeout(load, 250); return () => clearTimeout(t); }, [load]);
  useEffect(() => { setPage(1); }, [q]);

  const s = d && d.summary;
  const pages = d ? Math.max(1, Math.ceil(d.total / d.limit)) : 1;

  return (
    <HzShell title="Students">
      <style>{CSS}</style>
      <Head kicker="Warden" em={"\u{1F393}"} title="Your students" sub="Everyone in your hostel, their room and any dues.">
        <Link to="/warden/students-classic" className="hz-btn"><MdOpenInNew /> KYC and room tools</Link>
        {d && <button type="button" className="hz-btn main" onClick={() => downloadCsv("students.csv", ["Name", "Email", "Phone", "Room", "College", "Course", "Dues", "Joined"], d.items.map((x) => [x.name, x.email, x.phone, x.roomNumber, x.college, x.course, x.dueAmount, fmtD(x.createdAt)]))}><MdDownload /> CSV (this page)</button>}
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
            <div className="ws-e"><div>{"\u{1F9D1}\u200D\u{1F393}"}</div><p style={{ fontWeight: 800, fontSize: 20, marginTop: 6 }}>No students found</p></div>
          ) : (
            <div className="ws-g">
              {d.items.map((x, i) => (
                <div className="ws-c" key={x._id} style={{ "--i": i }}>
                  <div className="ws-t">
                    <span className="ws-av" style={{ background: AV[i % AV.length] }}>{(x.name || "?").charAt(0).toUpperCase()}</span>
                    <div style={{ minWidth: 0 }}>
                      <p className="ws-n">{x.name}</p>
                      <p className="ws-m"><MdPhone /> {x.phone || "No phone"}</p>
                    </div>
                  </div>
                  <p className="ws-m" style={{ marginTop: 12 }}><MdEmail /> {x.email}</p>
                  <p className="ws-m"><MdSchool /> {x.college || "College not added"}{x.course ? " | " + x.course : ""}</p>
                  <div className="ws-r">
                    {x.roomNumber ? <Badge color={C.mint}>Room {x.roomNumber}</Badge> : <Badge color={C.sun}>No room yet</Badge>}
                    <b style={{ color: x.dueAmount ? "#C2410C" : "#0B7A55", fontSize: 14 }}>{x.dueAmount ? inr(x.dueAmount) + " due" : "No dues"}</b>
                  </div>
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
