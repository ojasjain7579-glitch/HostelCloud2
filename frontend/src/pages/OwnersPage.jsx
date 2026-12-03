import { useEffect } from "react";
import { Link } from "react-router-dom";
import { BrandMark } from "../components/auth/AuthShell";
import { MdArrowForward } from "react-icons/md";

const FEATURES = [
  ["\u{1F6CF}\uFE0F", "Rooms, floors and beds", "Set up every room and see who sleeps where, live.", "#E1F5EA"],
  ["\u{1F4B8}", "Rent and receipts", "Bills, late fees and payment history without a ledger.", "#FFF1CF"],
  ["\u{1F4EE}", "Complaint box", "Students raise it, wardens fix it, you watch how it goes.", "#FFE3DA"],
  ["\u{1F9D1}\u200D\u{1F4BC}", "Your own wardens", "Appoint wardens for your hostel. They only see your hostel.", "#E3EEFF"],
  ["\u2705", "Verified listing", "A KYC checked listing with the HostelCloud verified seal.", "#E8E3FF"],
  ["\u{1F4E3}", "Announcements", "Reach all students or wardens in one tap.", "#FFE1EE"],
];
const STEPS = [
  ["1", "Apply", "Fill the form, verify your email and upload your ID."],
  ["2", "Get verified", "Our team reviews your documents and stamps your application."],
  ["3", "Go live", "Log in as Hostel Admin and start managing your hostel."],
];
const FAQ = [
  ["Which documents do I need?", "An ID proof (Aadhar, PAN, Voter ID or Driving licence). An ownership or rent proof is optional but helps us approve faster."],
  ["Who can see my documents?", "Only the HostelCloud review team. They are never shown to students."],
  ["Can I list more than one hostel?", "Yes. After your first hostel is approved you can apply for more from your Hostel Admin account. Your ID is reused."],
  ["Can I add my own wardens?", "Yes. You create and remove the wardens of your hostel yourself. They can only see your hostel."],
  ["How do I know my application status?", "Use Track your application with the email and password from your form, or just log in once it is approved."],
];
const BARS = [38, 52, 44, 66, 58, 82, 74];

