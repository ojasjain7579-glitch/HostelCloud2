import { useState, useEffect, useMemo } from "react";
import Layout from "../../components/common/Layout";
import { useAuth } from "../../context/AuthContext";
import { MdSearch, MdSend, MdCheck, MdPeople, MdMeetingRoom, MdPending, MdCheckCircle, MdCancel, MdBed, MdSwapHoriz, MdLayers } from "react-icons/md";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";
const INK = "#0F1F1C";
const RS = "\u20B9";
const HEAD = { fontFamily: "'Sora','Plus Jakarta Sans',sans-serif", letterSpacing: "-0.03em" };
const BADGE = { pending: { bg: "#FFF3CC", c: "#946200", t: "Pending", i: <MdPending /> }, accepted: { bg: "#DDF7EC", c: "#0B8A63", t: "Accepted", i: <MdCheckCircle /> }, declined: { bg: "#FFE5DC", c: "#D9421A", t: "Declined", i: <MdCancel /> } };
const COLORS = ["#12B886", "#F59F00", "#FF6A3D", "#228BE6", "#7950F2", "#E64980"];
const hue = (id) => COLORS[String(id).split("").reduce((s, c) => s + c.charCodeAt(0), 0) % COLORS.length];

function Num({ to }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    let raf; const t0 = performance.now();
    const tick = (t) => { const p = Math.min(1, (t - t0) / 900); setV(Math.round((Number(to) || 0) * (1 - Math.pow(1 - p, 3)))); if (p < 1) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to]);
  return <span>{v}</span>;
}

