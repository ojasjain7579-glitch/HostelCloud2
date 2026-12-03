import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Layout from "../../components/common/Layout";
import { useAuth } from "../../context/AuthContext";
import { PremCss, Hero, useApi } from "../../components/ui/Premium";
import ApplicationLetter, { refNo } from "../../components/ui/ApplicationLetter";
import { MdAdd } from "react-icons/md";

const ST = { approved: ["#12B886", "Approved"], rejected: ["#d62828", "Rejected"], pending: ["#F59F00", "Under review"] };

export default function HostelAdminApplications() {
  const { token } = useAuth();
  const api = useApi(token);
  const [items, setItems] = useState(null);
  const [sel, setSel] = useState(0);
  const [err, setErr] = useState("");
  useEffect(() => { api("/api/hostel-admin/applications").then((r) => (r.ok ? setItems(r.data) : setErr(r.data.message || "Could not load your applications"))); }, [api]);
  const a = items && items[sel];

  return (
    <Layout title="My Applications">
      <PremCss />
      <div className="pm-wrap space-y-6">
        <Hero kicker="Hostel Admin" title="My applications" sub="Every hostel application you sent, with the decision letter and stamp from the Super Admin.">
          <Link to="/hosteladmin/add-hostel" className="pm-btn" style={{ background: "#FFC93C", color: "#0F1F1C" }}><MdAdd /> Apply for another hostel</Link>
        </Hero>
        {err && <div className="pm-err">{err}</div>}
        {!items && !err && <div className="pm-sk" style={{ height: 240 }} />}
        {items && items.length === 0 && <p style={{ textAlign: "center", padding: 40, color: "#6B7B73" }}>No applications found for your account.</p>}
        {items && items.length > 0 && (
          <>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              {items.map((x, i) => { const s = ST[x.status] || ST.pending; return (
                <button key={x._id} onClick={() => setSel(i)} className="pm-chip" style={i === sel ? { background: "#0F1F1C", color: "#7DF9C1", borderColor: "#0F1F1C" } : {}}>
                  {x.hostelName} <b style={{ color: i === sel ? "#7DF9C1" : s[0] }}>| {s[1]}</b> <small>{refNo(x)}</small>
                </button>
              ); })}
            </div>
            {a && <ApplicationLetter a={a} />}
          </>
        )}
      </div>
    </Layout>
  );
}
