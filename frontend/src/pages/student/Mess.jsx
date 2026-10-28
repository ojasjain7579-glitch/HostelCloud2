import { useState, useEffect, useMemo } from "react";
import Layout from "../../components/common/Layout";
import { useAuth } from "../../context/AuthContext";
import { HcCss, Toast, B, Pill, call, fmtD, RS, INK, HEAD } from "../../components/hc/HcKit";
import { FoodHero, Food, FoodCss, MEAL_KIND, menuDays } from "../../components/hc/FoodArt";
import MessBoard from "../../components/hc/MessBoard";
import { MdRestaurant, MdCheckCircle, MdWbSunny, MdCelebration, MdSchedule } from "react-icons/md";

export default function StudentMess() {
  const { token } = useAuth();
  const api = useMemo(() => call(token), [token]);
  const [d, setD] = useState(null);
  const [note, setNote] = useState("");
  const [toast, setToast] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const say = (m) => { setToast(m); setTimeout(() => setToast(""), 2600); };
  const load = async () => { const r = await api("/api/mess/my"); if (r.ok) setD(r.data); else setErr(r.data.message || "Could not load"); };
  useEffect(() => { load(); }, []);
  const go = async (url, ok) => { setBusy(true); setErr(""); const r = await api(url, "POST", { note }); if (r.ok) { say(ok); setNote(""); } else setErr(r.data.message || "Failed"); setBusy(false); load(); };

  const m = d && d.mess, cur = d && d.current;
  const state = cur && ["pending", "active", "leave_pending"].includes(cur.status) ? cur.status : "none";
  const perDay = m && m.monthlyFee ? Math.round(m.monthlyFee / 30) : 0;
  const days = m ? menuDays(m.menu) : [];
  const tone = ["#FFF3CC", "#DDF7EC", "#FFE5DC", "#E0F0FF"];

  return (
    <Layout title="Mess">
      <HcCss /><FoodCss />
      <div className="hk space-y-6">
        <FoodHero kicker="Student" title={m && m.name ? m.name : "Hostel mess"} sub={d ? d.hostelName + " mess. Fresh food, and it is optional. Join any time after your room is allotted." : "Loading..."} tiles={m ? [["Monthly fee", m.monthlyFee, <MdRestaurant />, "#FFC93C", RS], ["Meals a day", (m.meals || []).length, <MdSchedule />, "#7DF9C1"]] : []} />
        {err && <div className="rounded-xl px-4 py-3 text-sm font-bold bg-white" style={{ border: "2px solid #FF6A3D", color: "#D9421A" }}>{err}</div>}
        {d && !m.enabled && <div className="hk-card p-8 text-center"><Food kind="bowl" size={80} className="fd-float mx-auto" /><p className="font-extrabold text-lg mt-2" style={HEAD}>Your hostel does not run a mess right now</p></div>}

        {d && m.enabled && (
          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-5">
              <div className="hk-card p-6 space-y-4">
                <h3 className="font-extrabold text-xl" style={HEAD}>What you get</h3>
                {m.description && <p className="text-sm">{m.description}</p>}
                <div className="flex gap-3 flex-wrap">{(m.meals || []).map((x, i) => (
                  <div key={x} className="hk-in flex items-center gap-2 pl-2 pr-4 py-2 rounded-2xl" style={{ background: tone[i % 4], border: "2px solid " + INK, transform: "rotate(" + (i % 2 ? 1.5 : -1.5) + "deg)", animationDelay: i * 80 + "ms" }}>
                    <Food kind={MEAL_KIND[x] || "bowl"} size={38} className="fd-wob" style={{ "--r": "0deg" }} /><span className="font-extrabold text-sm">{x}</span>
                  </div>
                ))}</div>
              </div>
              <div className="hk-card px-6 pb-6"><MessBoard mess={m} title="Daily menu" /></div>
            
            </div>

            <div className="hk-card p-6 space-y-4 h-fit">
              <Food kind="chai" size={58} className="fd-float" />
              <p className="text-3xl font-extrabold" style={HEAD}>{RS}{Number(m.monthlyFee).toLocaleString("en-IN")}<span className="text-sm font-bold" style={{ color: "#6B7B73" }}>/month</span></p>
              <p className="text-xs" style={{ color: "#6B7B73" }}>Added to your rent bill and charged by the day you are in the mess (about {RS}{perDay} per day). Without the mess your bill stays rent only.</p>
              {state === "none" && <>
                {!d.hasRoom ? <p className="text-sm font-bold" style={{ color: "#D9421A" }}>The mess opens after a room is allotted to you.</p> : <>
                  <input className="hk-inp" placeholder="Note to warden (optional)" value={note} onChange={(e) => setNote(e.target.value)} />
                  <B c="#FFC93C" full onClick={() => go("/api/mess/join", "Request sent to warden")} disabled={busy}><MdRestaurant /> Join mess</B></>}
                {cur && cur.status === "rejected" && <p className="text-xs font-bold" style={{ color: "#D9421A" }}>Last request declined. {cur.wardenNote}</p>}
              </>}
              {state === "pending" && <><div className="rounded-xl p-3 text-sm font-bold" style={{ background: "#FFF3CC" }}>Request sent. Waiting for the warden.</div><B c="#FF9A7A" full onClick={() => go("/api/mess/cancel-join", "Request cancelled")} disabled={busy}>Cancel request</B></>}
              {state === "active" && <><div className="rounded-xl p-3 text-sm font-bold flex items-center gap-2" style={{ background: "#DDF7EC" }}><MdCheckCircle /> You are in the mess since {fmtD(cur.startDate)}</div><input className="hk-inp" placeholder="Reason for leaving (optional)" value={note} onChange={(e) => setNote(e.target.value)} /><B c="#FF9A7A" full onClick={() => window.confirm("Ask to leave the mess?") && go("/api/mess/leave", "Leave request sent")} disabled={busy}>Leave mess</B></>}
              {state === "leave_pending" && <div className="rounded-xl p-3 text-sm font-bold" style={{ background: "#FFE5DC" }}>Leave request sent. Waiting for the warden.</div>}
            </div>
          </div>
        )}
        {d && d.history.length > 0 && (
          <div className="hk-card p-5"><h3 className="font-extrabold text-lg mb-3" style={HEAD}>History</h3>
            {d.history.map((h) => <div key={h._id} className="flex items-center justify-between py-2 text-sm" style={{ borderTop: "1px solid #E3E9E4" }}><span>{fmtD(h.createdAt)}{h.startDate ? " | from " + fmtD(h.startDate) : ""}{h.endDate ? " to " + fmtD(h.endDate) : ""}</span><Pill s={h.status} /></div>)}
          </div>
        )}
      </div>
      <Toast msg={toast} />
    </Layout>
  );
}
