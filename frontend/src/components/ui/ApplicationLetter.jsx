import { useRef, useState, useEffect } from "react";
import { MdPrint } from "react-icons/md";

const TYPE = { boys: "Boys", girls: "Girls", coed: "Co-ed" };
const ID = { aadhar: "Aadhar", pan: "PAN", voter: "Voter ID", driving: "Driving licence" };
const fmt = (d) => (d ? new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }) : "");
const fmtShort = (d) => (d ? new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }).toUpperCase() : "");
export const refNo = (a) => "HC-" + new Date(a.createdAt || Date.now()).getFullYear() + "-" + String(a._id || "000000").slice(-6).toUpperCase();
const listingNo = (a) => (a.hostel ? "HCH-" + String(a.hostel._id || a.hostel).slice(-6).toUpperCase() : "");

const CSS = `
.al-wrap{max-width:820px;margin:0 auto}
.al-actions{display:flex;justify-content:flex-end;gap:10px;margin-bottom:12px}
.al-btn{display:inline-flex;align-items:center;gap:8px;font:800 13px system-ui,sans-serif;padding:10px 18px;border-radius:999px;border:0;cursor:pointer;background:#0F1F1C;color:#fff}
.al-btn:hover{background:#16302B}
.al-sheet{position:relative;background:#fffef9;color:#17241f;font-family:Georgia,"Times New Roman",serif;padding:44px 50px 38px;border:1px solid #d9d2b8;box-shadow:0 22px 50px -24px rgba(0,0,0,.5);overflow:hidden;background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='26' height='26'><path d='M0 13 L13 0 L26 13 L13 26Z' fill='none' stroke='%230F8A5F' stroke-opacity='.06'/></svg>")}
.al-sheet::before{content:"";position:absolute;inset:10px;border:2px solid #0F1F1C;pointer-events:none}
.al-sheet::after{content:"";position:absolute;inset:16px;border:1px solid #0F8A5F;pointer-events:none}
.al-wm{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font:900 92px system-ui,sans-serif;letter-spacing:.18em;color:rgba(15,138,95,.045);transform:rotate(-26deg);pointer-events:none;white-space:nowrap}
.al-in{position:relative;z-index:1}
.al-top{display:flex;justify-content:space-between;align-items:flex-start;gap:14px;flex-wrap:wrap;padding-bottom:12px;border-bottom:3px double #0F1F1C}
.al-brand{display:flex;align-items:center;gap:12px}
.al-name{font:800 26px system-ui,sans-serif;letter-spacing:-.02em;color:#0F1F1C;line-height:1}
.al-name b{color:#0F8A5F}
.al-tag{font:600 10.5px system-ui,sans-serif;letter-spacing:.2em;text-transform:uppercase;color:#5b6d65;margin-top:5px}
.al-meta{font:12px system-ui,sans-serif;color:#41524a;text-align:right;line-height:1.7}
.al-meta b{color:#0F1F1C}
.al-kick{margin-top:22px;text-align:center;font:800 11px system-ui,sans-serif;letter-spacing:.34em;color:#0F8A5F;text-transform:uppercase}
.al-h{margin-top:6px;text-align:center;font:700 27px Georgia,serif;letter-spacing:.08em;text-transform:uppercase;color:#0F1F1C}
.al-orn{display:flex;align-items:center;justify-content:center;gap:10px;margin:10px 0 4px;color:#0F8A5F}
.al-orn i{display:block;height:1px;width:90px;background:linear-gradient(90deg,transparent,#0F8A5F)}
.al-orn i:last-child{background:linear-gradient(270deg,transparent,#0F8A5F)}
.al-to{margin-top:20px;font-size:14px;line-height:1.6}
.al-subj{margin:16px 0 0;font:700 14px Georgia,serif;text-decoration:underline;text-underline-offset:4px}
.al-p{margin-top:12px;font-size:14px;line-height:1.75;text-align:justify}
.al-tbl{margin-top:16px;border:1px solid #cfc7a9;border-radius:4px;overflow:hidden}
.al-tr{display:grid;grid-template-columns:170px 1fr;font-size:13.5px;border-top:1px solid #e4ddc3}
.al-tr:first-child{border-top:0}
.al-tr span{padding:8px 12px}
.al-tr span:first-child{background:#f4f1e2;font:700 11px system-ui,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#4a5b53;display:flex;align-items:center}
.al-tr span:last-child{word-break:break-word}
.al-st{margin-top:18px;font:800 11px system-ui,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#0F8A5F}
.al-ol{margin:8px 0 0 18px;padding:0;font-size:13px;line-height:1.7;color:#2a3a34}
.al-note{margin-top:14px;font-size:13.5px;background:#fbf4d6;border-left:4px solid #d4a72c;padding:9px 13px;border-radius:2px}
.al-foot{margin-top:26px;display:flex;justify-content:space-between;align-items:flex-end;gap:18px;flex-wrap:wrap}
.al-sig{min-width:230px;font-size:12.5px;color:#41524a}
.al-sig .sg{font:italic 700 26px "Brush Script MT","Segoe Script",cursive;color:#0F2F6B;border-bottom:1px solid #17241f;padding:2px 0 2px;margin-top:18px}
.al-sig b{display:block;margin-top:5px;font:800 12px system-ui,sans-serif;color:#0F1F1C}
.al-seal{margin-bottom:-6px}
.al-stamp{transform:rotate(-11deg);mix-blend-mode:multiply;opacity:.93;animation:al-thud .8s cubic-bezier(.2,1.5,.4,1) both}
@keyframes al-thud{0%{opacity:0;transform:rotate(-11deg) scale(3.2)}55%{opacity:1;transform:rotate(-11deg) scale(.9)}100%{opacity:.93;transform:rotate(-11deg) scale(1)}}
.al-wait{font:900 12px system-ui,sans-serif;letter-spacing:.16em;color:#b8860b;border:2px dashed #d4a72c;border-radius:10px;padding:12px 18px;transform:rotate(-6deg)}
.al-end{margin-top:20px;padding-top:10px;border-top:1px solid #cfc7a9;display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;font:10.5px system-ui,sans-serif;color:#6a7a72;letter-spacing:.03em}
.al-ann{margin-top:16px}
.al-micro{margin-top:8px;font:700 5px system-ui,sans-serif;letter-spacing:.18em;color:#8aa095;white-space:nowrap;overflow:hidden;text-transform:uppercase}
.al-void{position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(-45deg,transparent 0 22px,rgba(15,138,95,.035) 22px 23px)}
.al-secure{margin-top:22px;display:grid;grid-template-columns:auto 1fr;gap:16px;align-items:center;padding:14px 16px;border:1.5px solid #0F3D2E;border-radius:14px;background:repeating-linear-gradient(135deg,#f6f9f3 0 8px,#fbfdf9 8px 16px)}
.al-secure img{width:104px;height:104px;border:1px solid #cfc7a9;border-radius:6px;background:#fff}
.al-qrph{width:104px;height:104px;border:1.5px dashed #b9c4b3;border-radius:6px;display:flex;align-items:center;justify-content:center;text-align:center;font:700 10.5px system-ui,sans-serif;color:#7a8f85;padding:6px}
.al-secure h5{font:800 11px system-ui,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#0F8A5F;margin:0 0 4px}
.al-code{font:800 20px 'Courier New',monospace;letter-spacing:.08em;color:#0F1F1C}
.al-secure p{margin:4px 0 0;font:500 11.5px/1.5 system-ui,sans-serif;color:#41524a}
.al-url{word-break:break-all;font:600 10px 'Courier New',monospace!important;color:#6a7a72!important}
.al-seal{position:relative}
.al-seal svg{position:relative;z-index:1}
.al-holo{position:absolute;right:-6px;bottom:-12px;width:136px;height:136px;border-radius:50%;background:conic-gradient(from 20deg,#7DF9C1,#7ab8ff,#e0a8ff,#ffd98a,#7DF9C1);opacity:.3;filter:blur(2px)}
@media (max-width:560px){.al-secure{grid-template-columns:1fr}}
@media (max-width:620px){.al-sheet{padding:32px 22px 28px}.al-tr{grid-template-columns:1fr}.al-tr span:first-child{padding-bottom:2px}.al-h{font-size:21px}.al-wm{font-size:50px}.al-meta{text-align:left}}
@media (prefers-reduced-motion:reduce){.al-stamp{animation:none}}
`;

