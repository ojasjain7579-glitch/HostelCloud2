import { useState, useEffect, useCallback } from "react";
import { useAuth } from "../../context/AuthContext";
import { useApi } from "../../components/ui/Premium";
import { HzShell, Head, SearchBox, Badge, C, inr, ago } from "../../components/ui/Hz";
import RoomMap from "../../components/ui/RoomMap";

const TYPES = [["single", "Single"], ["double", "Double"], ["triple", "Triple"], ["four", "4 sharing"]];
const OS = { pending: [C.sun, "Waiting"], accepted: [C.mint, "Accepted"], declined: [C.coral, "Declined"] };
const AV = ["#0891B2", "#6366F1", "#0E7490", "#14B8A6", "#64748B", "#8B5CF6"];
const list = (d) => (Array.isArray(d) ? d : (d && (d.items || d.students)) || []);

const CSS = `
.ra-g{display:grid;grid-template-columns:minmax(260px,330px) minmax(0,1fr);gap:18px;align-items:start}
@media (max-width:1000px){.ra-g{grid-template-columns:minmax(0,1fr)}}
.ra-s{display:grid;gap:8px;max-height:520px;overflow:auto;padding:2px}
.ra-p{display:flex;gap:11px;align-items:center;width:100%;text-align:left;background:#fff;border:1.5px solid var(--line);border-radius:14px;padding:10px 12px;cursor:pointer;transition:transform .15s,border-color .2s}
.ra-p:hover{transform:translateX(3px)}
.ra-p.on{border-color:var(--ac);background:var(--soft);box-shadow:0 12px 20px -16px rgba(var(--glow),.9)}
.ra-a{width:38px;height:38px;border-radius:12px;color:#fff;display:flex;align-items:center;justify-content:center;font:800 16px 'Sora',sans-serif;flex:none}
.ra-p b{display:block;font-size:14.5px}
.ra-p small{color:var(--mute);font-size:12.5px;display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ra-f{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px}
.ra-c{border:1.5px solid var(--line);background:#fff;color:var(--ink);font:700 13px 'Manrope',sans-serif;padding:6px 13px;border-radius:99px;cursor:pointer}
.ra-c.on{background:var(--dk);color:#fff;border-color:var(--dk)}
.ra-bar{position:sticky;bottom:14px;z-index:6;display:flex;gap:12px;align-items:center;flex-wrap:wrap;background:var(--dk);color:#fff;border-radius:20px;padding:12px 16px 12px 20px;box-shadow:0 26px 40px -18px rgba(0,0,0,.6);animation:hz-up .35s both}
.ra-bar b{font:800 15px 'Sora',sans-serif}
.ra-bar input{flex:1;min-width:180px;height:42px;border-radius:12px;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.1);color:#fff;padding:0 14px;font:500 14px 'Manrope',sans-serif;outline:none}
.ra-bar input::placeholder{color:rgba(255,255,255,.55)}
.ra-bar button{height:42px;padding:0 22px;border:0;border-radius:12px;background:var(--acl);color:var(--dk);font:800 14px 'Manrope',sans-serif;cursor:pointer}
.ra-bar button:disabled{opacity:.5}
.ra-of{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:12px}
.ra-o{display:flex;gap:11px;align-items:center;background:#fff;border:1px solid var(--line);border-radius:16px;padding:12px 14px}
.ra-o b{display:block;font-size:14.5px}
.ra-o small{color:var(--mute);font-size:12.5px}
.ra-t{position:fixed;left:50%;bottom:28px;transform:translateX(-50%);background:var(--dk);color:#fff;font-weight:700;padding:12px 22px;border-radius:99px;z-index:95}
`;

