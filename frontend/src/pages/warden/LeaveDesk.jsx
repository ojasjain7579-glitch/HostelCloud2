import { useState, useEffect, useMemo } from "react";
import Layout from "../../components/common/Layout";
import { useAuth } from "../../context/AuthContext";
import { HcCss, Hero, Toast, B, Tabs, Pager, Pill, call, fmtD, inr, RS, INK, HEAD, HBar } from "../../components/hc/HcKit";
import { barPattern } from "../../utils/receipt";
import { MdExitToApp, MdPending, MdLogin, MdGavel, MdInbox, MdQrCodeScanner, MdPayments, MdTune, MdInsights, MdCheck, MdClose } from "react-icons/md";

const flat = (rooms) => { const o = []; (Array.isArray(rooms) ? rooms : []).forEach((r) => (r.students || []).forEach((s) => o.push({ ...s, roomNumber: r.roomNumber }))); return o; };

export default function LeaveDesk() {
  const { token } = useAuth();
  const api = useMemo(() => call(token), [token]);
  const [tab, setTab] = useState("requests");
  const [st, setSt] = useState("pending");
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ items: [], pages: 1, counts: { pending: 0, out: 0 } });
  const [outList, setOutList] = useState([]);
  const [code, setCode] = useState("");
  const [pass, setPass] = useState(null);
  const [fines, setFines] = useState({ items: [], pages: 1 });
  const [fPage, setFPage] = useState(1);
  const [rules, setRules] = useState(null);
  const [rep, setRep] = useState(null);
  const [students, setStudents] = useState([]);
  const [un, setUn] = useState({ studentId: "", note: "" });
  const [note, setNote] = useState({});
  const [toast, setToast] = useState("");
  const [busy, setBusy] = useState("");
  const [err, setErr] = useState("");
  const say = (m) => { setToast(m); setTimeout(() => setToast(""), 2600); };

  const load = async () => { const r = await api("/api/leave?status=" + st + "&page=" + page + "&limit=15"); if (r.ok) setData(r.data); else setErr(r.data.message || "Could not load"); };
  const loadOut = async () => { const r = await api("/api/leave?status=out&limit=100"); if (r.ok) setOutList(r.data.items); };
  useEffect(() => { load(); }, [st, page]);
  useEffect(() => { loadOut(); api("/api/leave/rules").then((r) => r.ok && setRules(r.data)); }, []);
  useEffect(() => {
    if (tab === "fines") api("/api/leave/fines?page=" + fPage + "&limit=15").then((r) => r.ok && setFines(r.data));
    if (tab === "report") api("/api/leave/report").then((r) => r.ok && setRep(r.data));
    if (tab === "gate" && !students.length) api("/api/rooms/students-full").then(async (r) => { if (r.ok) setStudents(flat(r.data)); else { const r2 = await api("/api/rooms/allotted-students"); if (r2.ok) setStudents(flat(r2.data)); } });
  }, [tab, fPage]);

  const decide = async (id, action) => { setBusy(id); const r = await api("/api/leave/" + id + "/decide", "PUT", { action, wardenNote: note[id] || "" }); say(r.ok ? (action === "approve" ? "Approved, gate pass created" : "Rejected") : r.data.message || "Failed"); setBusy(""); load(); };
  const verify = async () => { setErr(""); setPass(null); const r = await api("/api/leave/verify/" + encodeURIComponent(code.trim())); if (r.ok) setPass(r.data); else setErr(r.data.message || "Pass not found"); };
  const gate = async (id, what) => {
    setBusy(id); const r = await api("/api/leave/" + id + "/" + what, "POST");
    if (r.ok) { say(what === "exit" ? "Exit marked" : r.data.fine ? "Returned late. Fine Rs. " + r.data.fine.amount + " created" : "Return marked"); setPass(null); setCode(""); load(); loadOut(); } else setErr(r.data.message || "Failed");
    setBusy("");
  };
  const unauth = async () => {
    setErr(""); if (!un.studentId) return setErr("Choose a student first");
    const r = await api("/api/leave/unauthorized", "POST", un);
    if (r.ok) { say("Fine of Rs. " + r.data.amount + " created"); setUn({ studentId: "", note: "" }); } else setErr(r.data.message || "Failed");
  };
  const waive = async (id) => { const r = await api("/api/leave/fines/" + id + "/waive", "PUT"); say(r.ok ? "Fine waived" : r.data.message || "Failed"); api("/api/leave/fines?page=" + fPage + "&limit=15").then((x) => x.ok && setFines(x.data)); };
  const saveRules = async () => { const r = await api("/api/leave/rules", "PUT", rules); if (r.ok) say("Rules saved"); else setErr(r.data.message || "Failed"); };
  const s = rep && rep.summary;

  return (
    <Layout title="Leave and Gate">
      <HcCss />
      <div className="hk space-y-6">
        <Hero kicker="Warden panel" title="Leave and gate desk" sub="Approve leave, verify gate passes, mark exit and return, and handle fines for leaving without a pass." tiles={[["Pending leave", data.counts.pending, <MdPending />, "#FFC93C"], ["Out right now", data.counts.out, <MdExitToApp />, "#6CC4FF"], ["Fines unpaid", s ? s.finesUnpaid : 0, <MdGavel />, "#FF8A5C", RS], ["Total fines", s ? s.finesCount : 0, <MdPayments />, "#7DF9C1"]]} />
        <Tabs value={tab} onChange={setTab} tabs={[["requests", "Requests", <MdInbox />], ["gate", "Gate desk", <MdQrCodeScanner />], ["fines", "Fines", <MdGavel />], ["rules", "Rules", <MdTune />], ["report", "Report", <MdInsights />]]} />
        {err && <div className="rounded-xl px-4 py-3 text-sm font-bold bg-white flex justify-between" style={{ border: "2px solid #FF6A3D", color: "#D9421A" }}>{err}<button onClick={() => setErr("")}><MdClose /></button></div>}

        {tab === "requests" && (
          <div className="hk-card p-5 space-y-4">
            <div className="flex gap-2 flex-wrap">{["pending", "approved", "out", "completed", "rejected", "all"].map((k) => <button key={k} onClick={() => { setSt(k); setPage(1); }} className="hk-btn px-4 py-2 rounded-full text-sm font-bold capitalize" style={st === k ? { background: INK, color: "#7DF9C1" } : { background: "#fff", border: "1.5px solid #D9E2DB" }}>{k}</button>)}</div>
            {data.items.length === 0 ? <p className="text-center py-10 text-sm" style={{ color: "#6B7B73" }}>No leave requests here.</p> : data.items.map((x) => (
              <div key={x._id} className="rounded-2xl p-4" style={{ background: "#F6F8F5", border: "1.5px solid #E3E9E4" }}>
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div>
                    <p className="font-extrabold">{(x.student && x.student.name) || "Student"} <span className="text-xs font-bold" style={{ color: "#6B7B73" }}>Room {x.roomNumber}</span></p>
                    <p className="text-sm font-bold">{fmtD(x.fromDate)} to {fmtD(x.toDate)}{x.destination ? " | " + x.destination : ""}</p>
                    <p className="text-sm mt-1">{x.reason}</p>
                    <p className="text-xs mt-1" style={{ color: "#6B7B73" }}>Contact: {x.contactPhone || (x.student && x.student.phone) || "-"}{x.student && x.student.parentPhone ? " | Parents: " + x.student.parentPhone : ""}</p>
                    {x.passCode && <p className="text-xs font-mono font-bold mt-1">Pass {x.passCode}</p>}
                  </div>
                  <Pill s={x.status} />
                </div>
                {x.status === "pending" && (
                  <div className="mt-3 flex gap-2 flex-wrap items-center">
                    <input className="hk-inp flex-1 min-w-[180px]" placeholder="Note (optional)" value={note[x._id] || ""} onChange={(e) => setNote({ ...note, [x._id]: e.target.value })} />
                    <B onClick={() => decide(x._id, "approve")} disabled={busy === x._id}><MdCheck /> Approve</B>
                    <B c="#FF9A7A" onClick={() => decide(x._id, "reject")} disabled={busy === x._id}><MdClose /> Reject</B>
                  </div>
                )}
              </div>
            ))}
            <Pager page={page} pages={data.pages} setPage={setPage} />
          </div>
        )}

        {tab === "gate" && (
          <div className="grid lg:grid-cols-2 gap-6">
            <div className="hk-card p-5 space-y-4">
              <h3 className="font-extrabold text-xl" style={HEAD}>Verify gate pass</h3>
              <div className="flex gap-2"><input className="hk-inp font-mono uppercase" placeholder="Enter pass code, e.g. GP3F9A21C0" value={code} onChange={(e) => setCode(e.target.value)} onKeyDown={(e) => e.key === "Enter" && verify()} /><B onClick={verify} disabled={!code.trim()}>Verify</B></div>
              {pass && (
                <div className="rounded-2xl p-4" style={{ background: pass.state === "valid" || pass.status === "out" ? "#DDF7EC" : "#FFE5DC", border: "2px solid " + INK }}>
                  <p className="font-extrabold text-lg">{pass.student && pass.student.name} <span className="text-sm">Room {pass.roomNumber}</span></p>
                  <p className="text-sm font-bold">{fmtD(pass.fromDate)} to {fmtD(pass.toDate)} | {pass.destination || "-"}</p>
                  <p className="text-sm">{pass.reason}</p>
                  <p className="text-sm font-extrabold mt-2">Status: {pass.status === "out" ? "Currently out" : pass.state.replace("_", " ")}</p>
                  <div className="mt-3 flex gap-2">
                    {pass.status === "approved" && pass.state === "valid" && <B onClick={() => gate(pass._id, "exit")} disabled={busy === pass._id}><MdExitToApp /> Mark exit</B>}
                    {pass.status === "out" && <B c="#6CC4FF" onClick={() => gate(pass._id, "return")} disabled={busy === pass._id}><MdLogin /> Mark return</B>}
                  </div>
                </div>
              )}
              <h3 className="font-extrabold text-lg pt-3" style={HEAD}>Out right now ({outList.length})</h3>
              {outList.length === 0 ? <p className="text-sm" style={{ color: "#6B7B73" }}>Nobody is out.</p> : outList.map((x) => (
                <div key={x._id} className="flex items-center justify-between gap-2 rounded-xl p-3" style={{ background: "#F6F8F5" }}>
                  <div><p className="font-extrabold text-sm">{x.student && x.student.name} <span className="text-xs">Room {x.roomNumber}</span></p><p className="text-xs" style={{ color: "#6B7B73" }}>Back by {fmtD(x.toDate)}</p></div>
                  <B c="#6CC4FF" onClick={() => gate(x._id, "return")} disabled={busy === x._id}>Return</B>
                </div>
              ))}
            </div>
            <div className="hk-card p-5 space-y-4">
              <h3 className="font-extrabold text-xl" style={HEAD}>Left without a pass</h3>
              <p className="text-sm" style={{ color: "#6B7B73" }}>Use this when a student leaves the hostel without an approved leave. A fine of Rs. {rules ? rules.unauthorizedFine : 500} is created.</p>
              <select className="hk-inp" value={un.studentId} onChange={(e) => setUn({ ...un, studentId: e.target.value })}>
                <option value="">Choose student</option>
                {students.map((s) => <option key={s._id} value={s._id}>{s.name} (Room {s.roomNumber})</option>)}
              </select>
              <input className="hk-inp" placeholder="Note (optional)" value={un.note} onChange={(e) => setUn({ ...un, note: e.target.value })} />
              <B c="#FF6A3D" full onClick={unauth}><MdGavel /> Create fine</B>
            </div>
          </div>
        )}

        {tab === "fines" && (
          <div className="hk-card p-5 space-y-3">
            {fines.items.length === 0 ? <p className="text-center py-10 text-sm" style={{ color: "#6B7B73" }}>No fines yet.</p> : fines.items.map((f) => (
              <div key={f._id} className="flex items-center justify-between gap-3 flex-wrap rounded-2xl p-3" style={{ background: "#F6F8F5", border: "1.5px solid #E3E9E4" }}>
                <div><p className="font-extrabold">{(f.student && f.student.name) || "Student"} <span className="text-xs">Room {f.roomNumber}</span></p><p className="text-xs" style={{ color: "#6B7B73" }}>{String(f.type).replace("_", " ")} | {f.reason} | {fmtD(f.createdAt)}</p></div>
                <div className="flex items-center gap-2"><span className="font-extrabold">{RS}{inr(f.amount)}</span><Pill s={f.status} />{f.status === "unpaid" && <B c="#FFC93C" onClick={() => waive(f._id)}>Waive</B>}</div>
              </div>
            ))}
            <Pager page={fPage} pages={fines.pages} setPage={setFPage} />
          </div>
        )}

        {tab === "rules" && rules && (
          <div className="hk-card p-6 space-y-4 max-w-xl">
            <h3 className="font-extrabold text-xl" style={HEAD}>Leave and fine rules</h3>
            {[["unauthorizedFine", "Fine for leaving without a pass (Rs.)"], ["lateReturnFinePerDay", "Late return fine per day (Rs.)"], ["maxDays", "Maximum leave days at a time"]].map(([k, l]) => (
              <div key={k}><label className="block text-sm font-bold mb-1">{l}</label><input type="number" min="0" className="hk-inp" value={rules[k]} onChange={(e) => setRules({ ...rules, [k]: e.target.value })} /></div>
            ))}
            <B full onClick={saveRules}>Save rules</B>
          </div>
        )}

        {tab === "report" && (
          <div className="hk-card p-6 space-y-2">
            {!s ? <p>Loading...</p> : <>
              <h3 className="font-extrabold text-xl mb-2" style={HEAD}>Leave report</h3>
              {[["Pending", s.pending, "#F59F00"], ["Approved", s.approved, "#12B886"], ["Out now", s.out, "#228BE6"], ["Completed", s.completed, "#7950F2"], ["Rejected", s.rejected, "#FF6A3D"]].map(([l, v, c]) => <HBar key={l} label={l} value={v} max={Math.max(1, s.pending, s.approved, s.out, s.completed, s.rejected)} color={c} />)}
              <h3 className="font-extrabold text-lg pt-4" style={HEAD}>Requests per month</h3>
              {rep.monthly.map((m) => <HBar key={m.key} label={m.label} value={m.leaves} max={Math.max(1, ...rep.monthly.map((x) => x.leaves))} color="#E64980" />)}
              <p className="text-sm font-bold pt-3">Fines: {RS}{inr(s.finesPaid)} collected, {RS}{inr(s.finesUnpaid)} unpaid</p>
            </>}
          </div>
        )}
      </div>
      <Toast msg={toast} />
    </Layout>
  );
}
