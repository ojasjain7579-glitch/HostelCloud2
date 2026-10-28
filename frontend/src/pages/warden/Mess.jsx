import { useState, useEffect, useMemo } from "react";
import Layout from "../../components/common/Layout";
import { useAuth } from "../../context/AuthContext";
import { HcCss, Toast, B, Tabs, Pager, Pill, call, fmtD, inr, RS, INK, HEAD, HBar } from "../../components/hc/HcKit";
import { FoodHero, Food, FoodCss, MEAL_KIND, menuDays } from "../../components/hc/FoodArt";
import { ProCSS, Card, AreaChart, Donut, Legend, C } from "../../components/charts/Pro";
import MenuEditor from "../../components/hc/MenuEditor";
import { MdRestaurant, MdPending, MdPeople, MdCheck, MdClose, MdSettings, MdInbox, MdInsights } from "react-icons/md";

const MEALS = ["Breakfast", "Lunch", "Snacks", "Dinner"];

export default function WardenMess() {
  const { token } = useAuth();
  const api = useMemo(() => call(token), [token]);
  const [tab, setTab] = useState("requests");
  const [st, setSt] = useState("open");
  const [page, setPage] = useState(1);
  const [reqs, setReqs] = useState({ items: [], pages: 1, counts: { pending: 0, leaving: 0, active: 0 } });
  const [form, setForm] = useState(null);
  const [rep, setRep] = useState(null);
  const [toast, setToast] = useState("");
  const [busy, setBusy] = useState("");
  const [err, setErr] = useState("");
  const say = (m) => { setToast(m); setTimeout(() => setToast(""), 2400); };

  const loadReqs = async () => { const r = await api("/api/mess/requests?status=" + st + "&page=" + page + "&limit=15"); if (r.ok) setReqs(r.data); else setErr(r.data.message || "Could not load requests"); };
  useEffect(() => { loadReqs(); }, [st, page]);
  useEffect(() => { api("/api/mess/settings").then((r) => { if (r.ok) setForm({ ...r.data.mess, hostelName: r.data.hostelName }); }); }, []);
  useEffect(() => { if (tab === "reports") api("/api/mess/report").then((r) => r.ok && setRep(r.data)); }, [tab]);

  const act = async (id, action) => { setBusy(id + action); const r = await api("/api/mess/requests/" + id, "PUT", { action }); say(r.ok ? "Done" : r.data.message || "Failed"); setBusy(""); loadReqs(); };
  const save = async () => {
    setErr(""); setBusy("save");
    const r = await api("/api/mess/settings", "PUT", { enabled: form.enabled, name: form.name, monthlyFee: Number(form.monthlyFee), meals: form.meals, menu: form.menu, weeklyMenu: form.weeklyMenu || {}, weekendSpecial: form.weekendSpecial, festivalSpecial: form.festivalSpecial, description: form.description });
    if (r.ok) say("Mess settings saved"); else setErr(r.data.message || "Could not save");
    setBusy("");
  };
  const c = reqs.counts, s = rep && rep.summary;
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const days = form ? menuDays(form.menu) : [];

  return (
    <Layout title="Mess">
      <HcCss /><ProCSS /><FoodCss />
      <div className="hk space-y-6">
        <FoodHero kicker="Warden panel" title="Mess kitchen" sub="Set the fee and menu, approve students who want to join, and track collection." tiles={[["Active members", c.active, <MdPeople />, "#7DF9C1"], ["Join requests", c.pending, <MdPending />, "#FFC93C"], ["Leave requests", c.leaving, <MdInbox />, "#FF8A5C"], ["Monthly fee", form ? Number(form.monthlyFee) || 0 : 0, <MdRestaurant />, "#6CC4FF", RS]]} />
        <Tabs value={tab} onChange={setTab} tabs={[["requests", "Requests", <MdInbox />], ["settings", "Mess settings", <MdSettings />], ["reports", "Reports", <MdInsights />]]} />
        {err && <div className="rounded-xl px-4 py-3 text-sm font-bold bg-white" style={{ border: "2px solid #FF6A3D", color: "#D9421A" }}>{err}</div>}

        {tab === "requests" && (
          <div className="hk-card p-5 space-y-4">
            <div className="flex gap-2 flex-wrap">
              {[["open", "Needs action"], ["active", "Active"], ["left", "Left"], ["rejected", "Rejected"], ["all", "All"]].map(([k, l]) => (
                <button key={k} onClick={() => { setSt(k); setPage(1); }} className="hk-btn px-4 py-2 rounded-full text-sm font-bold" style={st === k ? { background: INK, color: "#7DF9C1" } : { background: "#fff", border: "1.5px solid #D9E2DB" }}>{l}</button>
              ))}
            </div>
            {reqs.items.length === 0 ? <div className="text-center py-10"><Food kind="bowl" size={70} className="fd-float mx-auto" /><p className="text-sm mt-2" style={{ color: "#6B7B73" }}>Nothing here yet.</p></div> : (
              <div className="space-y-3">
                {reqs.items.map((x) => (
                  <div key={x._id} className="rounded-2xl p-4 flex items-center justify-between gap-3 flex-wrap" style={{ background: "#FFF9EC", border: "1.5px solid #F0E2BF" }}>
                    <div className="min-w-0">
                      <p className="font-extrabold">{(x.student && x.student.name) || "Student"} <span className="text-xs font-bold" style={{ color: "#6B7B73" }}>Room {(x.student && x.student.roomNumber) || "-"}</span></p>
                      <p className="text-xs" style={{ color: "#6B7B73" }}>{x.student && x.student.phone} {x.startDate ? " | since " + fmtD(x.startDate) : " | asked " + fmtD(x.createdAt)} | {RS}{inr(x.fee)}/month</p>
                      {x.note && <p className="text-xs mt-1">Note: {x.note}</p>}
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <Pill s={x.status} />
                      {x.status === "pending" && <><B onClick={() => act(x._id, "approve")} disabled={!!busy}><MdCheck /> Approve</B><B c="#FF9A7A" onClick={() => act(x._id, "reject")} disabled={!!busy}><MdClose /> Reject</B></>}
                      {x.status === "leave_pending" && <><B onClick={() => act(x._id, "approve-leave")} disabled={!!busy}>Allow leaving</B><B c="#FF9A7A" onClick={() => act(x._id, "reject-leave")} disabled={!!busy}>Keep</B></>}
                      {x.status === "active" && <B c="#FFC93C" onClick={() => window.confirm("End this student's mess plan?") && act(x._id, "end")} disabled={!!busy}>End plan</B>}
                    </div>
                  </div>
                ))}
              </div>
            )}
            <Pager page={page} pages={reqs.pages} setPage={setPage} />
          </div>
        )}

        {tab === "settings" && form && (
          <div className="grid lg:grid-cols-5 gap-6">
            <div className="hk-card p-6 space-y-5 lg:col-span-3">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <h3 className="font-extrabold text-xl" style={HEAD}>{form.hostelName} mess</h3>
                <button onClick={() => setForm({ ...form, enabled: !form.enabled })} className="hk-btn px-5 py-2.5 rounded-full text-sm font-extrabold" style={{ background: form.enabled ? "#7DF9C1" : "#fff", border: "2px solid " + INK }}>{form.enabled ? "Mess is ON" : "Mess is OFF"}</button>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div><label className="block text-sm font-bold mb-1">Mess name</label><input className="hk-inp" value={form.name} onChange={set("name")} placeholder="e.g. Sunrise Kitchen" /></div>
                <div><label className="block text-sm font-bold mb-1">Monthly fee ({RS})</label><input className="hk-inp" type="number" min="0" value={form.monthlyFee} onChange={set("monthlyFee")} /></div>
              </div>
              <div>
                <p className="text-sm font-bold mb-2">Meals served</p>
                <div className="flex gap-2 flex-wrap">{MEALS.map((m) => { const on = (form.meals || []).includes(m); return <button key={m} onClick={() => setForm({ ...form, meals: on ? form.meals.filter((x) => x !== m) : (form.meals || []).concat(m) })} className="hk-btn inline-flex items-center gap-2 pl-2 pr-4 py-1.5 rounded-full text-sm font-bold" style={{ background: on ? "#FFF3CC" : "#fff", border: "2px solid " + (on ? "#F59F00" : "#D9E2DB") }}><Food kind={MEAL_KIND[m]} size={26} />{m}</button>; })}</div>
              </div>
              <MenuEditor value={form.weeklyMenu} onChange={(w) => setForm({ ...form, weeklyMenu: w })} meals={form.meals} oldMenu={form.menu} />
              <div className="grid sm:grid-cols-2 gap-4">
                <div><label className="block text-sm font-bold mb-1">Weekend special</label><textarea className="hk-inp" rows={2} value={form.weekendSpecial} onChange={set("weekendSpecial")} placeholder="Sunday: paneer, biryani, sweet" /></div>
                <div><label className="block text-sm font-bold mb-1">Festival special</label><textarea className="hk-inp" rows={2} value={form.festivalSpecial} onChange={set("festivalSpecial")} placeholder="Diwali, Holi and Eid feasts" /></div>
              </div>
              <div><label className="block text-sm font-bold mb-1">About the mess (shown to students)</label><textarea className="hk-inp" rows={2} value={form.description} onChange={set("description")} /></div>
              <p className="text-xs" style={{ color: "#6B7B73" }}>A new fee applies only to students approved after the change. Students already in the mess keep the fee they joined with.</p>
              <B full onClick={save} disabled={busy === "save"}>{busy === "save" ? "Saving..." : "Save mess settings"}</B>
            </div>
            <div className="lg:col-span-2 space-y-4">
              <p className="text-xs font-extrabold tracking-widest uppercase" style={{ color: "#6B7B73" }}>What students will see</p>
              <div className="rounded-3xl p-5 relative overflow-hidden" style={{ background: "#FFC93C", border: "3px solid " + INK, boxShadow: "5px 5px 0 " + INK }}>
                <Food kind="bowl" size={64} className="fd-float absolute right-3 top-3" style={{ "--r": "8deg" }} />
                <p className="font-extrabold text-lg" style={HEAD}>{form.name || "Hostel mess"}</p>
                <p className="text-3xl font-extrabold" style={HEAD}>{RS}{Number(form.monthlyFee || 0).toLocaleString("en-IN")}<span className="text-sm font-bold">/month</span></p>
                <div className="flex gap-1.5 flex-wrap mt-2">{(form.meals || []).map((m) => <span key={m} className="text-xs font-bold px-2.5 py-1 rounded-full bg-white" style={{ border: "1.5px solid " + INK }}>{m}</span>)}</div>
              </div>
              
            </div>
          </div>
        )}

        {tab === "reports" && (
          <div className="pro space-y-5">
            {!s ? <p className="text-center py-10" style={{ color: "#6B7B73" }}>Loading report...</p> : (
              <>
                <div className="grid lg:grid-cols-3 gap-5">
                  <Card className="lg:col-span-2" title="Mess fee collection" sub="Collected vs pending, last 6 months">
                    <AreaChart data={rep.monthly} />
                    <div className="mt-2"><Legend items={[{ label: "Collected", color: C.teal, value: RS + inr(s.collected) }, { label: "Pending", color: C.amber, value: RS + inr(s.pendingFee) }]} /></div>
                  </Card>
                  <Card title="Mess coverage" sub="Students in the mess" className="flex flex-col items-center">
                    <Donut size={170} label="in mess" value={s.active} parts={[{ label: "In mess", value: s.active, color: C.primary }, { label: "Not joined", value: Math.max(0, s.students - s.active), color: C.soft }]} />
                    <div className="mt-4"><Legend items={[{ label: "In mess", color: C.primary, value: s.active }, { label: "Not joined", color: C.soft, value: Math.max(0, s.students - s.active) }]} /></div>
                  </Card>
                </div>
                <Card title="New members per month" sub={"Coverage " + s.coverage + "% of allotted students"}>
                  {rep.growth.map((g) => <HBar key={g.key} label={g.label} value={g.joined} max={Math.max(1, ...rep.growth.map((x) => x.joined))} color="#F59F00" />)}
                </Card>
              </>
            )}
          </div>
        )}
      </div>
      <Toast msg={toast} />
    </Layout>
  );
}