function RoomAllotment() {
  const { token } = useAuth();
  const auth = { Authorization: "Bearer " + token };
  const [students, setStudents] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [invites, setInvites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(null);
  const [room, setRoom] = useState(null);
  const [note, setNote] = useState("");
  const [sending, setSending] = useState(false);
  const [f, setF] = useState("all");
  const say = (m) => { setToast(m); setTimeout(() => setToast(""), 2600); };

  const get = async (u) => { try { const r = await fetch(API + u, { headers: auth, cache: "no-store" }); const j = await r.json().catch(() => null); return r.ok ? j : null; } catch (e) { return null; } };
  const load = async () => {
    const [a, b, c] = await Promise.all([get("/api/room-invites/eligible-students"), get("/api/rooms"), get("/api/room-invites")]);
    if (!a && !b) setError("Could not load data.");
    setStudents(Array.isArray(a) ? a : []); setRooms(Array.isArray(b) ? b : []); setInvites(Array.isArray(c) ? c : []);
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const send = async () => {
    setError("");
    if (!sel || !room) return setError("Choose a student and a room first.");
    setSending(true);
    try {
      const r = await fetch(API + "/api/room-invites", { method: "POST", headers: { "Content-Type": "application/json", ...auth }, body: JSON.stringify({ studentId: sel._id, roomId: room._id, wardenNote: note }) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.message || "Could not send offer");
      say("Offer sent to " + sel.name); setSel(null); setRoom(null); setNote(""); load();
    } catch (e) { setError(e.message); }
    setSending(false);
  };

  const free = (r) => Math.max(0, (r.capacity || 0) - (r.occupied || 0));
  const freeBeds = rooms.reduce((s, r) => s + free(r), 0);
  const cnt = (k) => invites.filter((i) => i.status === k).length;
  const stList = useMemo(() => students.filter((s) => !q.trim() || (s.name + " " + s.email + " " + (s.roomNumber || "")).toLowerCase().includes(q.trim().toLowerCase())), [students, q]);
  const roomList = rooms.filter((r) => free(r) > 0 && (!sel || String(r.roomNumber) !== String(sel.roomNumber)));
  const shown = invites.filter((i) => f === "all" || i.status === f);
  const tiles = [["Students", students.length, <MdPeople />, "#7DF9C1"], ["Free beds", freeBeds, <MdBed />, "#FFC93C"], ["Pending offers", cnt("pending"), <MdPending />, "#FF8A5C"], ["Accepted", cnt("accepted"), <MdCheckCircle />, "#6CC4FF"]];

  return (
    <Layout title="Room Allotment">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
        .ra{font-family:'Plus Jakarta Sans',system-ui,sans-serif;color:${INK}}
        @keyframes raIn{from{opacity:0;transform:translateY(24px) scale(.97)}to{opacity:1;transform:none}}
        @keyframes raAur{0%,100%{transform:translate(0,0) scale(1)}50%{transform:translate(36px,-24px) scale(1.15)}}
        @keyframes raGrad{0%{background-position:0% 50%}100%{background-position:200% 50%}}
        @keyframes raToast{from{opacity:0;transform:translate(-50%,16px)}to{opacity:1;transform:translate(-50%,0)}}
        .ra-in{animation:raIn .6s cubic-bezier(.2,.8,.2,1) both}
        .ra-aur{animation:raAur 12s ease-in-out infinite}
        .ra-title{background:linear-gradient(90deg,#7DF9C1,#FFC93C,#FF8A5C,#7DF9C1);background-size:200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:raGrad 6s linear infinite}
        .ra-card{background:#fff;border:2px solid ${INK};border-radius:22px;box-shadow:5px 5px 0 ${INK}}
        .ra-pick{transition:transform .15s,box-shadow .15s,background .15s}.ra-pick:hover{transform:translateY(-2px)}
        .ra-btn{transition:transform .15s}.ra-btn:hover{transform:translateY(-2px)}.ra-btn:active{transform:scale(.97)}
        @media (prefers-reduced-motion: reduce){.ra-in,.ra-aur,.ra-title{animation:none}.ra-pick,.ra-btn{transition:none}}
      `}</style>
      <div className="ra space-y-6">
        <div className="relative overflow-hidden rounded-3xl p-6 md:p-8 text-white" style={{ background: "linear-gradient(135deg,#0F1F1C 0%,#16302B 60%,#1B3D35 100%)", border: "3px solid " + INK, boxShadow: "6px 6px 0 #7DF9C1" }}>
          <span className="ra-aur absolute -top-24 -right-16 w-80 h-80 rounded-full" style={{ background: "radial-gradient(circle,rgba(125,249,193,.35),transparent 65%)" }} />
          <span className="ra-aur absolute -bottom-28 left-1/3 w-72 h-72 rounded-full" style={{ background: "radial-gradient(circle,rgba(255,201,60,.22),transparent 65%)", animationDelay: "-5s" }} />
          <div className="relative">
            <p className="text-xs font-bold tracking-[0.2em] uppercase" style={{ color: "#7DF9C1" }}>Warden panel</p>
            <h2 className="ra-title text-4xl md:text-5xl font-extrabold mt-1" style={HEAD}>Room allotment</h2>
            <p className="text-sm mt-1" style={{ color: "#B9CBC3" }}>Offer a room to any student. If they already have one, accepting moves them and frees the old bed.</p>
          </div>
          <div className="relative mt-6 grid grid-cols-2 lg:grid-cols-4 gap-4">
            {tiles.map(([l, v, ic, c], i) => (
              <div key={l} className="ra-in rounded-2xl p-4 flex items-center gap-3" style={{ background: "rgba(255,255,255,.08)", border: "1px solid rgba(255,255,255,.18)", animationDelay: i * 80 + "ms" }}>
                <span className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl" style={{ background: c, color: INK }}>{ic}</span>
                <div><p className="text-3xl font-extrabold leading-none" style={HEAD}><Num to={v} /></p><p className="text-xs font-semibold mt-1" style={{ color: "#B9CBC3" }}>{l}</p></div>
              </div>
            ))}
          </div>
        </div>

        {error && <div className="rounded-xl px-4 py-3 text-sm font-bold bg-white" style={{ border: "2px solid #FF6A3D", color: "#D9421A" }}>{error}</div>}

        <div className="grid lg:grid-cols-5 gap-6">
          <div className="ra-card ra-in p-5 lg:col-span-3 space-y-5">
            <h3 className="font-extrabold text-xl" style={HEAD}>Make an offer</h3>
            <div>
              <p className="text-xs font-extrabold tracking-widest uppercase mb-2" style={{ color: "#6B7B73" }}>1. Choose a student</p>
              <div className="relative mb-2"><MdSearch className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "#6B7B73" }} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search students" className="w-full rounded-xl pl-9 pr-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#7DF9C1]" style={{ background: "#F6F8F5", border: "1.5px solid #D9E2DB" }} /></div>
              <div className="grid sm:grid-cols-2 gap-2 overflow-y-auto" style={{ maxHeight: 230 }}>
                {loading ? <p className="text-sm" style={{ color: "#6B7B73" }}>Loading...</p> : stList.length === 0 ? <p className="text-sm" style={{ color: "#6B7B73" }}>No students found.</p> : stList.map((s) => {
                  const on = sel && sel._id === s._id, c = hue(s._id);
                  return (
                    <button key={s._id} onClick={() => setSel(on ? null : s)} className="ra-pick text-left flex items-center gap-3 rounded-xl px-3 py-2.5" style={{ background: on ? c + "22" : "#fff", border: "2px solid " + (on ? c : "#E3E9E4"), boxShadow: on ? "3px 3px 0 " + c : "none" }}>
                      <span className="w-9 h-9 rounded-full flex items-center justify-center font-extrabold text-white flex-shrink-0" style={{ background: c }}>{s.name && s.name.charAt(0).toUpperCase()}</span>
                      <span className="min-w-0"><span className="block text-sm font-extrabold truncate">{s.name}</span><span className="block text-[11px] truncate" style={{ color: "#6B7B73" }}>{s.roomNumber ? "Room " + s.roomNumber : "No room yet"}</span></span>
                    </button>
                  );
                })}
              </div>
            </div>
            <div>
              <p className="text-xs font-extrabold tracking-widest uppercase mb-2" style={{ color: "#6B7B73" }}>2. Choose a room {sel && sel.roomNumber ? "(change from Room " + sel.roomNumber + ")" : ""}</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 overflow-y-auto" style={{ maxHeight: 230 }}>
                {roomList.length === 0 ? <p className="text-sm col-span-full" style={{ color: "#6B7B73" }}>No rooms with a free bed.</p> : roomList.map((r) => {
                  const on = room && room._id === r._id;
                  return (
                    <button key={r._id} onClick={() => setRoom(on ? null : r)} className="ra-pick text-left rounded-xl p-3" style={{ background: on ? "#DDF7EC" : "#fff", border: "2px solid " + (on ? "#12B886" : "#E3E9E4"), boxShadow: on ? "3px 3px 0 #12B886" : "none" }}>
                      <span className="flex items-center justify-between"><span className="font-extrabold flex items-center gap-1"><MdMeetingRoom /> {r.roomNumber}</span><span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full text-white" style={{ background: "#12B886" }}>{free(r)} free</span></span>
                      <span className="block text-[11px] capitalize mt-1" style={{ color: "#6B7B73" }}><MdLayers className="inline" /> Floor {r.floor} {"\u00B7"} {r.type}</span>
                      <span className="block text-sm font-extrabold mt-0.5">{RS}{Number(r.rent || 0).toLocaleString("en-IN")}<span className="text-[10px] font-bold" style={{ color: "#6B7B73" }}>/mo</span></span>
                    </button>
                  );
                })}
              </div>
            </div>
            <div>
              <p className="text-xs font-extrabold tracking-widest uppercase mb-2" style={{ color: "#6B7B73" }}>3. Note (optional)</p>
              <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Message for the student" className="w-full rounded-xl px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#7DF9C1]" style={{ background: "#F6F8F5", border: "1.5px solid #D9E2DB" }} />
            </div>
            {sel && room && <p className="text-sm font-bold rounded-xl px-4 py-3 flex items-center gap-2" style={{ background: "#FFF3CC" }}><MdSwapHoriz className="text-xl" /> {sel.name} {sel.roomNumber ? "moves from Room " + sel.roomNumber + " to" : "gets"} Room {room.roomNumber}</p>}
            <button onClick={send} disabled={sending || !sel || !room} className="ra-btn w-full font-extrabold py-3 rounded-full flex items-center justify-center gap-2 disabled:opacity-50" style={{ background: "#7DF9C1", border: "3px solid " + INK, boxShadow: "3px 3px 0 " + INK }}>{sending ? "Sending..." : <><MdSend /> Send offer</>}</button>
          </div>

          <div className="ra-card ra-in p-5 lg:col-span-2" style={{ animationDelay: "90ms" }}>
            <h3 className="font-extrabold text-xl mb-3" style={HEAD}>Offers</h3>
            <div className="flex gap-2 flex-wrap mb-3">
              {["all", "pending", "accepted", "declined"].map((k) => <button key={k} onClick={() => setF(k)} className="ra-btn px-3 py-1.5 rounded-full text-xs font-bold capitalize" style={f === k ? { background: INK, color: "#7DF9C1" } : { background: "#fff", border: "1.5px solid #D9E2DB" }}>{k}</button>)}
            </div>
            <div className="space-y-2.5 overflow-y-auto" style={{ maxHeight: 560 }}>
              {shown.length === 0 ? <p className="text-sm py-8 text-center" style={{ color: "#6B7B73" }}>No offers here yet.</p> : shown.map((i) => {
                const b = BADGE[i.status] || BADGE.pending;
                return (
                  <div key={i._id} className="rounded-2xl p-3" style={{ background: "#F6F8F5", border: "1.5px solid #E3E9E4" }}>
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0"><p className="font-extrabold truncate">{(i.student && i.student.name) || "Student"}</p><p className="text-xs" style={{ color: "#6B7B73" }}>{i.student && i.student.roomNumber ? "Room " + i.student.roomNumber + " " : ""}{"\u2192"} Room {i.room && i.room.roomNumber}</p></div>
                      <span className="inline-flex items-center gap-1 text-[11px] font-extrabold px-2.5 py-1 rounded-full flex-shrink-0" style={{ background: b.bg, color: b.c }}>{b.i} {b.t}</span>
                    </div>
                    {i.wardenNote && <p className="text-xs mt-1.5" style={{ color: "#4B635B" }}>{i.wardenNote}</p>}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
      {toast && <div className="fixed bottom-6 left-1/2 z-[80] px-5 py-3 rounded-full font-bold text-sm" style={{ background: INK, color: "#7DF9C1", animation: "raToast .3s ease both", boxShadow: "0 10px 30px rgba(0,0,0,.3)" }}><MdCheck className="inline mr-1" />{toast}</div>}
    </Layout>
  );
}

export default RoomAllotment;
