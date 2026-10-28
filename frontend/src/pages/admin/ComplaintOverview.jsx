import { useState, useEffect, useMemo } from "react";
import Layout from "../../components/common/Layout";
import { useAuth } from "../../context/AuthContext";
import { HcCss, Hero, call, fmtD, INK, HBar } from "../../components/hc/HcKit";
import { Search, Chips, DataTable, Panel, Err, useHostels } from "../../components/hc/AdminKit";
import { MdReport, MdPending, MdBuild, MdCheckCircle } from "react-icons/md";

const ST = { pending: ["#FFF3CC", "#946200", "Pending"], "in-progress": ["#E0F0FF", "#1864AB", "In progress"], resolved: ["#DDF7EC", "#0B8A63", "Resolved"] };

export default function ComplaintOverview() {
  const { token } = useAuth();
  const api = useMemo(() => call(token), [token]);
  const { hostels } = useHostels(token);
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [q, setQ] = useState("");
  const [f, setF] = useState("all");

  useEffect(() => { api("/api/complaints").then((r) => { if (r.ok && Array.isArray(r.data)) setRows(r.data); else setErr(r.data.message || "Could not load complaints"); setLoading(false); }); }, []);

  const hn = (c) => { const id = c.hostel && (c.hostel._id || c.hostel); const h = hostels.find((x) => String(x._id) === String(id)); return h ? h.name : "-"; };
  const cnt = (k) => rows.filter((c) => c.status === k).length;
  const cats = Array.from(new Set(rows.map((c) => c.category || "Other")));
  const list = rows.filter((c) => (f === "all" || c.status === f) && (!q.trim() || ((c.title || "") + " " + (c.category || "") + " " + ((c.student && c.student.name) || "")).toLowerCase().includes(q.trim().toLowerCase())));
  const cols = [
    { h: "Complaint", r: (c) => <><p className="font-extrabold">{c.title}</p><p className="text-xs max-w-xs" style={{ color: "#6B7B73" }}>{c.description}</p></> },
    { h: "Category", r: (c) => c.category },
    { h: "Student", r: (c) => <>{(c.student && c.student.name) || "-"}<span className="block text-xs" style={{ color: "#6B7B73" }}>Room {(c.student && c.student.roomNumber) || "-"}</span></> },
    { h: "Hostel", r: hn },
    { h: "Date", r: (c) => fmtD(c.createdAt) },
    { h: "Status", r: (c) => { const s = ST[c.status] || ST.pending; return <span className="text-[11px] font-extrabold px-2.5 py-1 rounded-full" style={{ background: s[0], color: s[1] }}>{s[2]}</span>; } },
    { h: "Warden note", r: (c) => <span className="text-xs">{c.wardenNote || "-"}</span> },
  ];

  return (
    <Layout title="Complaints">
      <HcCss />
      <div className="hk space-y-6">
        <Hero kicker="Admin panel" title="Complaints" sub="An overview of every complaint raised in your hostels. Wardens resolve them." tiles={[["Total", rows.length, <MdReport />, "#7DF9C1"], ["Pending", cnt("pending"), <MdPending />, "#FFC93C"], ["In progress", cnt("in-progress"), <MdBuild />, "#6CC4FF"], ["Resolved", cnt("resolved"), <MdCheckCircle />, "#FF8A5C"]]} />
        <Err>{err}</Err>
        {cats.length > 0 && <Panel title="By category">{cats.map((k, i) => <HBar key={k} label={k} value={rows.filter((c) => (c.category || "Other") === k).length} max={Math.max(1, ...cats.map((x) => rows.filter((c) => (c.category || "Other") === x).length))} color={["#12B886", "#F59F00", "#FF6A3D", "#228BE6", "#7950F2", "#E64980"][i % 6]} />)}</Panel>}
        <Panel title="All complaints">
          <div className="flex items-center gap-2 flex-wrap mb-3"><Search value={q} onChange={setQ} placeholder="Search title, category or student" /><Chips items={[["all", "All"], ["pending", "Pending"], ["in-progress", "In progress"], ["resolved", "Resolved"]]} value={f} onChange={setF} /></div>
          {loading ? <p className="text-center py-10" style={{ color: "#6B7B73" }}>Loading complaints...</p> : <DataTable cols={cols} rows={list} per={10} empty="No complaints found." />}
        </Panel>
      </div>
    </Layout>
  );
}