const CSS = `
.ow{background:#F3F6F1;color:#14201C;font-family:'Manrope','Segoe UI',system-ui,sans-serif;min-height:100vh}
.ow a{text-decoration:none}
.ow-nav{position:sticky;top:0;z-index:20;background:rgba(243,246,241,.9);backdrop-filter:blur(12px);border-bottom:1px solid #E3E9DF}
.ow-nav>div{max-width:1120px;margin:0 auto;padding:12px 20px;display:flex;align-items:center;gap:16px}
.ow-brand{display:inline-flex;align-items:center;gap:10px;font:800 21px 'Sora',sans-serif;letter-spacing:-.03em;color:#14201C}
.ow-brand span{color:#0B7A55}
.ow-sp{flex:1}
.ow-lk{color:#33463d;font-weight:700;font-size:14px}
.ow-lk:hover{color:#0B7A55}
@media (max-width:640px){.ow-lk{display:none}}
.ow-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:48px;padding:0 24px;border-radius:14px;font-weight:800;font-size:15px;transition:transform .15s,background .2s}
.ow-btn:hover{transform:translateY(-2px)}
.ow-btn.main{background:#7DF9C1;color:#06130F}
.ow-btn.main:hover{background:#9bffd2}
.ow-btn.ghost{border:1.5px solid rgba(255,255,255,.35);color:#fff}
.ow-btn.dk{background:#0F3D2E;color:#fff}
.ow-btn.dk:hover{background:#145440}
.ow-hero{position:relative;overflow:hidden;background:linear-gradient(165deg,#0B1814,#0F2A22 55%,#124536 130%);color:#fff}
.ow-hero::before{content:"";position:absolute;inset:0;background-image:radial-gradient(rgba(125,249,193,.18) 1px,transparent 1px);background-size:26px 26px;opacity:.35}
.ow-hero::after{content:"";position:absolute;right:-90px;top:-110px;width:380px;height:380px;border-radius:50%;background:rgba(31,203,141,.32);filter:blur(56px)}
.ow-hi{position:relative;z-index:1;max-width:1120px;margin:0 auto;padding:64px 20px 80px;display:grid;grid-template-columns:1.05fr .95fr;gap:40px;align-items:center}
@media (max-width:920px){.ow-hi{grid-template-columns:minmax(0,1fr);padding:46px 20px 60px}}
.ow-tag{display:inline-flex;gap:8px;align-items:center;font-size:12px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:#7DF9C1;background:rgba(125,249,193,.12);border:1px solid rgba(125,249,193,.35);padding:6px 14px;border-radius:99px}
.ow-h{font:800 clamp(34px,5.4vw,62px) 'Sora',sans-serif;letter-spacing:-.045em;line-height:1.03;margin-top:18px}
.ow-h span{color:#7DF9C1}
.ow-p{color:rgba(255,255,255,.78);font-size:17px;margin-top:16px;max-width:520px;line-height:1.6}
.ow-cta{display:flex;gap:12px;flex-wrap:wrap;margin-top:28px}
.ow-note{margin-top:16px;font-size:14px;color:rgba(255,255,255,.65)}
.ow-note a{color:#7DF9C1;font-weight:700}
.ow-mock{background:#fff;color:#14201C;border-radius:24px;box-shadow:0 40px 60px -30px rgba(0,0,0,.7);overflow:hidden;animation:ow-fl 7s ease-in-out infinite}
@keyframes ow-fl{0%,100%{transform:translateY(0) rotate(-1deg)}50%{transform:translateY(-10px) rotate(1deg)}}
.mk-bar{display:flex;align-items:center;gap:6px;padding:12px 16px;background:#0F3D2E;color:rgba(255,255,255,.8);font-size:12px;font-weight:700}
.mk-bar i{width:9px;height:9px;border-radius:50%;background:#7DF9C1;opacity:.8}
.mk-bar i:nth-child(2){background:#F5B400}
.mk-bar i:nth-child(3){background:#FF6B3D}
.mk-bar span{margin-left:8px}
.mk-body{padding:16px}
.mk-g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.mk-k{background:#F6F9F3;border:1px solid #E3E9DF;border-radius:14px;padding:10px 12px}
.mk-k small{display:block;font-size:11px;color:#5B6E65;font-weight:700}
.mk-k b{display:block;font:800 20px 'Sora',sans-serif;letter-spacing:-.03em;margin-top:2px}
.mk-pg{height:5px;border-radius:9px;background:#E3E9DF;margin-top:8px;overflow:hidden}
.mk-pg i{display:block;height:100%;background:#1FCB8D;border-radius:9px}
.mk-ch{display:flex;align-items:flex-end;gap:8px;height:96px;margin-top:14px;padding:10px 12px 0;background:#F6F9F3;border:1px solid #E3E9DF;border-radius:14px}
.mk-ch i{flex:1;border-radius:7px 7px 3px 3px;background:linear-gradient(180deg,#1FCB8D,#0F3D2E)}
.mk-lb{font-size:11.5px;color:#8DA096;font-weight:700;margin-top:10px;text-align:center}
.ow-sec{max-width:1120px;margin:0 auto;padding:72px 20px 0}
.ow-sec h2{font:800 clamp(28px,3.6vw,40px) 'Sora',sans-serif;letter-spacing:-.035em}
.ow-sec .lead{color:#5B6E65;margin-top:8px;font-size:16px}
.ow-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px;margin-top:28px}
@media (max-width:900px){.ow-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:560px){.ow-grid{grid-template-columns:minmax(0,1fr)}}
.ow-f{background:#fff;border:1px solid #E3E9DF;border-radius:22px;padding:22px;transition:transform .2s,box-shadow .2s}
.ow-f:hover{transform:translateY(-4px);box-shadow:0 24px 38px -26px rgba(20,32,28,.5)}
.ow-f em{font-style:normal;width:52px;height:52px;border-radius:17px;display:flex;align-items:center;justify-content:center;font-size:27px;transform:rotate(-6deg)}
.ow-f h3{font:800 18px 'Sora',sans-serif;margin-top:14px;letter-spacing:-.02em}
.ow-f p{color:#5B6E65;margin-top:6px;font-size:14.5px;line-height:1.55}
.ow-st{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px;margin-top:28px}
@media (max-width:760px){.ow-st{grid-template-columns:minmax(0,1fr)}}
.ow-s{background:#fff;border:1px solid #E3E9DF;border-radius:22px;padding:22px}
.ow-s i{font:800 15px 'Sora',sans-serif;font-style:normal;width:38px;height:38px;border-radius:50%;background:#0F3D2E;color:#7DF9C1;display:flex;align-items:center;justify-content:center}
.ow-s h3{font:800 18px 'Sora',sans-serif;margin-top:12px}
.ow-s p{color:#5B6E65;margin-top:6px;font-size:14.5px}
.ow-faq{margin-top:24px;display:grid;gap:10px}
.ow-faq details{background:#fff;border:1px solid #E3E9DF;border-radius:18px;padding:16px 20px}
.ow-faq summary{cursor:pointer;font-weight:800;font-size:15.5px;list-style:none;display:flex;justify-content:space-between;gap:10px}
.ow-faq summary::-webkit-details-marker{display:none}
.ow-faq summary::after{content:"+";font-size:22px;line-height:1;color:#0B7A55}
.ow-faq details[open] summary::after{content:"\\2212"}
.ow-faq p{margin-top:10px;color:#5B6E65;line-height:1.6;font-size:14.5px}
.ow-band{margin:72px auto 0;max-width:1120px;padding:0 20px}
.ow-band>div{border-radius:30px;padding:40px 34px;background:linear-gradient(135deg,#0F3D2E,#17604A);color:#fff;display:flex;gap:20px;align-items:center;justify-content:space-between;flex-wrap:wrap}
.ow-band h2{font:800 clamp(26px,3.4vw,36px) 'Sora',sans-serif;letter-spacing:-.035em;max-width:560px}
.ow-band p{color:rgba(255,255,255,.75);margin-top:8px}
.ow-foot{max-width:1120px;margin:0 auto;padding:36px 20px 50px;display:flex;justify-content:space-between;gap:14px;flex-wrap:wrap;color:#6f8379;font-size:14px}
.ow-r{opacity:0;transform:translateY(22px);transition:opacity .6s ease,transform .6s ease}
.ow-r.in{opacity:1;transform:none}
@media (prefers-reduced-motion:reduce){.ow-mock{animation:none}.ow-r{opacity:1;transform:none;transition:none}}
`;