const PRINT = `
@page{size:A4;margin:9mm}
*{-webkit-print-color-adjust:exact;print-color-adjust:exact}
html,body{margin:0;background:#fff}
.al-sheet{box-shadow:none;margin:0 auto;max-width:none}
.al-stamp{animation:none}
`;

function Seal({ kind, date }) {
  const ok = kind === "approved";
  const c = ok ? "#0B7A55" : "#C62828";
  const word = ok ? "APPROVED" : "REJECTED";
  const pts = [];
  for (let i = 0; i < 64; i++) {
    const ang = (i * Math.PI * 2) / 64;
    const r = i % 2 ? 93 : 101;
    pts.push((110 + r * Math.cos(ang)).toFixed(1) + "," + (110 + r * Math.sin(ang)).toFixed(1));
  }
  const pid = "arc-" + kind;
  return (
    <svg className={"al-stamp " + kind} viewBox="0 0 220 220" width="176" height="176" role="img" aria-label={word}>
      <defs>
        <path id={pid} d="M110,110 m-76,0 a76,76 0 1,1 152,0 a76,76 0 1,1 -152,0" />
        <filter id={"rough-" + kind} x="-6%" y="-6%" width="112%" height="112%">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="7" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="2.4" />
        </filter>
      </defs>
      <g filter={"url(#rough-" + kind + ")"} fill="none" stroke={c}>
        <polygon points={pts.join(" ")} strokeWidth="2.2" strokeLinejoin="round" />
        <circle cx="110" cy="110" r="87" strokeWidth="2.6" />
        <circle cx="110" cy="110" r="63" strokeWidth="1.8" />
        <circle cx="110" cy="110" r="59" strokeWidth=".8" strokeDasharray="2 3" />
        <text fill={c} stroke="none" fontSize="11" fontWeight="800" letterSpacing="2.4" fontFamily="system-ui,Arial,sans-serif">
          <textPath href={"#" + pid} startOffset="0" textLength="468" lengthAdjust="spacing">HOSTELCLOUD * VERIFIED HOSTEL REGISTRY * OFFICIAL *</textPath>
        </text>
        {ok ? (
          <g fill={c} stroke="none">
            <path d="M110 66 L131 84 V101 H89 V84 Z" />
            <rect x="103" y="88" width="14" height="13" fill="#fffef9" />
            <path d="M104 62 L110 57 L116 62" fill="none" stroke={c} strokeWidth="2" />
          </g>
        ) : (
          <g stroke={c} strokeWidth="5" strokeLinecap="round"><path d="M96 70 L124 98" /><path d="M124 70 L96 98" /></g>
        )}
        <text x="110" y="127" textAnchor="middle" fill={c} stroke="none" fontSize="21" fontWeight="900" letterSpacing="1.5" fontFamily="system-ui,Arial,sans-serif">{word}</text>
        <line x1="76" x2="144" y1="134" y2="134" strokeWidth="1.2" />
        <text x="110" y="149" textAnchor="middle" fill={c} stroke="none" fontSize="10.5" fontWeight="700" letterSpacing="1.2" fontFamily="system-ui,Arial,sans-serif">{date}</text>
        <text x="110" y="162" textAnchor="middle" fill={c} stroke="none" fontSize="7.5" fontWeight="700" letterSpacing="2.2" fontFamily="system-ui,Arial,sans-serif">HOSTELCLOUD</text>
      </g>
    </svg>
  );
}

