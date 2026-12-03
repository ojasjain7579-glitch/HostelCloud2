import { useState, useEffect } from "react";
import Layout from "../../components/common/Layout";
import { useAuth } from "../../context/AuthContext";
import { PremCss, Hero, useApi } from "../../components/ui/Premium";
import { ChartsCss, StatCard } from "../../components/ui/Charts";
import { SearchBox, Badge } from "../../components/ui/Bits";
import { MdSupervisorAccount, MdApartment, MdWarning, MdEmail, MdPeople } from "react-icons/md";

const COL = ["#12B886", "#228BE6", "#F59F00", "#7950F2", "#FF6A3D", "#E64980"];

export default function WardensView() {
  const { token } = useAuth();
  const api = useApi(token);
  const [list, setList] = useState(null);
  const [err, setErr] = useState("");
  const [q, setQ] = useState("");

  useEffect(() => {
    api("/api/admin/hostels").then((r) => (r.ok && Array.isArray(r.data) ? setList(r.data) : setErr(r.data.message || "Could not load hostels")));
  }, [api]);

  const hs = list || [];
  const total = hs.reduce((a, h) => a + (h.wardens || []).length, 0);
  const without = hs.filter((h) => !(h.wardens || []).length).length;
  const shown = hs.filter((h) => !q.trim() || (h.name + " " + (h.city || "") + " " + (h.wardens || []).map((w) => w.name).join(" ")).toLowerCase().includes(q.trim().toLowerCase()));

  return (
    <Layout title="Wardens">
      <PremCss /><ChartsCss />
      <div className="pm-wrap space-y-6">
        <Hero kicker="Super Admin" title="Wardens by hostel" sub="Each Hostel Admin appoints and removes the wardens of their own hostel. Here you can see who looks after which hostel." />
        {err && <div className="pm-err">{err}</div>}
        {!list && !err && <div className="pm-grid">{[0, 1, 2].map((i) => <div key={i} className="pm-sk" />)}</div>}
        {list && (
          <>
            <div className="cx-kpis">
              <StatCard icon={<MdSupervisorAccount />} label="Wardens" value={total} sub="Across all hostels" color="#12B886" />
              <StatCard delay={80} icon={<MdApartment />} label="Hostels" value={hs.length} sub="On the platform" color="#228BE6" />
              <StatCard delay={160} icon={<MdWarning />} label="Without a warden" value={without} sub="Ask the Hostel Admin to appoint one" color="#FF6A3D" />
            </div>
            <SearchBox value={q} onChange={setQ} placeholder="Search hostel, city or warden" />
            <div className="pm-grid">
              {shown.map((h, i) => {
                const c = COL[i % COL.length];
                const ws = h.wardens || [];
                return (
                  <div key={h._id} className="pm-card" style={{ animationDelay: i * 60 + "ms" }}>
                    <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                      <span style={{ width: 46, height: 46, borderRadius: 15, background: c + "26", color: c, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 20 }}>{(h.name || "?").charAt(0).toUpperCase()}</span>
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <p style={{ fontWeight: 800, color: "#0F1F1C" }}>{h.name}</p>
                        <p style={{ fontSize: 12, color: "#6B7B73" }}>{h.city || "City not set"} | <MdPeople style={{ display: "inline", verticalAlign: "-2px" }} /> {h.studentCount || 0} students</p>
                      </div>
                      {ws.length === 0 ? <Badge color="#FF6A3D">No warden</Badge> : <Badge color={c}>{ws.length} warden{ws.length > 1 ? "s" : ""}</Badge>}
                    </div>
                    {ws.map((w) => (
                      <div key={w._id || w.email} style={{ display: "flex", gap: 10, alignItems: "center", padding: "10px 0", borderTop: "1px solid #1e312c", marginTop: 10 }}>
                        <span style={{ width: 34, height: 34, borderRadius: 11, background: c, color: "#0A1210", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800 }}>{(w.name || "?").charAt(0).toUpperCase()}</span>
                        <span style={{ minWidth: 0 }}>
                          <b style={{ display: "block", fontSize: 14, color: "#0F1F1C" }}>{w.name}</b>
                          <small style={{ color: "#6B7B73", display: "inline-flex", alignItems: "center", gap: 4 }}><MdEmail /> {w.email}</small>
                        </span>
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </Layout>
  );
}