export default function OwnersPage() {
  useEffect(() => {
    const els = document.querySelectorAll(".ow-r");
    if (typeof IntersectionObserver === "undefined") { els.forEach((e) => e.classList.add("in")); return undefined; }
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.12 });
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, []);

  return (
    <div className="ow">
      <style>{CSS}</style>
      <header className="ow-nav">
        <div>
          <Link to="/" className="ow-brand"><BrandMark size={34} />Hostel<span>Cloud</span></Link>
          <span className="ow-sp" />
          <Link to="/" className="ow-lk">For students</Link>
          <Link to="/application-status" className="ow-lk">Track application</Link>
          <Link to="/login" className="ow-lk">Owner login</Link>
          <Link to="/list-your-hostel" className="ow-btn dk" style={{ height: 40, padding: "0 16px", fontSize: 14 }}>List your hostel</Link>
        </div>
      </header>

      <section className="ow-hero">
        <div className="ow-hi">
          <div>
            <span className="ow-tag">{"\u{1F3E2}"} For hostel owners</span>
            <h1 className="ow-h">Run your hostel. <span>Fill every bed.</span></h1>
            <p className="ow-p">List your hostel on HostelCloud, get it verified and manage rooms, wardens, rent and complaints from one clean dashboard.</p>
            <div className="ow-cta">
              <Link to="/list-your-hostel" className="ow-btn main">List your hostel <MdArrowForward /></Link>
              <Link to="/login" className="ow-btn ghost">I already have an account</Link>
            </div>
            <p className="ow-note">Already applied? <Link to="/application-status">Track your application</Link></p>
          </div>
          <div aria-hidden="true">
            <div className="ow-mock">
              <div className="mk-bar"><i /><i /><i /><span>HostelCloud | Hostel Admin</span></div>
              <div className="mk-body">
                <div className="mk-g">
                  <div className="mk-k"><small>Occupancy</small><b>86%</b><div className="mk-pg"><i style={{ width: "86%" }} /></div></div>
                  <div className="mk-k"><small>Rent collected</small><b>{"\u20B9"}2.4L</b><div className="mk-pg"><i style={{ width: "64%", background: "#F5B400" }} /></div></div>
                  <div className="mk-k"><small>Complaints solved</small><b>92%</b><div className="mk-pg"><i style={{ width: "92%", background: "#F0529C" }} /></div></div>
                </div>
                <div className="mk-ch">{BARS.map((h, i) => <i key={i} style={{ height: h + "%" }} />)}</div>
                <p className="mk-lb">Sample preview of your dashboard</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="ow-sec ow-r">
        <h2>Everything a hostel needs</h2>
        <p className="lead">One place for the work that used to live in registers, chats and spreadsheets.</p>
        <div className="ow-grid">
          {FEATURES.map((f) => (
            <div className="ow-f" key={f[1]}><em style={{ background: f[3] }}>{f[0]}</em><h3>{f[1]}</h3><p>{f[2]}</p></div>
          ))}
        </div>
      </section>

      <section className="ow-sec ow-r">
        <h2>How it works</h2>
        <p className="lead">Three steps from application to your first student.</p>
        <div className="ow-st">
          {STEPS.map((s) => (<div className="ow-s" key={s[0]}><i>{s[0]}</i><h3>{s[1]}</h3><p>{s[2]}</p></div>))}
        </div>
      </section>

      <section className="ow-sec ow-r">
        <h2>Questions owners ask</h2>
        <div className="ow-faq">
          {FAQ.map((q) => (<details key={q[0]}><summary>{q[0]}</summary><p>{q[1]}</p></details>))}
        </div>
      </section>

      <section className="ow-band ow-r">
        <div>
          <div><h2>Ready to list your hostel?</h2><p>It takes a few minutes. You can check the result any time.</p></div>
          <div className="ow-cta" style={{ marginTop: 0 }}>
            <Link to="/list-your-hostel" className="ow-btn main">List your hostel</Link>
            <Link to="/login" className="ow-btn ghost">Owner login</Link>
          </div>
        </div>
      </section>

      <footer className="ow-foot">
        <span>HostelCloud | Verified hostel platform</span>
        <span><Link to="/application-status" style={{ color: "#0B7A55", fontWeight: 700 }}>Track your application</Link></span>
      </footer>
    </div>
  );
}
