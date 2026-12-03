import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { PremCss, Toast, useApi, API } from "./Premium";
import ApplicationLetter from "./ApplicationLetter";
import { MdClose, MdCheckCircle, MdCancel } from "react-icons/md";

const CSS = `
.ar-dr{position:fixed;top:0;right:0;bottom:0;width:min(760px,100%);background:#EFF2EB;z-index:61;overflow:auto;animation:ar-in .3s cubic-bezier(.2,.8,.2,1);box-shadow:-20px 0 40px rgba(0,0,0,.25)}
@keyframes ar-in{from{transform:translateX(100%)}to{transform:none}}
.ar-bar{position:sticky;bottom:0;background:#fff;border-top:1px solid #dfe5dc;padding:14px 18px;box-shadow:0 -10px 24px rgba(0,0,0,.08)}
.ar-img{width:100%;border-radius:12px;border:1px solid #e6dfc9;max-height:300px;object-fit:contain;background:#f5f1e3;cursor:zoom-in}
.ar-fall{position:fixed;top:-30px;font-size:26px;z-index:95;pointer-events:none;animation:ar-f 1.8s ease-in forwards}
@keyframes ar-f{to{transform:translateY(110vh) rotate(540deg);opacity:.2}}
@media (prefers-reduced-motion:reduce){.ar-dr,.ar-fall{animation:none!important}}
`;

function Kyc({ id, kind, token, label }) {
  const [src, setSrc] = useState("");
  const [st, setSt] = useState("loading");
  useEffect(() => {
    let dead = false, url = "";
    setSt("loading");
    fetch(`${API}/api/hostel-requests/${id}/file/${kind}`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => (r.ok ? r.blob() : Promise.reject()))
      .then((b) => { if (dead) return; url = URL.createObjectURL(b); setSrc(url); setSt("ok"); })
      .catch(() => { if (!dead) setSt("none"); });
    return () => { dead = true; if (url) URL.revokeObjectURL(url); };
  }, [id, kind, token]);
  return (
    <div style={{ marginTop: 10 }}>
      <p style={{ fontFamily: "system-ui", fontSize: 11, fontWeight: 800, letterSpacing: ".1em", color: "#6a7a72" }}>{label}</p>
      {st === "loading" && <div className="pm-sk" style={{ height: 90 }} />}
      {st === "none" && <p style={{ fontSize: 13, color: "#8a978f" }}>Not uploaded</p>}
      {st === "ok" && <img className="ar-img" src={src} alt={label} onClick={() => window.open(src, "_blank")} />}
    </div>
  );
}

export default function ApplicationReview({ id, onClose, onDone }) {
  const { token, user } = useAuth();
  const api = useApi(token);
  const [a, setA] = useState(null);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState("");
  const [burst, setBurst] = useState([]);
  const [sealed, setSealed] = useState(false);
  const say = (m) => { setToast(m); setTimeout(() => setToast(""), 2600); };

  useEffect(() => {
    api(`/api/hostel-requests/${id}`).then((r) => { if (r.ok) setA(r.data); else { say(r.data.message || "Could not open"); onClose(); } });
  }, [id, api]);

  const stamp = async (kind) => {
    if (kind === "reject" && !note.trim()) return say("Please write the reason for rejecting");
    setBusy(true);
    const r = await api(`/api/hostel-requests/${id}/${kind}`, "POST", { note });
    setBusy(false);
    if (!r.ok) return say(r.data.message || "Could not save the decision");
    setA((x) => ({ ...x, status: kind === "approve" ? "approved" : "rejected", reviewNote: note, reviewedAt: new Date().toISOString(), reviewedBy: { name: user && user.name } }));
    setSealed(true);
    if (kind === "approve") {
      setBurst(Array.from({ length: 16 }, (_, i) => ({ id: i, left: Math.random() * 100, delay: Math.random() * 0.5, e: ["\u{1F3E0}", "\u{2728}", "\u{1F389}", "\u{1F511}"][i % 4] })));
      setTimeout(() => setBurst([]), 2600);
    }
    say(kind === "approve" ? "Approved. The owner has been notified." : "Rejected. The owner has been notified.");
    setTimeout(() => onDone && onDone(), 2600);
  };

  return (
    <>
      <PremCss /><style>{CSS}</style>
      <div className="pm-ov" style={{ alignItems: "stretch", justifyContent: "flex-end", padding: 0 }} onClick={() => !busy && onClose()} />
      <aside className="ar-dr">
        <div style={{ padding: 18, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <p style={{ fontWeight: 800, color: "#0F1F1C" }}>Application review</p>
          <button onClick={onClose} aria-label="Close" style={{ fontSize: 24, background: "none", border: 0, cursor: "pointer" }}><MdClose /></button>
        </div>
        <div style={{ padding: "0 18px 18px" }}>
          {!a ? <div className="pm-sk" style={{ height: 300 }} /> : (
            <ApplicationLetter a={a}>
              <Kyc id={a._id} kind="id" token={token} label="ID PROOF" />
              {a.proofImage && <Kyc id={a._id} kind="proof" token={token} label={"PROOF DOCUMENT" + (a.proofType ? " (" + a.proofType + ")" : "")} />}
              {a.ownerPhoto && <Kyc id={a._id} kind="owner" token={token} label="OWNER PHOTO" />}
            </ApplicationLetter>
          )}
        </div>
        {a && a.status === "pending" && (
          <div className="ar-bar">
            <textarea className="pm-inp" rows={2} placeholder="Remarks for the owner (required if you reject)" value={note} onChange={(e) => setNote(e.target.value)} />
            <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
              <button className="pm-btn" disabled={busy} onClick={() => stamp("reject")} style={{ flex: 1, background: "#fff", color: "#d62828", border: "2px solid #d62828" }}><MdCancel /> Stamp REJECTED</button>
              <button className="pm-btn" disabled={busy} onClick={() => stamp("approve")} style={{ flex: 1, background: "#0b8a5f", color: "#fff" }}><MdCheckCircle /> {busy ? "Stamping..." : "Stamp APPROVED"}</button>
            </div>
          </div>
        )}
        {sealed && <div className="ar-bar" style={{ textAlign: "center", fontWeight: 700, color: "#0F1F1C" }}>Decision recorded. The Hostel Admin can see this stamped letter in My Applications.</div>}
      </aside>
      {burst.map((b) => <span key={b.id} className="ar-fall" style={{ left: b.left + "%", animationDelay: b.delay + "s" }}>{b.e}</span>)}
      <Toast msg={toast} />
    </>
  );
}