export default function RoomAllotmentPro() {
  const { token } = useAuth();
  const api = useApi(token);
  const [students, setStudents] = useState(null);
  const [rooms, setRooms] = useState(null);
  const [offers, setOffers] = useState([]);
  const [err, setErr] = useState("");
  const [sq, setSq] = useState("");
  const [stu, setStu] = useState(null);
  const [room, setRoom] = useState(null);
  const [note, setNote] = useState("");
  const [fl, setFl] = useState("all");
  const [ft, setFt] = useState("all");
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState("");
  const say = (m) => { setToast(m); setTimeout(() => setToast(""), 2800); };

  const load = useCallback(async () => {
    const [a, b, c] = await Promise.all([api("/api/room-invites/eligible-students"), api("/api/rooms"), api("/api/room-invites")]);
    setStudents(a.ok ? list(a.data) : []);
    if (b.ok && Array.isArray(b.data)) setRooms(b.data); else setErr((b.data && b.data.message) || "Could not load rooms");
    setOffers(c.ok ? list(c.data) : []);
  }, [api]);
  useEffect(() => { load(); }, [load]);

  const send = async () => {
    if (!stu || !room) return;
    setBusy(true);
    const r = await api("/api/room-invites", "POST", { studentId: stu._id, roomId: room._id, wardenNote: note });
    setBusy(false);
    if (r.ok) { say("Offer sent to " + stu.name); setStu(null); setRoom(null); setNote(""); load(); } else say((r.data && r.data.message) || "Could not send the offer");
  };

  const all = rooms || [];
  const floors = Array.from(new Set(all.map((r) => r.floor))).sort((a, b) => a - b);
  const shown = all.filter((r) => (fl === "all" || String(r.floor) === String(fl)) && (ft === "all" || r.type === ft));
  const sl = (students || []).filter((s) => !sq.trim() || ((s.name || "") + " " + (s.email || "")).toLowerCase().includes(sq.trim().toLowerCase()));

  return (
    <HzShell title="Room allotment">
      <style>{CSS}</style>
      <Head kicker="Warden" em={"\u{1F5DD}\uFE0F"} title="Room allotment" sub="Pick a student, pick a room on the hostel map, and send the offer." />
      {err && <div className="hz-err">{err}</div>}
      {(!students || !rooms) && !err && <div className="hz-sk" style={{ height: 300 }} />}

      {students && rooms && (
        <>
          <div className="ra-g">
            <div className="hz-card" style={{ animation: "none" }}>
              <p className="hz-h">1. Pick a student</p>
              <p className="hz-sub" style={{ marginBottom: 10 }}>{students.length} waiting for a room</p>
              <SearchBox value={sq} onChange={setSq} placeholder="Search" />
              <div className="ra-s" style={{ marginTop: 12 }}>
                {sl.length === 0 && <p className="hz-empty">No student is waiting for a room.</p>}
                {sl.map((s, i) => (
                  <button type="button" key={s._id} className={"ra-p" + (stu && stu._id === s._id ? " on" : "")} onClick={() => setStu(s)}>
                    <span className="ra-a" style={{ background: AV[i % AV.length] }}>{(s.name || "?").charAt(0).toUpperCase()}</span>
                    <span style={{ minWidth: 0 }}><b>{s.name}</b><small>{s.email}</small></span>
                  </button>
                ))}
              </div>
            </div>
            <div className="hz-card" style={{ animation: "none" }}>
              <p className="hz-h">2. Pick a room</p>
              <p className="hz-sub" style={{ marginBottom: 10 }}>Rooms that are full are dimmed.</p>
              <div className="ra-f">
                <button type="button" className={"ra-c" + (fl === "all" ? " on" : "")} onClick={() => setFl("all")}>All floors</button>
                {floors.map((f) => <button type="button" key={f} className={"ra-c" + (String(fl) === String(f) ? " on" : "")} onClick={() => setFl(f)}>{f === 0 ? "Ground" : "Floor " + f}</button>)}
                <span style={{ width: 1, height: 22, background: "var(--line)" }} />
                <button type="button" className={"ra-c" + (ft === "all" ? " on" : "")} onClick={() => setFt("all")}>Any type</button>
                {TYPES.map((t) => <button type="button" key={t[0]} className={"ra-c" + (ft === t[0] ? " on" : "")} onClick={() => setFt(t[0])}>{t[1]}</button>)}
              </div>
              <RoomMap rooms={shown} mode="student" selectedId={room && room._id} disabled={(r) => (r.occupied || 0) >= (r.capacity || 1)} onPick={setRoom} />
            </div>
          </div>

          {(stu || room) && (
            <div className="ra-bar">
              <b>{stu ? stu.name : "Pick a student"} {"\u2192"} {room ? "Room " + room.roomNumber + " (" + inr(room.rent) + ")" : "pick a room"}</b>
              <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Note for the student (optional)" />
              <button type="button" disabled={!stu || !room || busy} onClick={send}>{busy ? "Sending..." : "Send offer"}</button>
            </div>
          )}

          <div>
            <p className="hz-h" style={{ marginBottom: 10 }}>Offers sent</p>
            {offers.length === 0 ? <p className="hz-sub">No offers yet.</p> : (
              <div className="ra-of">
                {offers.slice(0, 18).map((o) => {
                  const st = OS[o.status] || OS.pending;
                  return (
                    <div className="ra-o" key={o._id}>
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <b>{(o.student && o.student.name) || "Student"}</b>
                        <small>{o.room ? "Room " + o.room.roomNumber + " | " + inr(o.room.rent) : "Room removed"} | {ago(o.createdAt)}</small>
                      </div>
                      <Badge color={st[0]}>{st[1]}</Badge>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </>
      )}
      {toast && <div className="ra-t">{toast}</div>}
    </HzShell>
  );
}