const Mark = ({ size = 46 }) => (
  <svg width={size} height={size} viewBox="0 0 44 44" fill="none" aria-hidden="true">
    <rect width="44" height="44" rx="13" fill="#0F1F1C" />
    <path d="M11 21.5 22 12l11 9.5V32a1 1 0 0 1-1 1H12a1 1 0 0 1-1-1V21.5Z" fill="#7DF9C1" />
    <circle cx="22" cy="23" r="3.2" fill="#0F1F1C" />
    <rect x="21" y="25" width="2" height="5" rx="1" fill="#0F1F1C" />
  </svg>
);

export default function ApplicationLetter({ a, children }) {
  const ref = useRef(null);
  const [qr, setQr] = useState("");
  const verifyUrl = a.verifyCode ? window.location.origin + "/verify/" + a._id + "?c=" + a.verifyCode : "";
  useEffect(() => {
    let dead = false;
    if (!verifyUrl) { setQr(""); return undefined; }
    import("qrcode")
      .then((m) => (m.default || m).toDataURL(verifyUrl, { margin: 1, width: 132, color: { dark: "#0F3D2E", light: "#FFFFFF" } }))
      .then((u) => { if (!dead) setQr(u); })
      .catch(() => {});
    return () => { dead = true; };
  }, [verifyUrl]);
  const status = a.status || "pending";
  const approved = status === "approved";
  const rejected = status === "rejected";
  const addr = [a.address, a.locality, a.city, a.state, a.pincode].filter(Boolean).join(", ");
  const by = (a.reviewedBy && a.reviewedBy.name) || "Verification Team";
  const first = (a.ownerName || "Applicant").split(" ")[0];

  const title = approved ? "Certificate of Registration" : rejected ? "Application Decision Notice" : "Acknowledgement Receipt";
  const sub = approved ? "Approval Letter" : rejected ? "Registration not approved" : "Application received";

  const rows = [
    ["Hostel name", a.hostelName],
    ["Hostel type", TYPE[a.type] || a.type],
    ["Location", addr],
    approved ? ["Listing ID", listingNo(a)] : null,
    ["Owner", a.ownerName],
    ["Registered email", a.ownerEmail],
    ["Mobile", a.ownerPhone],
    a.idNumber ? [(ID[a.idType] || "ID") + " (masked)", a.idNumber] : null,
    a.registrationNumber ? ["Registration no.", a.registrationNumber] : null,
    (a.facilities || []).length ? ["Facilities", a.facilities.join(", ")] : null,
    a.rentMax ? ["Rent range", "\u20B9" + a.rentMin + " to \u20B9" + a.rentMax + " per month"] : null,
    a.estimatedBeds ? ["Approx. beds", a.estimatedBeds] : null,
    ["Applied on", fmt(a.createdAt)],
    !a.status || status === "pending" ? null : [approved ? "Approved on" : "Decision on", fmt(a.reviewedAt)],
  ].filter((r) => r && r[1] !== "" && r[1] != null);

  const print = () => {
    const el = ref.current;
    if (!el) return;
    const clone = el.cloneNode(true);
    clone.querySelectorAll(".al-noprint").forEach((n) => n.remove());
    const w = window.open("", "_blank", "width=920,height=1150");
    if (!w) { alert("Please allow pop-ups to print the letter"); return; }
    w.document.write("<!doctype html><html><head><meta charset='utf-8'><title>HostelCloud " + refNo(a) + "</title><style>" + CSS + PRINT + "</style></head><body>" + clone.outerHTML + "</body></html>");
    w.document.close();
    setTimeout(() => { w.focus(); w.print(); }, 450);
  };

  return (
    <div className="al-wrap">
      <style>{CSS}</style>
      <div className="al-actions al-noprint">
        <button type="button" className="al-btn" onClick={print}><MdPrint size={18} /> {approved ? "Print certificate / Save PDF" : "Print / Save PDF"}</button>
      </div>

      <div className="al-sheet" ref={ref}>
        <div className="al-void" /><div className="al-wm">{approved ? "VERIFIED" : "HOSTELCLOUD"}</div>
        <div className="al-in">
          <div className="al-top">
            <div className="al-brand">
              <Mark />
              <div>
                <div className="al-name">Hostel<b>Cloud</b></div>
                <div className="al-tag">Verified hostel management platform</div>
              </div>
            </div>
            <div className="al-meta">
              <div>Reference No: <b>{refNo(a)}</b></div>
              <div>Date: <b>{fmt(approved || rejected ? a.reviewedAt || a.createdAt : a.createdAt)}</b></div>
              {a.additional && <div>Type: <b>Additional hostel</b></div>}
            </div>
          </div>

          <div className="al-micro" aria-hidden="true">{"HOSTELCLOUD VERIFIED REGISTRY ".repeat(40)}</div>
          <div className="al-kick">{approved ? "Official document" : "HostelCloud"}</div>
          <h2 className="al-h">{title}</h2>
          <div className="al-orn"><i /><span>{"\u25C6"}</span><small style={{ font: "700 11px system-ui", letterSpacing: ".2em", textTransform: "uppercase" }}>{sub}</small><span>{"\u25C6"}</span><i /></div>

          <div className="al-to">
            To,<br />
            <b>{a.ownerName}</b><br />
            Owner, {a.hostelName}<br />
            {a.ownerEmail}
          </div>

          <p className="al-subj">
            Subject: {approved ? "Approval of hostel registration on HostelCloud" : rejected ? "Decision on your hostel registration application" : "Receipt of your hostel registration application"}
          </p>

          <p className="al-p">Dear {first},</p>
          {approved && (
            <p className="al-p">
              We are pleased to inform you that your application to register <b>{a.hostelName}</b> has been reviewed by the HostelCloud verification team and is hereby <b>APPROVED</b>.
              Your hostel is now registered on the platform and visible to students, and your <b>Hostel Admin</b> account is active. You can log in with the email and password you provided in the application to manage rooms, wardens, students, rent and announcements.
            </p>
          )}
          {rejected && (
            <p className="al-p">
              Thank you for applying to register <b>{a.hostelName}</b> on HostelCloud. After careful review of the details and documents submitted, we are unable to approve this application at this time.
              The reason is recorded under Remarks below. You are welcome to submit a fresh application after correcting the points mentioned.
            </p>
          )}
          {!approved && !rejected && (
            <p className="al-p">
              We have received your application to register <b>{a.hostelName}</b>. Our verification team will review your details and documents. You will be notified as soon as a decision is recorded.
              You can check the status at any time on the Track your application page using your registered email and password.
            </p>
          )}

          <div className="al-tbl">
            {rows.map(([k, v]) => <div className="al-tr" key={k}><span>{k}</span><span>{v}</span></div>)}
          </div>

          {approved && (
            <>
              <p className="al-st">Terms of registration</p>
              <ol className="al-ol">
                <li>The details and documents submitted are true, and the owner remains responsible for keeping them accurate.</li>
                <li>The hostel must follow the HostelCloud terms for hostel owners and the local laws that apply to it.</li>
                <li>HostelCloud may suspend a listing that is found to be inaccurate, misleading or unsafe.</li>
                <li>This approval applies only to the hostel named in this letter.</li>
              </ol>
            </>
          )}

          {(approved || rejected) && a.reviewNote && <div className="al-note"><b>Remarks:</b> {a.reviewNote}</div>}

          {children && <div className="al-ann al-noprint"><p className="al-st">Annexures (visible to the review team only)</p>{children}</div>}

          <div className="al-foot">
            <div className="al-sig">
              {approved || rejected ? "Digitally signed by" : "Awaiting decision from"}
              <div className="sg">{approved || rejected ? by : "Verification Team"}</div>
              <b>Authorised Signatory</b>
              HostelCloud Verification Team
            </div>
            <div className="al-seal">{(approved || rejected) && <i className="al-holo" />}
              {approved && <Seal kind="approved" date={fmtShort(a.reviewedAt)} />}
              {rejected && <Seal kind="rejected" date={fmtShort(a.reviewedAt)} />}
              {!approved && !rejected && <div className="al-wait">UNDER REVIEW</div>}
            </div>
          </div>

          {(approved || rejected) && (
            <div className="al-secure">
              {qr ? <img src={qr} alt="Verification QR" /> : <div className="al-qrph">QR loads when online</div>}
              <div>
                <h5>Authenticity check</h5>
                <div className="al-code">{a.verifyCode || "UNSIGNED"}</div>
                <p>Scan the QR or open the link below. The page must show the same hostel name, owner and decision date as this paper. If it does not, this document is not genuine.</p>
                {verifyUrl && <p className="al-url">{verifyUrl}</p>}
              </div>
            </div>
          )}
          {!approved && !rejected && <div className="al-note">This receipt only confirms that your application was received. It is not an approval.</div>}

          <div className="al-end">
            <span>Issued electronically by HostelCloud. Valid only if the verification code and QR match the live record.</span>
            <span>Ref {refNo(a)}{approved && listingNo(a) ? " | " + listingNo(a) : ""}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
