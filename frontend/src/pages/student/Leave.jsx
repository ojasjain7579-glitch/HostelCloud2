import { useState, useEffect, useMemo } from "react";
import Layout from "../../components/common/Layout";
import { useAuth } from "../../context/AuthContext";
import { HcCss, Hero, Toast, B, Pill, call, fmtD, inr, RS, INK, HEAD } from "../../components/hc/HcKit";
import { barPattern, stampSpec } from "../../utils/receipt";
import { MdExitToApp, MdPending, MdGavel, MdSend, MdPrint, MdVerifiedUser } from "react-icons/md";

const today = () => new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10);

﻿function Pass({ lv, name, hostel, onPrint, printing }) {
  const spec = stampSpec(hostel);
  const uid = "gp" + String(lv._id).slice(-6);
  const bars = barPattern(lv.passCode || "HC");
  let bx = 0; const rects = [];
  bars.forEach((w, i) => { const bw = w * 1.5; const px = bx; bx += bw + 1.1; if (i % 2 === 0 && px + bw < 190) rects.push(<rect key={i} x={px} y="0" width={bw} height="34" fill={INK} />); });
  const nm = String(hostel).toUpperCase().slice(0, 24);
  const days = Math.max(1, Math.round((new Date(lv.toDate) - new Date(lv.fromDate)) / 86400000) + 1);
  const stamped = fmtD(lv.approvedAt || lv.updatedAt);
  const out = lv.status === "out";
  const lab = { fontSize: 10, letterSpacing: "0.18em", color: "#6B7B73", fontWeight: 600 };
  return (
    <div className={(printing ? "gp-print " : "") + "hk-in relative rounded-3xl overflow-hidden bg-white"} style={{ border: "3px solid " + INK, boxShadow: "6px 6px 0 " + spec.hex }}>
      <style>{"@keyframes gpStamp{0%{opacity:0;transform:rotate(14deg) scale(2.4)}60%{opacity:1;transform:rotate(-10deg) scale(.92)}100%{opacity:.92;transform:rotate(-10deg) scale(1)}}.gp-stamp{animation:gpStamp .7s .35s cubic-bezier(.2,.8,.2,1) both}@media (prefers-reduced-motion: reduce){.gp-stamp{animation:none;opacity:.92;transform:rotate(-10deg)}}"}</style>
      <div className="flex items-center justify-between px-5 py-3 text-white" style={{ background: "linear-gradient(115deg,#0F1F1C,#1B3D35)" }}>
        <div className="flex items-center gap-2.5">
          <svg width="30" height="30" viewBox="0 0 44 44"><rect width="44" height="44" rx="12" fill="#7DF9C1" /><path d="M12 22 L22 13 L32 22 V32 H25 V25 H19 V32 H12 Z" fill="#0F1F1C" /></svg>
          <div><p className="font-extrabold leading-none" style={HEAD}>HostelCloud</p><p className="text-[10px] tracking-[0.2em]" style={{ color: "#7DF9C1" }}>GATE PASS</p></div>
        </div>
        <span className="text-[11px] font-extrabold px-3 py-1 rounded-full" style={{ background: out ? "#6CC4FF" : "#7DF9C1", color: INK }}>{out ? "CURRENTLY OUT" : "APPROVED"}</span>
      </div>
      <div className="px-5 pt-4">
        <p className="text-2xl font-extrabold leading-tight" style={{ ...HEAD, color: spec.hex }}>{hostel}</p>
      </div>
      <div className="p-5 grid sm:grid-cols-2 gap-5">
        <div className="space-y-3">
          <div><p style={lab}>STUDENT</p><p className="text-lg font-extrabold" style={HEAD}>{name}</p></div>
          <div className="grid grid-cols-2 gap-3">
            <div><p style={lab}>ROOM</p><p className="font-extrabold">{lv.roomNumber}</p></div>
            <div><p style={lab}>DURATION</p><p className="font-extrabold">{days} day{days > 1 ? "s" : ""}</p></div>
          </div>
          <div><p style={lab}>VALID</p><p className="font-bold">{fmtD(lv.fromDate)} to {fmtD(lv.toDate)}</p></div>
          {lv.destination && <div><p style={lab}>DESTINATION</p><p className="font-bold">{lv.destination}</p></div>}
        </div>
        <div className="text-center rounded-2xl p-3" style={{ background: "#F6F8F5", border: "1.5px dashed " + INK }}>
          <p style={lab}>PASS CODE</p>
          <p className="text-3xl font-mono font-extrabold tracking-widest my-1" style={{ color: INK }}>{lv.passCode}</p>
          <svg width="190" height="34" viewBox="0 0 190 34" className="mx-auto">{rects}</svg>
          <p className="text-[10px] mt-2" style={{ color: "#6B7B73" }}>Show this code at the gate</p>
        </div>
      </div>
      <div className="relative px-5 pb-5 flex items-end justify-between gap-3">
        <p className="text-[10px] max-w-[260px] leading-relaxed" style={{ color: "#6B7B73" }}>Valid only with the warden approval stamp, for the dates shown. Leaving without an approved pass attracts a fine, and late return is charged per day.</p>
        <svg className="gp-stamp flex-shrink-0" width="132" height="132" viewBox="0 0 150 150" aria-hidden="true">
          <defs>
            <path id={uid + "t"} d="M 20,75 A 55,55 0 0 1 130,75" />
            <path id={uid + "b"} d="M 14,75 A 61,61 0 0 0 136,75" />
          </defs>
          <g fill="none" stroke={spec.hex}>
            {spec.shape === 1 ? (
              <><rect x="6" y="30" width="138" height="90" rx="10" strokeWidth="3.5" /><rect x="12" y="36" width="126" height="78" rx="6" strokeWidth="1.2" /></>
            ) : (
              <><circle cx="75" cy="75" r="71" strokeWidth="3.5" /><circle cx="75" cy="75" r="64" strokeWidth="1.2" /><circle cx="75" cy="75" r="44" strokeWidth="1.6" /></>
            )}
            <g fill={spec.hex} stroke="none" fontFamily="Arial,Helvetica,sans-serif" fontWeight="bold" textAnchor="middle">
              {spec.shape === 1 ? (
                <><text x="75" y="55" fontSize="10">{nm}</text><text x="75" y="84" fontSize="22" letterSpacing="1">APPROVED</text><text x="75" y="99" fontSize="8">{stamped}</text><text x="75" y="111" fontSize="6" letterSpacing="1">WARDEN {"\u2022"} HOSTELCLOUD</text></>
              ) : (
                <><text fontSize="9" letterSpacing="1"><textPath href={"#" + uid + "t"} startOffset="50%">{nm}</textPath></text><text fontSize="7.5" letterSpacing="1.4"><textPath href={"#" + uid + "b"} startOffset="50%">WARDEN {"\u2022"} HOSTELCLOUD</textPath></text><text x="75" y="66" fontSize="7" letterSpacing="1">WARDEN</text><text x="75" y="84" fontSize="14" letterSpacing="0.5">APPROVED</text><text x="75" y="97" fontSize="7.5">{stamped}</text></>
              )}
            </g>
          </g>
        </svg>
      </div>
      <div className="px-5 py-3 flex justify-between items-center" style={{ borderTop: "1px solid #E3E9E4", background: "#FBFCFA" }}>
        <span className="text-[11px] font-bold" style={{ color: "#6B7B73" }}>Pass {lv.passCode}</span>
        <button onClick={onPrint} className="hk-btn flex items-center gap-1 px-4 py-1.5 rounded-full text-xs font-extrabold" style={{ background: "#FFC93C", border: "2px solid " + INK }}><MdPrint /> Print pass</button>
      </div>
    </div>
  );
}

