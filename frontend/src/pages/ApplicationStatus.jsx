import { useState } from "react";
import { Link } from "react-router-dom";
import { BrandMark } from "../components/auth/AuthShell";
import { API } from "../components/ui/Premium";
import ApplicationLetter, { refNo } from "../components/ui/ApplicationLetter";
import { MdSearch, MdArrowBack, MdEmail, MdLock, MdVisibility, MdVisibilityOff, MdCheck } from "react-icons/md";

const ST = { approved: ["#1FCB8D", "Approved"], rejected: ["#FF6B3D", "Rejected"], pending: ["#F5B400", "Under review"] };

const CSS = `
.t2{min-height:100vh;background:#F3F6F1;font-family:'Manrope','Segoe UI',system-ui,sans-serif;color:#14201C}
.t2-hero{position:relative;overflow:hidden;background:linear-gradient(165deg,#0B1814,#0F2A22 60%,#124536 130%);color:#fff;padding:22px 20px 110px}
.t2-hero::before{content:"";position:absolute;inset:0;background-image:radial-gradient(rgba(125,249,193,.18) 1px,transparent 1px);background-size:26px 26px;opacity:.35}
.t2-hero::after{content:"";position:absolute;right:-80px;top:-100px;width:320px;height:320px;border-radius:50%;background:rgba(31,203,141,.3);filter:blur(50px)}
.t2-w{max-width:880px;margin:0 auto;position:relative;z-index:1}
.t2-top{display:flex;justify-content:space-between;align-items:center;gap:12px}
.t2-brand{display:inline-flex;align-items:center;gap:10px;text-decoration:none;font:800 22px 'Sora',sans-serif;letter-spacing:-.03em;color:#fff}
.t2-brand span{color:#7DF9C1}
.t2-back{display:inline-flex;align-items:center;gap:6px;color:#7DF9C1;font-weight:700;font-size:14px;text-decoration:none}
.t2-k{margin-top:30px;font-size:12px;font-weight:800;letter-spacing:.16em;text-transform:uppercase;color:#7DF9C1}
.t2-h{font:800 clamp(30px,4.4vw,46px) 'Sora',sans-serif;letter-spacing:-.04em;line-height:1.08;margin-top:6px}
.t2-p{color:rgba(255,255,255,.75);margin-top:8px;max-width:520px}
.t2-body{max-width:880px;margin:-74px auto 0;padding:0 16px 70px;position:relative;z-index:2}
.t2-card{background:#fff;border:1px solid #E3E9DF;border-radius:26px;padding:26px;box-shadow:0 26px 50px -30px rgba(20,32,28,.4)}
.t2-form{display:grid;grid-template-columns:1fr 1fr auto;gap:12px;align-items:end}
@media (max-width:760px){.t2-form{grid-template-columns:1fr}}
.t2-l{display:block;font-size:13px;font-weight:700;color:#33463d;margin-bottom:6px}
.t2-f{position:relative}
.t2-f svg.i{position:absolute;left:14px;top:14px;font-size:20px;color:#8DA096}
.t2-i{width:100%;background:#fff;border:1.5px solid #E0E7DC;border-radius:14px;padding:13px 44px 13px 44px;color:#14201C;font:500 15px 'Manrope',sans-serif;outline:none;transition:border-color .2s,box-shadow .2s}
.t2-i:focus{border-color:#1FCB8D;box-shadow:0 0 0 4px rgba(31,203,141,.18)}
.t2-eye{position:absolute;right:10px;top:11px;background:none;border:0;color:#8DA096;font-size:22px;cursor:pointer}
.t2-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:50px;padding:0 24px;border-radius:14px;border:0;background:#0F3D2E;color:#fff;font:800 15px 'Manrope',sans-serif;cursor:pointer;transition:transform .15s,background .2s}
.t2-btn:hover:not(:disabled){transform:translateY(-2px);background:#145440}
.t2-btn:disabled{opacity:.5;cursor:not-allowed}
.t2-err{margin-bottom:14px;background:#FFEDEA;border:1px solid #F7C4BA;color:#B5381C;padding:12px 16px;border-radius:14px;font-size:14px}
.t2-chips{display:flex;gap:10px;flex-wrap:wrap;margin:22px 0 14px}
.t2-chip{display:inline-flex;gap:8px;align-items:center;border:1.5px solid #DDE5DA;background:#fff;color:#33463d;font:700 14px 'Manrope',sans-serif;padding:8px 16px;border-radius:99px;cursor:pointer}
.t2-chip.on{background:#0F3D2E;color:#fff;border-color:#0F3D2E}
.t2-chip small{opacity:.7;font-weight:600}
.t2-steps{display:grid;grid-template-columns:repeat(3,1fr);margin:22px 0 20px;background:#fff;border:1px solid #E3E9DF;border-radius:22px;padding:18px 10px}
.t2-s{text-align:center;position:relative}
.t2-s::before{content:"";position:absolute;top:19px;left:-50%;width:100%;height:3px;background:#E3E9DF}
.t2-s:first-child::before{display:none}
.t2-s.done::before{background:#1FCB8D}
.t2-d{position:relative;z-index:1;width:40px;height:40px;border-radius:50%;margin:0 auto;display:flex;align-items:center;justify-content:center;background:#F1F5EE;border:2px solid #DDE5DA;color:#8DA096;font:800 15px 'Sora',sans-serif}
.t2-s.done .t2-d{background:#1FCB8D;border-color:#1FCB8D;color:#fff}
.t2-s.now .t2-d{border-color:var(--c);color:var(--c);background:#fff}
.t2-s b{display:block;margin-top:8px;font-size:13.5px;font-weight:700;color:#33463d}
.t2-cta{text-align:center;margin-top:22px}
.t2-cta a{display:inline-flex;height:48px;align-items:center;padding:0 26px;border-radius:14px;background:#0F3D2E;color:#fff;font-weight:800;text-decoration:none}
`;

