import { useState, useEffect, useCallback } from "react";
import Layout from "../../components/common/Layout";
import { useAuth } from "../../context/AuthContext";
import { PremCss, Hero, useApi } from "../../components/ui/Premium";
import { MdPhone, MdEmail, MdEvent, MdQuestionAnswer, MdCheckCircle } from "react-icons/md";

const STATUS = { new: { label: "New", bg: "#FFE8D9", fg: "#B4410F" }, contacted: { label: "Contacted", bg: "#DDF7EC", fg: "#0B6B4B" }, closed: { label: "Closed", bg: "#E7ECEA", fg: "#4B5B55" } };
const day = (d) => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
const ago = (d) => {
  const m = Math.max(0, Math.floor((Date.now() - new Date(d).getTime()) / 60000));
  if (m < 1) return "just now";
  if (m < 60) return m + " min ago";
  if (m < 1440) return Math.floor(m / 60) + " h ago";
  return Math.floor(m / 1440) + " d ago";
};

export default function HostelAdminEnquiries() {
  const auth = useAuth();
  const token = auth.token || (auth.user && auth.user.token) || localStorage.getItem("token");
  const api = useApi(token);
  const [data, setData] = useState(null);
  const [filter, setFilter] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");

  const load = useCallback(async () => {
    const r = await api("/api/enquiries/mine" + (filter ? "?status=" + filter : ""));
    if (r.ok) { setData(r.data); setError(""); } else setError((r.data && r.data.message) || "Could not load enquiries");
  }, [api, filter]);

  useEffect(() => { load(); }, [load]);

  const setStatus = async (id, status) => {
    setBusy(id);
    const r = await api("/api/enquiries/" + id, "PUT", { status });
    setBusy("");
    if (r.ok) load(); else setError((r.data && r.data.message) || "Could not update");
  };

  const counts = (data && data.counts) || { new: 0, contacted: 0, closed: 0 };
  const items = (data && data.items) || [];

  return (
    <Layout title="Enquiries">
      <PremCss />
      <div className="space-y-6">
        <Hero kicker="Enquiries" title="People interested in your hostel" sub={data && data.hostel ? "Visitors who asked about " + data.hostel + " or want to visit it. Call them back soon, fast replies win admissions." : "Visitors who asked about your hostel or want to visit it."} />

        <div className="flex flex-wrap gap-2">
          {[["", "All", counts.new + counts.contacted + counts.closed], ["new", "New", counts.new], ["contacted", "Contacted", counts.contacted], ["closed", "Closed", counts.closed]].map(([k, l, n]) => (
            <button key={k || "all"} onClick={() => setFilter(k)} className={"px-4 py-2 rounded-full text-sm font-extrabold border-2 border-[#0F1F1C] " + (filter === k ? "bg-[#0F1F1C] text-[#7DF9C1]" : "bg-white text-[#0F1F1C]")}>{l} ({n})</button>
          ))}
        </div>

        {error && <p className="text-[#B4410F] font-bold">{error}</p>}
        {!data && !error && <p className="text-gray-500">Loading enquiries...</p>}
        {data && items.length === 0 && (
          <div className="bg-white rounded-2xl p-10 text-center border border-gray-200">
            <MdQuestionAnswer className="mx-auto text-gray-300" size={44} />
            <p className="mt-2 font-bold text-gray-700">{filter ? "No enquiries with this status." : "No enquiries yet."}</p>
            <p className="text-sm text-gray-500">When a visitor sends an enquiry or visit request from your hostel page, it will appear here.</p>
          </div>
        )}

        <div className="grid gap-4 md:grid-cols-2">
          {items.map((e) => {
            const s = STATUS[e.status] || STATUS.new;
            return (
              <div key={e._id} className="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-extrabold text-lg text-[#0F1F1C]">{e.name}</p>
                    <p className="text-xs text-gray-500">{ago(e.createdAt)}</p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span className="px-3 py-1 rounded-full text-xs font-extrabold" style={{ background: s.bg, color: s.fg }}>{s.label}</span>
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#F5F7F2] text-[#0F1F1C]/70">{e.kind === "visit" ? "Visit request" : "Enquiry"}</span>
                  </div>
                </div>
                <div className="mt-3 space-y-1.5 text-sm text-gray-700">
                  <a href={"tel:" + e.phone} className="flex items-center gap-2 font-bold text-[#0B6B4B]"><MdPhone /> {e.phone}</a>
                  {e.email && <a href={"mailto:" + e.email} className="flex items-center gap-2"><MdEmail className="text-gray-400" /> {e.email}</a>}
                  {e.kind === "visit" && e.visitDate && <p className="flex items-center gap-2 font-bold"><MdEvent className="text-[#FF6A3D]" /> Wants to visit on {day(e.visitDate)}</p>}
                </div>
                {e.message && <p className="mt-3 text-sm bg-[#F5F7F2] rounded-xl p-3 text-gray-700 whitespace-pre-line">{e.message}</p>}
                <div className="mt-4 flex gap-2">
                  {e.status !== "contacted" && <button disabled={busy === e._id} onClick={() => setStatus(e._id, "contacted")} className="px-4 py-2 rounded-full text-sm font-extrabold bg-[#7DF9C1] text-[#0F1F1C] border-2 border-[#0F1F1C] disabled:opacity-50">Mark contacted</button>}
                  {e.status !== "closed" && <button disabled={busy === e._id} onClick={() => setStatus(e._id, "closed")} className="px-4 py-2 rounded-full text-sm font-extrabold bg-white text-[#0F1F1C] border-2 border-[#0F1F1C] disabled:opacity-50">Close</button>}
                  {e.status === "closed" && <button disabled={busy === e._id} onClick={() => setStatus(e._id, "new")} className="px-4 py-2 rounded-full text-sm font-extrabold bg-white text-[#0F1F1C] border-2 border-[#0F1F1C] disabled:opacity-50 flex items-center gap-1"><MdCheckCircle /> Reopen</button>}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </Layout>
  );
}