export default function StudentLeave() {
  const { token, user } = useAuth();
  const api = useMemo(() => call(token), [token]);
  const [d, setD] = useState(null);
  const [f, setF] = useState({ fromDate: today(), toDate: today(), destination: "", contactPhone: "", reason: "" });
  const [toast, setToast] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [printId, setPrintId] = useState("");
  const say = (m) => { setToast(m); setTimeout(() => setToast(""), 2600); };
  const load = async () => { const r = await api("/api/leave/my"); if (r.ok) setD(r.data); else setErr(r.data.message || "Could not load"); };
  useEffect(() => { load(); }, []);

  const submit = async () => {
    setErr(""); setBusy(true);
    const r = await api("/api/leave", "POST", f);
    if (r.ok) { say("Leave request sent to warden"); setF({ ...f, destination: "", reason: "" }); load(); } else setErr(r.data.message || "Could not send");
    setBusy(false);
  };
  const cancel = async (id) => { const r = await api("/api/leave/" + id + "/cancel", "PUT"); say(r.ok ? "Leave cancelled" : r.data.message || "Failed"); load(); };
  const pay = async (id) => { const r = await api("/api/leave/fines/" + id + "/pay", "POST"); say(r.ok ? "Fine paid (demo)" : r.data.message || "Failed"); load(); };
  const print = (id) => { setPrintId(id); setTimeout(() => window.print(), 150); };
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const leaves = d ? d.leaves : [], passes = leaves.filter((x) => ["approved", "out"].includes(x.status));
  const pending = leaves.filter((x) => x.status === "pending").length;

  return (
    <Layout title="Leave">
      <HcCss />
      <div className="hk space-y-6">
        <Hero kicker="Student" title="Leave and gate pass" sub="Ask for leave before you go. When the warden approves, you get a gate pass card to show at the gate." shadow="#FFC93C" tiles={[["Pending", pending, <MdPending />, "#FFC93C"], ["Gate passes", passes.length, <MdExitToApp />, "#7DF9C1"], ["Fines to pay", d ? d.unpaid : 0, <MdGavel />, "#FF8A5C", RS]]} />
        {err && <div className="rounded-xl px-4 py-3 text-sm font-bold bg-white" style={{ border: "2px solid #FF6A3D", color: "#D9421A" }}>{err}</div>}

        {passes.length > 0 && <div className="grid lg:grid-cols-2 gap-5">{passes.map((lv) => <Pass key={lv._id} lv={lv} name={user && user.name} hostel={(user && user.hostelName) || "HostelCloud"} printing={printId === lv._id} onPrint={() => print(lv._id)} />)}</div>}

        <div className="grid lg:grid-cols-5 gap-6">
          <div className="hk-card p-6 lg:col-span-2 space-y-3">
            <h3 className="font-extrabold text-xl" style={HEAD}>Ask for leave</h3>
            <p className="text-xs font-bold" style={{ color: "#6B7B73" }}>Room {(user && user.roomNumber) || "-"}{d ? " | max " + d.rules.maxDays + " days" : ""}</p>
            <div className="grid grid-cols-2 gap-3"><div><label className="block text-sm font-bold mb-1">From</label><input type="date" min={today()} className="hk-inp" value={f.fromDate} onChange={set("fromDate")} /></div><div><label className="block text-sm font-bold mb-1">To</label><input type="date" min={f.fromDate} className="hk-inp" value={f.toDate} onChange={set("toDate")} /></div></div>
            <input className="hk-inp" placeholder="Destination (city or home)" value={f.destination} onChange={set("destination")} />
            <input className="hk-inp" inputMode="numeric" maxLength={10} placeholder="Contact number while away" value={f.contactPhone} onChange={(e) => setF({ ...f, contactPhone: e.target.value.replace(/\D/g, "") })} />
            <textarea className="hk-inp" rows={3} placeholder="Reason for leave" value={f.reason} onChange={set("reason")} />
            <B full onClick={submit} disabled={busy}><MdSend /> {busy ? "Sending..." : "Send leave request"}</B>
            {d && <p className="text-xs" style={{ color: "#6B7B73" }}>Leaving without an approved pass: fine {RS}{d.rules.unauthorizedFine}. Returning late: {RS}{d.rules.lateReturnFinePerDay} per day.</p>}
          </div>
          <div className="hk-card p-6 lg:col-span-3 space-y-3">
            <h3 className="font-extrabold text-xl" style={HEAD}>My leave requests</h3>
            {leaves.length === 0 ? <p className="text-sm py-6 text-center" style={{ color: "#6B7B73" }}>No leave requests yet.</p> : leaves.map((x) => (
              <div key={x._id} className="rounded-2xl p-3" style={{ background: "#F6F8F5", border: "1.5px solid #E3E9E4" }}>
                <div className="flex justify-between items-start gap-2"><div><p className="font-extrabold text-sm">{fmtD(x.fromDate)} to {fmtD(x.toDate)}</p><p className="text-xs" style={{ color: "#6B7B73" }}>{x.destination || "-"} | {x.reason}</p>{x.wardenNote && <p className="text-xs font-bold mt-1">Warden: {x.wardenNote}</p>}{x.lateDays > 0 && <p className="text-xs font-bold" style={{ color: "#D9421A" }}>Returned {x.lateDays} day(s) late</p>}</div><Pill s={x.status} /></div>
                {["pending", "approved"].includes(x.status) && <div className="mt-2"><B c="#FF9A7A" onClick={() => cancel(x._id)}>Cancel</B></div>}
              </div>
            ))}
          </div>
        </div>

        {d && d.fines.length > 0 && (
          <div className="hk-card p-6 space-y-2"><h3 className="font-extrabold text-xl" style={HEAD}>Fines</h3>
            {d.fines.map((x) => <div key={x._id} className="flex items-center justify-between gap-2 flex-wrap rounded-xl p-3" style={{ background: "#F6F8F5" }}><div><p className="font-bold text-sm">{String(x.type).replace("_", " ")} | {RS}{inr(x.amount)}</p><p className="text-xs" style={{ color: "#6B7B73" }}>{x.reason}</p></div><div className="flex items-center gap-2"><Pill s={x.status} />{x.status === "unpaid" && <B onClick={() => pay(x._id)}>Pay {RS}{inr(x.amount)}</B>}</div></div>)}
          </div>
        )}
      </div>
      <Toast msg={toast} />
    </Layout>
  );
}