export default function ApplicationStatus() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [items, setItems] = useState(null);
  const [sel, setSel] = useState(0);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const check = async (e) => {
    e.preventDefault();
    setErr(""); setBusy(true);
    try {
      const res = await fetch(`${API}/api/hostel-requests/status`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d.message || "Could not check");
      setItems(d); setSel(0);
    } catch (x) { setItems(null); setErr(x.message || "Could not check"); }
    setBusy(false);
  };

  const a = items && items[sel];
  const st = a && (ST[a.status] || ST.pending);
  const decided = a && a.status !== "pending";
  const steps = ["Submitted", "Under review", decided ? st[1] : "Decision"];

  return (
    <div className="t2">
      <style>{CSS}</style>
      <div className="t2-hero">
        <div className="t2-w">
          <div className="t2-top">
            <Link to="/" className="t2-brand"><BrandMark size={36} />Hostel<span>Cloud</span></Link>
            <Link to="/login" className="t2-back"><MdArrowBack /> Back to login</Link>
          </div>
          <p className="t2-k">Hostel owners</p>
          <h1 className="t2-h">Track your application</h1>
          <p className="t2-p">Use the email and password from your application form to see where it stands.</p>
        </div>
      </div>

      <div className="t2-body">
        <div className="t2-card">
          {err && <div className="t2-err">{err}</div>}
          <form className="t2-form" onSubmit={check}>
            <div>
              <label className="t2-l">Email</label>
              <div className="t2-f"><MdEmail className="i" /><input className="t2-i" type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" /></div>
            </div>
            <div>
              <label className="t2-l">Password</label>
              <div className="t2-f">
                <MdLock className="i" />
                <input className="t2-i" type={show ? "text" : "password"} placeholder="Your application password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
                <button type="button" className="t2-eye" onClick={() => setShow((v) => !v)} aria-label="Show or hide password">{show ? <MdVisibilityOff /> : <MdVisibility />}</button>
              </div>
            </div>
            <button className="t2-btn" disabled={busy || !email || !password}><MdSearch /> {busy ? "Checking..." : "Check status"}</button>
          </form>
        </div>

        {a && (
          <div>
            {items.length > 1 && (
              <div className="t2-chips">
                {items.map((x, i) => <button key={x._id} className={"t2-chip" + (i === sel ? " on" : "")} onClick={() => setSel(i)}>{x.hostelName} <small>{refNo(x)}</small></button>)}
              </div>
            )}
            <div className="t2-steps">
              {steps.map((t, i) => {
                const done = i < 2 && (i === 0 || true) ? (i === 0 || decided || false) : decided;
                const now = !decided && i === 1;
                return (
                  <div key={t} className={"t2-s" + (done || (i === 2 && decided) ? " done" : "") + (now ? " now" : "")} style={{ "--c": st[0] }}>
                    <span className="t2-d">{done || (i === 2 && decided) ? <MdCheck /> : i + 1}</span>
                    <b>{t}</b>
                  </div>
                );
              })}
            </div>
            <ApplicationLetter a={a} />
            {a.status === "approved" && <div className="t2-cta"><Link to="/login">Log in as Hostel Admin</Link></div>}
          </div>
        )}
      </div>
    </div>
  );
}
