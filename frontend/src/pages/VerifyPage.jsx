import { useEffect, useState } from "react";
import { Link, useParams, useLocation } from "react-router-dom";
import { BrandMark } from "../components/auth/AuthShell";
import SecurityPattern from "../components/ui/SecurityPattern";
import { API } from "../components/ui/Premium";
import { MdVerified, MdCancel, MdArrowBack, MdSearch } from "react-icons/md";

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
.vf-p{color:rgba(255,255,255,.75);margin-top:8px;max-width:520px}
.vf-body{max-width:760px;margin:-64px auto 0;padding:0 16px 60px}
.vf-card{background:#fff;border:1px solid #E3E9DF;border-radius:26px;padding:28px;box-shadow:0 26px 50px -30px rgba(20,32,28,.4);margin-bottom:18px}
.vf-fm{display:grid;grid-template-columns:1fr 1fr auto;gap:12px;align-items:end}
@media (max-width:760px){.vf-fm{grid-template-columns:minmax(0,1fr)}}
.vf-l{display:block;font-size:13px;font-weight:700;color:#33463d;margin-bottom:6px}
.vf-i{width:100%;background:#fff;border:1.5px solid #E0E7DC;border-radius:14px;padding:13px 14px;color:#14201C;font:700 15px 'Courier New',monospace;letter-spacing:.06em;text-transform:uppercase;outline:none}
.vf-i:focus{border-color:#1FCB8D;box-shadow:0 0 0 4px rgba(31,203,141,.18)}
.vf-bt{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:50px;padding:0 24px;border:0;border-radius:14px;background:#0F3D2E;color:#fff;font:800 15px 'Manrope',sans-serif;cursor:pointer}
.vf-bt:disabled{opacity:.5;cursor:not-allowed}
.vf-res{display:flex;gap:16px;align-items:center}
.vf-ic{width:64px;height:64px;border-radius:20px;display:flex;align-items:center;justify-content:center;font-size:38px;flex:none}
.vf-ic.ok{background:#DDF5EA;color:#0B7A55}
.vf-ic.no{background:#FFE9E2;color:#C2410C}
.vf-res h2{font:800 24px 'Sora',sans-serif;letter-spacing:-.03em}
.vf-res p{color:#5B6E65;margin-top:3px}
.vf-pt{display:flex;gap:18px;align-items:center;margin-top:20px;background:#F6F9F3;border:1px solid #E3E9DF;border-radius:18px;padding:14px 16px}
.vf-pt b{display:block;font-size:15px}
.vf-pt span{font-size:13.5px;color:#5B6E65;line-height:1.5}
.vf-tbl{margin-top:18px;border:1px solid #E3E9DF;border-radius:16px;overflow:hidden}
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
const grp = (v) => { const t = String(v).toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 12); return (t.match(/.{1,4}/g) || []).join("-"); };

export default function VerifyPage() {
  const { id } = useParams();
  const loc = useLocation();
  const linkCode = new URLSearchParams(loc.search).get("c") || "";
  const [ref, setRef] = useState("");
  const [code, setCode] = useState("");
  const [r, setR] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!id) return;
    setR(null); setBusy(true);
    fetch(`${API}/api/verify/${id}?c=${encodeURIComponent(linkCode)}`)
      .then((x) => x.json()).then(setR).catch(() => setR({ valid: false, offline: true })).finally(() => setBusy(false));
  }, [id, linkCode]);

  const check = async (e) => {
    e.preventDefault();
    setBusy(true); setR(null);
    try {
      const x = await fetch(`${API}/api/verify/lookup`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ reference: ref, code }) });
      setR(await x.json());
    } catch (err) { setR({ valid: false, offline: true }); }
    setBusy(false);
  };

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
          <p className="vf-p">Type the reference number and the code printed on the paper. We check it against the live HostelCloud record.</p>
        </div>
      </div>

      <div className="vf-body">
        {!id && (
          <form className="vf-card" onSubmit={check}>
            <div className="vf-fm">
              <div><label className="vf-l">Reference number</label><input className="vf-i" placeholder="HC-2026-A1B2C3" value={ref} onChange={(e) => setRef(e.target.value.toUpperCase().slice(0, 16))} /></div>
              <div><label className="vf-l">Verification code</label><input className="vf-i" placeholder="A1B2-C3D4-E5F6" value={code} onChange={(e) => setCode(grp(e.target.value))} /></div>
              <button className="vf-bt" disabled={busy || ref.replace(/[^A-Z0-9]/gi, "").length < 10 || code.replace(/[^A-Z0-9]/gi, "").length !== 12}><MdSearch /> {busy ? "Checking..." : "Verify"}</button>
            </div>
          </form>
        )}

        {busy && !r && <div className="vf-card"><div className="vf-sk" /></div>}

        {r && r.valid && (
          <div className="vf-card">
            <div className="vf-res"><span className="vf-ic ok"><MdVerified /></span><div><h2>This document is genuine</h2><p>It matches the live HostelCloud record.</p></div></div>
            <div className="vf-pt">
              <SecurityPattern code={r.code || code || linkCode} size={92} />
              <div><b>Compare the security pattern</b><span>The pattern printed on your paper must look exactly like this one. A different pattern means the paper is not genuine.</span></div>
            </div>
            <div className="vf-tbl">
              <div className="vf-r"><span>Decision</span><span><b style={{ color: r.status === "approved" ? "#0B7A55" : "#C2410C" }}>{String(r.status).toUpperCase()}</b></span></div>
              <div className="vf-r"><span>Hostel</span><span>{r.hostelName}{r.city ? ", " + r.city : ""}</span></div>
              <div className="vf-r"><span>Owner</span><span>{r.ownerName}</span></div>
              <div className="vf-r"><span>Decided on</span><span>{fmt(r.decidedOn)}</span></div>
              <div className="vf-r"><span>Reference</span><span>{r.reference}</span></div>
              {r.listingId && <div className="vf-r"><span>Listing ID</span><span>{r.listingId}</span></div>}
            </div>
            <div className="vf-note"><b>Match the details with your paper.</b> The hostel name, owner and date above must be exactly what the paper shows. If anything differs, the paper is fake.</div>
          </div>
        )}

        {r && !r.valid && (
          <div className="vf-card">
            <div className="vf-res"><span className="vf-ic no"><MdCancel /></span><div><h2>Could not verify this document</h2><p>{r.offline ? "The verification server could not be reached. Please try again." : "The reference and code do not match any HostelCloud record. Check what you typed. If it is right, treat this document as not genuine."}</p></div></div>
          </div>
        )}
      </div>
    </div>
  );
}
