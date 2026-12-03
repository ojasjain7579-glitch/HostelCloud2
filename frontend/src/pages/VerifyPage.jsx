import { useEffect, useState } from "react";
import { Link, useParams, useLocation } from "react-router-dom";
import { BrandMark } from "../components/auth/AuthShell";
import { API } from "../components/ui/Premium";
import { MdVerified, MdCancel, MdArrowBack } from "react-icons/md";

const CSS = `
.vf{min-height:100vh;background:#F3F6F1;font-family:'Manrope','Segoe UI',system-ui,sans-serif;color:#14201C}
.vf-hero{background:linear-gradient(165deg,#0B1814,#0F2A22 60%,#124536 130%);color:#fff;padding:22px 20px 96px}
.vf-w{max-width:760px;margin:0 auto}
.vf-top{display:flex;justify-content:space-between;align-items:center}
.vf-brand{display:inline-flex;align-items:center;gap:10px;text-decoration:none;font:800 22px 'Sora',sans-serif;letter-spacing:-.03em;color:#fff}
.vf-brand span{color:#7DF9C1}
.vf-back{display:inline-flex;gap:6px;align-items:center;color:#7DF9C1;font-weight:700;font-size:14px;text-decoration:none}
.vf-k{margin-top:28px;font-size:12px;font-weight:800;letter-spacing:.16em;text-transform:uppercase;color:#7DF9C1}
.vf-h{font:800 clamp(28px,4vw,42px) 'Sora',sans-serif;letter-spacing:-.04em;line-height:1.08;margin-top:6px}
.vf-body{max-width:760px;margin:-64px auto 0;padding:0 16px 60px}
.vf-card{background:#fff;border:1px solid #E3E9DF;border-radius:26px;padding:28px;box-shadow:0 26px 50px -30px rgba(20,32,28,.4)}
.vf-res{display:flex;gap:16px;align-items:center}
.vf-ic{width:64px;height:64px;border-radius:20px;display:flex;align-items:center;justify-content:center;font-size:38px;flex:none}
.vf-ic.ok{background:#DDF5EA;color:#0B7A55}
.vf-ic.no{background:#FFE9E2;color:#C2410C}
.vf-res h2{font:800 24px 'Sora',sans-serif;letter-spacing:-.03em}
.vf-res p{color:#5B6E65;margin-top:3px}
.vf-tbl{margin-top:22px;border:1px solid #E3E9DF;border-radius:16px;overflow:hidden}
.vf-r{display:grid;grid-template-columns:160px 1fr;border-top:1px solid #E3E9DF;font-size:15px}
.vf-r:first-child{border-top:0}
.vf-r span{padding:11px 14px}
.vf-r span:first-child{background:#F6F9F3;font-size:12px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#5B6E65;display:flex;align-items:center}
.vf-note{margin-top:18px;background:#FBF4D6;border-left:4px solid #D4A72C;border-radius:8px;padding:12px 14px;font-size:14px;line-height:1.55}
.vf-sk{height:120px;border-radius:18px;background:linear-gradient(90deg,#ebeee6 25%,#f6f8f2 50%,#ebeee6 75%);background-size:200% 100%;animation:vf-sh 1.2s infinite}
@keyframes vf-sh{to{background-position:-200% 0}}
@media (max-width:560px){.vf-r{grid-template-columns:1fr}}
`;

const fmt = (d) => (d ? new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }) : "-");

export default function VerifyPage() {
  const { id } = useParams();
  const loc = useLocation();
  const code = new URLSearchParams(loc.search).get("c") || "";
  const [r, setR] = useState(null);

  useEffect(() => {
    setR(null);
    fetch(`${API}/api/verify/${id}?c=${encodeURIComponent(code)}`)
      .then((x) => x.json())
      .then(setR)
      .catch(() => setR({ valid: false, offline: true }));
  }, [id, code]);

  return (
    <div className="vf">
      <style>{CSS}</style>
      <div className="vf-hero">
        <div className="vf-w">
          <div className="vf-top">
            <Link to="/" className="vf-brand"><BrandMark size={36} />Hostel<span>Cloud</span></Link>
            <Link to="/owners" className="vf-back"><MdArrowBack /> For hostel owners</Link>
          </div>
          <p className="vf-k">Document verification</p>
          <h1 className="vf-h">Is this certificate genuine?</h1>
        </div>
      </div>
      <div className="vf-body">
        <div className="vf-card">
          {!r && <div className="vf-sk" />}
          {r && r.valid && (
            <>
              <div className="vf-res">
                <span className="vf-ic ok"><MdVerified /></span>
                <div><h2>This document is genuine</h2><p>It matches the live HostelCloud record.</p></div>
              </div>
              <div className="vf-tbl">
                <div className="vf-r"><span>Decision</span><span><b style={{ color: r.status === "approved" ? "#0B7A55" : "#C2410C" }}>{String(r.status).toUpperCase()}</b></span></div>
                <div className="vf-r"><span>Hostel</span><span>{r.hostelName}{r.city ? ", " + r.city : ""}</span></div>
                <div className="vf-r"><span>Owner</span><span>{r.ownerName}</span></div>
                <div className="vf-r"><span>Decided on</span><span>{fmt(r.decidedOn)}</span></div>
                <div className="vf-r"><span>Reference</span><span>{r.reference}</span></div>
                {r.listingId && <div className="vf-r"><span>Listing ID</span><span>{r.listingId}</span></div>}
              </div>
              <div className="vf-note"><b>Compare with the paper in your hand.</b> The hostel name, owner and date above must be exactly what the paper shows. If anything differs, the paper is fake.</div>
            </>
          )}
          {r && !r.valid && (
            <div className="vf-res">
              <span className="vf-ic no"><MdCancel /></span>
              <div>
                <h2>Could not verify this document</h2>
                <p>{r.offline ? "The verification server could not be reached. Please try again." : "The code does not match any HostelCloud record. Treat this document as not genuine."}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
