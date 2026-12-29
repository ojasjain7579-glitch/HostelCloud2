import { useState, useEffect, useCallback, useRef } from "react";
import { useAuth } from "../../context/AuthContext";
import { useApi } from "../../components/ui/Premium";
import { HzShell, Head, Card, Num, Seg, Badge, C, inr, fmtD } from "../../components/ui/Hz";
import EmptyArt from "../../components/ui/EmptyArt";
import ReceiptModal from "../../components/rent/ReceiptModal";
import { downloadReceiptPdf } from "../../utils/receipt";
import { MdPhoneAndroid, MdCreditCard, MdAccountBalance, MdReceiptLong, MdDownload, MdClose, MdLock, MdCheck, MdShield } from "react-icons/md";

const DAY = 86400000;
const MN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const tot = (p) => Number(p.amount || 0) + Number(p.messFee || 0) + Number(p.lateFee || 0);
const ST = { paid: [C.mint, "Paid"], pending: [C.sun, "Pending"], overdue: [C.coral, "Overdue"] };
const METHODS = [["upi", "UPI", <MdPhoneAndroid />], ["card", "Card", <MdCreditCard />], ["netbanking", "Net banking", <MdAccountBalance />]];
const APPS = ["Google Pay", "PhonePe", "Paytm", "BHIM"];
const BANKS = ["State Bank of India", "HDFC Bank", "ICICI Bank", "Axis Bank", "Punjab National Bank", "Kotak Mahindra Bank"];
const STAGES = {
  upi: ["Sending the request to your UPI app", "Waiting for your approval", "Confirming with HostelCloud"],
  card: ["Contacting your bank", "Verifying the payment", "Confirming with HostelCloud"],
  netbanking: ["Opening your bank", "Verifying the payment", "Confirming with HostelCloud"],
};
const DEMO_OTP = "123456";
const when = (p) => {
  if (p.status === "paid") return "";
  if (p.lateDays > 0) return "Late by " + p.lateDays + (p.lateDays > 1 ? " days" : " day");
  const dl = Math.floor((new Date(p.dueDate) - Date.now()) / DAY);
  return dl <= 0 ? "Due today" : "Due in " + dl + (dl > 1 ? " days" : " day");
};
const fmtNum = (v) => (v.replace(/\D/g, "").slice(0, 16).match(/.{1,4}/g) || []).join(" ");
const fmtExp = (v) => { const t = v.replace(/\D/g, "").slice(0, 4); return t.length > 2 ? t.slice(0, 2) + "/" + t.slice(2) : t; };
const brand = (n) => (/^4/.test(n) ? "VISA" : /^5[1-5]/.test(n) ? "MASTERCARD" : /^6/.test(n) ? "RuPay" : "CARD");

const CSS = `
@keyframes pd-in{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}
@keyframes pd-spin{to{transform:rotate(360deg)}}
@keyframes pd-draw{from{stroke-dashoffset:60}to{stroke-dashoffset:0}}
@keyframes pd-ring{0%{transform:scale(.7);opacity:.8}100%{transform:scale(1.5);opacity:0}}
@keyframes pd-sl{from{transform:translateX(100%)}to{transform:none}}
@keyframes pd-sh{0%{transform:translateX(-130%) skewX(-18deg)}100%{transform:translateX(330%) skewX(-18deg)}}
.pd-top{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:18px}
@media (max-width:1000px){.pd-top{grid-template-columns:minmax(0,1fr)}}
.pd-top>*{min-width:0}
.pd-card{position:relative;overflow:hidden;border-radius:26px;padding:22px 24px;color:#fff;min-height:250px;background:radial-gradient(420px 240px at 0% 0%,rgba(var(--glow),.45),transparent 65%),linear-gradient(135deg,var(--h1),var(--h2));box-shadow:0 34px 60px -34px rgba(10,24,52,.95);animation:pd-in .5s backwards}
.pd-card::after{content:"";position:absolute;top:0;bottom:0;width:40%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.1),transparent);animation:pd-sh 6s ease-in-out infinite}
.pd-hd{display:flex;justify-content:space-between;align-items:center}
.pd-lg{display:inline-flex;gap:8px;align-items:center;font:800 16px 'Sora',sans-serif;letter-spacing:-.02em}
.pd-lg i{font-style:normal;color:var(--acl)}
.pd-chip{width:42px;height:31px;border-radius:7px;background:linear-gradient(135deg,#E9D8A6,#B8963E);margin-top:16px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.2)}
.pd-k{display:block;margin-top:14px;font:800 11px 'Manrope',sans-serif;letter-spacing:.18em;color:var(--acl)}
.pd-amt{display:block;font:800 clamp(38px,4.6vw,54px) 'Sora',sans-serif;letter-spacing:-.045em;line-height:1.05}
.pd-st{display:inline-block;margin-top:6px;font:800 12px 'Manrope',sans-serif;padding:4px 12px;border-radius:99px;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.28)}
.pd-st.late{background:#F43F5E;border-color:#F43F5E}
.pd-ft{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-top:20px;padding-top:14px;border-top:1px dashed rgba(255,255,255,.25)}
.pd-ft small{display:block;font:700 10px 'Manrope',sans-serif;letter-spacing:.14em;color:rgba(255,255,255,.6)}
.pd-ft span{display:block;font:700 14px 'Manrope',sans-serif;margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pd-go{position:relative;z-index:2;display:inline-flex;align-items:center;justify-content:center;gap:8px;height:50px;padding:0 30px;margin-top:18px;border:0;border-radius:14px;background:var(--acl);color:var(--dk);font:800 15.5px 'Manrope',sans-serif;cursor:pointer;transition:transform .15s}
.pd-go:hover{transform:translateY(-3px)}
.pd-go:disabled{opacity:.6;cursor:not-allowed;transform:none}
.pd-yr{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:6px;margin:6px 0 16px}
.pd-m{padding:8px 0;border-radius:9px;text-align:center;font:800 11px 'Manrope',sans-serif;background:var(--soft);color:var(--mute);border:1px solid var(--line)}
.pd-m.paid{background:var(--dk);color:var(--acl);border-color:var(--dk)}
.pd-m.due{background:#FEF3C7;color:#92400E;border-color:#FCD34D}
.pd-m.late{background:#F43F5E;color:#fff;border-color:#F43F5E}
.pd-sum{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
@media (max-width:520px){.pd-sum{grid-template-columns:minmax(0,1fr)}}
.pd-s{background:var(--soft);border:1px solid var(--line);border-radius:14px;padding:11px 13px}
.pd-s b{display:block;font:800 20px 'Sora',sans-serif;letter-spacing:-.03em}
.pd-s span{font-size:12.5px;font-weight:700;color:var(--mute)}
.pd-tb tr{animation:pd-in .45s backwards;animation-delay:calc(var(--i,0)*40ms)}
.pd-tb td b{display:block}
.pd-tb small{color:var(--mute);font-size:12px}
.pd-ac{display:flex;gap:6px;justify-content:flex-end;flex-wrap:wrap}
.pd-bt{display:inline-flex;gap:6px;align-items:center;border:1.5px solid var(--line);background:#fff;color:var(--ink);font:800 12.5px 'Manrope',sans-serif;padding:7px 12px;border-radius:10px;cursor:pointer;transition:border-color .15s,transform .15s}
.pd-bt:hover{border-color:var(--ac);transform:translateY(-1px)}
.pd-bt.pri{background:var(--dk);border-color:var(--dk);color:#fff}
.pd-em{text-align:center;padding:36px 10px;color:var(--mute)}
.pd-ov{position:fixed;inset:0;background:rgba(10,20,40,.55);z-index:80;backdrop-filter:blur(3px)}
.pd-dr{position:fixed;top:0;right:0;bottom:0;width:min(480px,100%);background:#fff;z-index:81;display:flex;flex-direction:column;box-shadow:-30px 0 50px -20px rgba(0,0,0,.45);animation:pd-sl .3s cubic-bezier(.2,.8,.2,1)}
.pd-dh{display:flex;align-items:center;gap:10px;padding:18px 22px;background:linear-gradient(135deg,var(--h1),var(--h2));color:#fff}
.pd-dh b{font:800 17px 'Sora',sans-serif}
.pd-dh small{display:flex;gap:5px;align-items:center;font:700 11px 'Manrope',sans-serif;letter-spacing:.1em;color:var(--acl)}
.pd-dh button{margin-left:auto;background:rgba(255,255,255,.14);border:0;color:#fff;width:34px;height:34px;border-radius:50%;font-size:20px;cursor:pointer;display:flex;align-items:center;justify-content:center}
.pd-db{flex:1;overflow:auto;padding:22px}
.pd-stp{display:grid;grid-template-columns:repeat(3,1fr);margin-bottom:20px}
.pd-sg{position:relative;text-align:center;font:700 12px 'Manrope',sans-serif;color:var(--mute)}
.pd-sg::before{content:"";position:absolute;top:12px;left:-50%;width:100%;height:3px;background:var(--line)}
.pd-sg:first-child::before{display:none}
.pd-sg.on::before{background:var(--ac)}
.pd-sg i{position:relative;z-index:1;display:flex;width:26px;height:26px;margin:0 auto 5px;border-radius:50%;background:#fff;border:2px solid var(--line);align-items:center;justify-content:center;font-style:normal;font-size:12px}
.pd-sg.on i{background:var(--ac);border-color:var(--ac);color:#fff}
.pd-sg.on{color:var(--ink)}
.pd-bill{display:flex;justify-content:space-between;align-items:center;background:var(--soft);border:1px solid var(--line);border-radius:16px;padding:14px 16px}
.pd-bill small{display:block;color:var(--mute);font-weight:700;font-size:12.5px}
.pd-bill b{font:800 28px 'Sora',sans-serif;letter-spacing:-.03em}
.pd-mt{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:18px 0 14px}
.pd-mb{display:flex;flex-direction:column;align-items:center;gap:6px;background:#fff;border:2px solid var(--line);border-radius:14px;padding:12px 6px;font:800 13px 'Manrope',sans-serif;color:var(--ink);cursor:pointer;transition:border-color .15s,background .15s}
.pd-mb svg{font-size:24px;color:var(--acText)}
.pd-mb.on{border-color:var(--ac);background:var(--soft)}
.pd-l{display:block;font-size:12.5px;font-weight:700;margin:12px 0 5px;color:var(--ink)}
.pd-i{width:100%;background:var(--soft);border:1.5px solid var(--line);border-radius:12px;padding:12px 14px;font:600 15px 'Manrope',sans-serif;color:var(--ink);outline:none;transition:border-color .2s,box-shadow .2s}
.pd-i:focus{border-color:var(--ac);background:#fff;box-shadow:0 0 0 4px rgba(var(--glow),.18)}
.pd-i.bad{border-color:#F43F5E}
.pd-er{color:#BE123C;font-size:12.5px;font-weight:700;margin-top:4px}
.pd-g2{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.pd-ap{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
.pd-ap button,.pd-bk button{border:2px solid var(--line);background:#fff;border-radius:12px;padding:10px 6px;font:800 12.5px 'Manrope',sans-serif;color:var(--ink);cursor:pointer;transition:border-color .15s,background .15s}
.pd-ap button.on,.pd-bk button.on{border-color:var(--ac);background:var(--soft)}
.pd-bk{display:grid;grid-template-columns:repeat(2,1fr);gap:8px}
.pd-bk button{text-align:left;padding:12px;display:flex;gap:9px;align-items:center}
.pd-bk svg{font-size:20px;color:var(--acText);flex:none}
.pd-cv{position:relative;overflow:hidden;border-radius:18px;padding:16px 18px;color:#fff;margin-bottom:4px;background:linear-gradient(135deg,#1E293B,#0F172A 60%,#312E81);box-shadow:0 22px 30px -20px rgba(15,23,42,.9)}
.pd-cv b{display:block;font:700 19px 'Courier New',monospace;letter-spacing:.14em;margin-top:18px}
.pd-cv div{display:flex;justify-content:space-between;align-items:flex-end;margin-top:12px;font:700 12px 'Manrope',sans-serif;letter-spacing:.06em;text-transform:uppercase}
.pd-cv span{font:800 12px 'Manrope',sans-serif;letter-spacing:.14em;opacity:.85}
.pd-cv i{position:absolute;right:-20px;top:-30px;width:120px;height:120px;border-radius:50%;background:rgba(255,255,255,.07)}
.pd-otp{display:grid;grid-template-columns:repeat(6,1fr);gap:8px;margin:18px 0 8px}
.pd-otp input{height:54px;text-align:center;border:2px solid var(--line);border-radius:12px;font:800 22px 'Sora',sans-serif;color:var(--ink);outline:none;background:var(--soft)}
.pd-otp input:focus{border-color:var(--ac);background:#fff}
.pd-sl{display:flex;gap:12px;align-items:center;font-weight:700;color:var(--mute);margin-top:14px}
.pd-sl i{width:26px;height:26px;border-radius:50%;border:3px solid var(--line);display:flex;align-items:center;justify-content:center;font-style:normal;font-size:12px;flex:none}
.pd-sl.on{color:var(--ink)}
.pd-sl.on i{border-color:var(--ac);border-top-color:transparent;animation:pd-spin .8s linear infinite}
.pd-sl.done i{background:var(--ac);border-color:var(--ac);color:#fff}
.pd-ok{text-align:center}
.pd-ck{position:relative;width:78px;height:78px;margin:2px auto 12px}
.pd-ck::after{content:"";position:absolute;inset:0;border-radius:50%;border:3px solid var(--ac);animation:pd-ring 1.3s ease-out infinite}
.pd-ck svg{width:78px;height:78px}
.pd-ck circle{fill:var(--ac)}
.pd-ck path{fill:none;stroke:#fff;stroke-width:5;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:60;animation:pd-draw .6s .2s ease-out both}
.pd-ok h3{font:800 24px 'Sora',sans-serif;letter-spacing:-.03em}
.pd-tk{position:relative;margin:18px 4px 0;background:var(--soft);border:1px solid var(--line);border-radius:16px;padding:16px 18px;text-align:left}
.pd-tk::before,.pd-tk::after{content:"";position:absolute;top:58%;width:18px;height:18px;border-radius:50%;background:#fff;border:1px solid var(--line)}
.pd-tk::before{left:-10px}
.pd-tk::after{right:-10px}
.pd-tk .big{display:flex;justify-content:space-between;align-items:baseline;padding-bottom:12px;border-bottom:2px dashed var(--line)}
.pd-tk .big b{font:800 26px 'Sora',sans-serif;letter-spacing:-.03em}
.pd-tk .row{display:flex;justify-content:space-between;gap:10px;padding:5px 0;font-size:13.5px;color:var(--mute)}
.pd-tk .row i{font-style:normal;color:var(--ink);font-weight:700;text-align:right;word-break:break-all}
.pd-df{padding:16px 22px;border-top:1px solid var(--line);background:#fff}
.pd-df .pd-go{width:100%;margin-top:0}
.pd-two{display:flex;gap:10px}
.pd-two button{flex:1;height:46px;border-radius:12px;border:1.5px solid var(--line);background:#fff;color:var(--ink);font:800 14px 'Manrope',sans-serif;cursor:pointer}
.pd-two button.pri{background:var(--dk);border-color:var(--dk);color:#fff}
.pd-nt{display:flex;gap:6px;align-items:center;justify-content:center;color:var(--mute);font-size:12px;margin-top:12px;text-align:center}
.pd-bad{background:#FFE4E6;border:1px solid #FDA4AF;color:#9F1239;border-radius:12px;padding:12px 14px;font-weight:600}
.pd-t{position:fixed;left:50%;bottom:28px;transform:translateX(-50%);background:var(--dk);color:#fff;font-weight:700;padding:12px 22px;border-radius:99px;z-index:95}
@media (prefers-reduced-motion:reduce){.pd-dr,.pd-tb tr,.pd-ck::after,.pd-ck path,.pd-card,.pd-card::after{animation:none}.pd-ck path{stroke-dashoffset:0}}
`;

export default function RentPayment() {
  const { token, user } = useAuth();
  const api = useApi(token);
  const [pays, setPays] = useState(null);
  const [up, setUp] = useState(null);
  const [err, setErr] = useState("");
  const [f, setF] = useState("all");
  const [modal, setModal] = useState(null);
  const [step, setStep] = useState("select");
  const [method, setMethod] = useState("upi");
  const [upiApp, setUpiApp] = useState("Google Pay");
  const [upiId, setUpiId] = useState("");
  const [card, setCard] = useState({ num: "", name: "", exp: "", cvv: "" });
  const [bank, setBank] = useState("");
  const [errs, setErrs] = useState({});
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [otpErr, setOtpErr] = useState("");
  const [secs, setSecs] = useState(30);
  const [stage, setStage] = useState(0);
  const [perr, setPerr] = useState("");
  const [paid, setPaid] = useState(null);
  const [rc, setRc] = useState(null);
  const [toast, setToast] = useState("");
  const refs = useRef([]);
  const say = (m) => { setToast(m); setTimeout(() => setToast(""), 2600); };

  const load = useCallback(async () => {
    const r = await api("/api/payments/my");
    if (r.ok) { setPays(Array.isArray(r.data) ? r.data : []); setErr(""); } else setErr((r.data && r.data.message) || "Could not load your payments");
  }, [api]);
  useEffect(() => { load(); api("/api/payments/my-next").then((r) => r.ok && setUp(r.data)); }, [load, api]);

  useEffect(() => {
    if (step !== "otp") return undefined;
    setSecs(30);
    const t = setInterval(() => setSecs((s) => (s > 0 ? s - 1 : 0)), 1000);
    if (refs.current[0]) refs.current[0].focus();
    return () => clearInterval(t);
  }, [step]);

  const open = (p) => { setModal(p); setStep("select"); setMethod("upi"); setErrs({}); setOtp(["", "", "", "", "", ""]); setOtpErr(""); setPerr(""); setPaid(null); setStage(0); setCard({ num: "", name: "", exp: "", cvv: "" }); setUpiId(""); setBank(""); };
  const close = () => { setModal(null); setPaid(null); };

  const validate = () => {
    const e = {};
    if (method === "upi" && !/^[a-zA-Z0-9._-]{2,}@[a-zA-Z]{2,}$/.test(upiId.trim())) e.upi = "Enter a valid UPI ID, like name@okhdfcbank";
    if (method === "card") {
      if (card.num.replace(/\D/g, "").length !== 16) e.num = "Card number must be 16 digits";
      if (card.name.trim().length < 2) e.name = "Enter the name on the card";
      const m = /^(\d{2})\/(\d{2})$/.exec(card.exp);
      const now = new Date();
      if (!m || +m[1] < 1 || +m[1] > 12 || 2000 + +m[2] < now.getFullYear() || (2000 + +m[2] === now.getFullYear() && +m[1] < now.getMonth() + 1)) e.exp = "Enter a valid expiry";
      if (!/^\d{3}$/.test(card.cvv)) e.cvv = "CVV is 3 digits";
    }
    if (method === "netbanking" && !bank) e.bank = "Choose your bank";
    setErrs(e);
    return Object.keys(e).length === 0;
  };

  const run = async () => {
    setStep("processing"); setStage(0); setPerr("");
    const t1 = setTimeout(() => setStage(1), 900);
    const t2 = setTimeout(() => setStage(2), 1800);
    await new Promise((res) => setTimeout(res, 2600));
    clearTimeout(t1); clearTimeout(t2);
    // only the method name leaves this page. Card, UPI and bank details are never sent anywhere.
    const r = await api("/api/payments/" + modal._id + "/pay", "POST", { method: method.toUpperCase() });
    if (r.ok) { setPaid(r.data); setStep("success"); load(); } else { setPerr((r.data && r.data.message) || "The payment could not be completed"); setStep("error"); }
  };
  const next = () => { if (!validate()) return; if (method === "upi") run(); else { setOtp(["", "", "", "", "", ""]); setOtpErr(""); setStep("otp"); } };
  const verifyOtp = () => { if (otp.join("") === DEMO_OTP) run(); else setOtpErr("That OTP is not correct"); };
  const setBox = (i, v) => { const d = v.replace(/\D/g, "").slice(-1); setOtp((o) => o.map((x, k) => (k === i ? d : x))); setOtpErr(""); if (d && i < 5 && refs.current[i + 1]) refs.current[i + 1].focus(); };
  const keyBox = (i, e) => { if (e.key === "Backspace" && !otp[i] && i > 0 && refs.current[i - 1]) refs.current[i - 1].focus(); };
  const pasteBox = (e) => { const t = (e.clipboardData.getData("text") || "").replace(/\D/g, "").slice(0, 6); if (t) { e.preventDefault(); setOtp(Array.from({ length: 6 }, (_, k) => t[k] || "")); } };
  const pdf = (p) => { try { downloadReceiptPdf(p, user); } catch (e) { say("Could not create the PDF"); } };

  const list = pays || [];
  const unpaid = list.filter((p) => p.status !== "paid").sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
  const due = unpaid[0];
  const late = due && (due.status === "overdue" || (due.lateDays || 0) > 0 || new Date(due.dueDate) < Date.now() - DAY);
  const paidList = list.filter((p) => p.status === "paid");
  const paidSum = paidList.reduce((a, p) => a + tot(p), 0);
  const dueSum = unpaid.reduce((a, p) => a + tot(p), 0);
  const lateSum = paidList.reduce((a, p) => a + Number(p.lateFee || 0), 0);
  const yr = new Date().getFullYear();
  const months = MN.map((m, i) => {
    const ps = list.filter((p) => { const x = new Date(p.dueDate); return x.getFullYear() === yr && x.getMonth() === i; });
    return { m, s: !ps.length ? "" : ps.some((p) => p.status === "overdue") ? "late" : ps.some((p) => p.status !== "paid") ? "due" : "paid" };
  });
  const shown = list.filter((p) => f === "all" || p.status === f).sort((a, b) => new Date(b.dueDate) - new Date(a.dueDate));
  const cur = paid || modal;
  const digits = card.num.replace(/\D/g, "");
  const shownNum = (digits + "................").slice(0, 16).replace(/\./g, "\u2022").match(/.{4}/g).join(" ");
  const at = step === "select" ? 0 : step === "otp" || step === "processing" || step === "error" ? 1 : 2;

  return (
    <HzShell title="Rent and payments">
      <style>{CSS}</style>
      <Head kicker="Student" title="Rent and payments" sub="Pay securely, track every bill and keep a digital receipt for each payment." />
      {err && <div className="hz-err">{err}</div>}
      {!pays && !err && <div className="hz-sk" style={{ height: 260 }} />}

      {pays && (
        <>
          <div className="pd-top">
            <div className="pd-card">
              <div className="pd-hd">
                <span className="pd-lg"><svg width="26" height="26" viewBox="0 0 44 44" fill="none" aria-hidden="true"><rect width="44" height="44" rx="13" fill="#A5F3FC" /><path d="M11 21.5 22 12l11 9.5V32a1 1 0 0 1-1 1H12a1 1 0 0 1-1-1V21.5Z" fill="#0F2A4A" /></svg>HostelCloud <i>Pay</i></span>
                <svg width="30" height="30" viewBox="0 0 30 30" fill="none" stroke="rgba(255,255,255,.7)" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M10 9c3 3.4 3 8.6 0 12M15 6c4.6 5.2 4.6 12.8 0 18M20 3c6 7 6 17 0 24" /></svg>
              </div>
              <div className="pd-chip" />
              {due ? (
                <>
                  <span className="pd-k">AMOUNT DUE | {String(due.month || fmtD(due.dueDate)).toUpperCase()}</span>
                  <span className="pd-amt"><Num v={tot(due)} f={(v) => "\u20B9" + Math.round(v).toLocaleString("en-IN")} /></span>
                  <span className={"pd-st" + (late ? " late" : "")}>{when(due) || "Due soon"}</span>
                </>
              ) : (
                <>
                  <span className="pd-k">ACCOUNT STATUS</span>
                  <span className="pd-amt" style={{ fontSize: 34 }}>All clear</span>
                  <span className="pd-st">{list.length ? "No bill is waiting" : "No bill has been generated yet"}{up && up.amount ? " | next " + inr(up.amount) : ""}</span>
                </>
              )}
              <div className="pd-ft">
                <div><small>CARD HOLDER</small><span>{(user && user.name) || "Student"}</span></div>
                <div><small>ROOM</small><span>{(user && user.roomNumber) || "-"}</span></div>
                <div><small>HOSTEL</small><span>{(user && user.hostelName) || "-"}</span></div>
              </div>
              {due && <button type="button" className="pd-go" onClick={() => open(due)}>Pay {inr(tot(due))}</button>}
              {unpaid.length > 1 && <p style={{ position: "relative", zIndex: 2, marginTop: 10, fontSize: 13, color: "rgba(255,255,255,.7)" }}>{unpaid.length - 1} more bill{unpaid.length > 2 ? "s" : ""} waiting after this one</p>}
            </div>

            <Card i={1} title={"Payments in " + yr} sub="Dark is paid, yellow is due, red is late">
              <div className="pd-yr">{months.map((m, i) => <span key={i} className={"pd-m " + m.s}>{m.m}</span>)}</div>
              <div className="pd-sum">
                <div className="pd-s"><b style={{ color: "var(--acText)" }}>{inr(paidSum)}</b><span>Paid so far</span></div>
                <div className="pd-s"><b style={{ color: dueSum ? "#B45309" : "inherit" }}>{inr(dueSum)}</b><span>Still to pay</span></div>
                <div className="pd-s"><b>{inr(lateSum)}</b><span>Late fees paid</span></div>
              </div>
            </Card>
          </div>

          <div className="hz-ctl" style={{ alignItems: "center" }}>
            <Seg value={f} onChange={setF} items={[["all", "All bills"], ["pending", "Pending"], ["overdue", "Overdue"], ["paid", "Paid"]]} />
          </div>

          <div className="hz-card" style={{ padding: 0, overflow: "hidden" }}>
            {shown.length === 0 ? (
              <div className="pd-em"><EmptyArt /><p style={{ fontWeight: 800, fontSize: 18, color: "var(--ink)" }}>No bills here</p><p>Bills show up when your warden generates them.</p></div>
            ) : (
              <div className="hz-tw">
                <table className="hz-tbl">
                  <thead><tr><th>Bill</th><th>Amount</th><th>Due date</th><th>Paid on</th><th>Status</th><th style={{ textAlign: "right" }}>Action</th></tr></thead>
                  <tbody className="pd-tb">
                    {shown.map((p, i) => {
                      const st = ST[p.status] || ST.pending;
                      return (
                        <tr key={p._id} style={{ "--i": i }}>
                          <td><b>{p.month || fmtD(p.dueDate)}</b>{p.status !== "paid" && <small>{when(p)}</small>}</td>
                          <td><b>{inr(tot(p))}</b><small>{"Rent " + inr(p.amount) + (Number(p.messFee) ? " + mess " + inr(p.messFee) : "") + (Number(p.lateFee) ? " + late " + inr(p.lateFee) : "")}</small></td>
                          <td>{fmtD(p.dueDate)}</td>
                          <td>{p.status === "paid" ? <><b style={{ fontSize: 14 }}>{fmtD(p.paidDate)}</b><small>{p.paymentMethod || ""}</small></> : "-"}</td>
                          <td><Badge color={st[0]}>{st[1]}</Badge></td>
                          <td>
                            <div className="pd-ac">
                              {p.status === "paid" ? (
                                <><button type="button" className="pd-bt" onClick={() => setRc(p)}><MdReceiptLong /> Receipt</button><button type="button" className="pd-bt" onClick={() => pdf(p)}><MdDownload /> PDF</button></>
                              ) : <button type="button" className="pd-bt pri" onClick={() => open(p)}>Pay now</button>}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}

      {modal && (
        <>
          <div className="pd-ov" onClick={() => step !== "processing" && close()} />
          <aside className="pd-dr" role="dialog" aria-modal="true">
            <div className="pd-dh">
              <div><b>Secure checkout</b><small><MdLock /> DEMO GATEWAY</small></div>
              <button type="button" onClick={() => step !== "processing" && close()} aria-label="Close"><MdClose /></button>
            </div>
            <div className="pd-db">
              <div className="pd-stp">{["Details", "Confirm", "Receipt"].map((t, i) => <div key={t} className={"pd-sg" + (i <= at ? " on" : "")}><i>{i < at ? <MdCheck /> : i + 1}</i>{t}</div>)}</div>

              {step === "select" && (
                <>
                  <div className="pd-bill"><div><small>{modal.month || fmtD(modal.dueDate)}</small><small>Rent + mess + late fee</small></div><b>{inr(tot(modal))}</b></div>
                  <div className="pd-mt">{METHODS.map((m) => <button type="button" key={m[0]} className={"pd-mb" + (method === m[0] ? " on" : "")} onClick={() => { setMethod(m[0]); setErrs({}); }}>{m[2]}{m[1]}</button>)}</div>

                  {method === "upi" && (
                    <>
                      <label className="pd-l">Pay with</label>
                      <div className="pd-ap">{APPS.map((a) => <button type="button" key={a} className={upiApp === a ? "on" : ""} onClick={() => setUpiApp(a)}>{a}</button>)}</div>
                      <label className="pd-l">UPI ID</label>
                      <input className={"pd-i" + (errs.upi ? " bad" : "")} placeholder="yourname@okhdfcbank" value={upiId} onChange={(e) => setUpiId(e.target.value)} />
                      {errs.upi && <p className="pd-er">{errs.upi}</p>}
                    </>
                  )}

                  {method === "card" && (
                    <>
                      <div className="pd-cv"><i /><span>{brand(digits)}</span><b>{shownNum}</b><div><span style={{ letterSpacing: ".06em" }}>{card.name.trim() || "CARD HOLDER"}</span><span>{card.exp || "MM/YY"}</span></div></div>
                      <label className="pd-l">Card number</label>
                      <input className={"pd-i" + (errs.num ? " bad" : "")} inputMode="numeric" placeholder="1234 5678 9012 3456" value={card.num} onChange={(e) => setCard((c) => Object.assign({}, c, { num: fmtNum(e.target.value) }))} />
                      {errs.num && <p className="pd-er">{errs.num}</p>}
                      <label className="pd-l">Name on card</label>
                      <input className={"pd-i" + (errs.name ? " bad" : "")} value={card.name} onChange={(e) => setCard((c) => Object.assign({}, c, { name: e.target.value.slice(0, 26) }))} />
                      {errs.name && <p className="pd-er">{errs.name}</p>}
                      <div className="pd-g2">
                        <div><label className="pd-l">Expiry</label><input className={"pd-i" + (errs.exp ? " bad" : "")} inputMode="numeric" placeholder="MM/YY" value={card.exp} onChange={(e) => setCard((c) => Object.assign({}, c, { exp: fmtExp(e.target.value) }))} />{errs.exp && <p className="pd-er">{errs.exp}</p>}</div>
                        <div><label className="pd-l">CVV</label><input className={"pd-i" + (errs.cvv ? " bad" : "")} type="password" inputMode="numeric" maxLength={3} placeholder="123" value={card.cvv} onChange={(e) => setCard((c) => Object.assign({}, c, { cvv: e.target.value.replace(/\D/g, "").slice(0, 3) }))} />{errs.cvv && <p className="pd-er">{errs.cvv}</p>}</div>
                      </div>
                    </>
                  )}

                  {method === "netbanking" && (
                    <>
                      <label className="pd-l">Choose your bank</label>
                      <div className="pd-bk">{BANKS.map((b) => <button type="button" key={b} className={bank === b ? "on" : ""} onClick={() => setBank(b)}><MdAccountBalance />{b}</button>)}</div>
                      {errs.bank && <p className="pd-er">{errs.bank}</p>}
                    </>
                  )}
                  <p className="pd-nt"><MdShield /> Demo checkout. Your card, UPI or bank details are never saved or sent to the server.</p>
                </>
              )}

              {step === "otp" && (
                <div>
                  <p style={{ font: "800 20px 'Sora',sans-serif", letterSpacing: "-.03em" }}>Enter the OTP</p>
                  <p style={{ color: "var(--mute)", marginTop: 4 }}>{method === "card" ? "Your bank sent a 6 digit code for the card ending " + (digits.slice(-4) || "----") + "." : "Your bank sent a 6 digit code to confirm " + (bank || "the payment") + "."}</p>
                  <div className="pd-otp" onPaste={pasteBox}>{otp.map((v, i) => <input key={i} ref={(el) => (refs.current[i] = el)} value={v} inputMode="numeric" maxLength={1} aria-label={"OTP digit " + (i + 1)} onChange={(e) => setBox(i, e.target.value)} onKeyDown={(e) => keyBox(i, e)} />)}</div>
                  {otpErr && <p className="pd-er">{otpErr}</p>}
                  <p style={{ marginTop: 12, fontSize: 13, color: "var(--mute)" }}>Demo OTP: <b style={{ color: "var(--ink)" }}>{DEMO_OTP}</b> <button type="button" className="pd-bt" style={{ marginLeft: 8, padding: "4px 10px" }} onClick={() => setOtp(DEMO_OTP.split(""))}>Autofill</button></p>
                  <p style={{ marginTop: 10, fontSize: 13, color: "var(--mute)" }}>{secs > 0 ? "Resend OTP in " + secs + "s" : <button type="button" className="pd-bt" onClick={() => { setSecs(30); say("A new OTP was sent"); }}>Resend OTP</button>}</p>
                </div>
              )}

              {step === "processing" && (
                <div>
                  <p style={{ fontWeight: 800, fontSize: 18 }}>Processing {inr(tot(modal))}</p>
                  {(STAGES[method] || STAGES.card).map((s, i) => (<div key={s} className={"pd-sl" + (stage === i ? " on" : stage > i ? " done" : "")}><i>{stage > i ? <MdCheck /> : ""}</i>{s}</div>))}
                  <p className="pd-nt" style={{ marginTop: 26 }}>Please do not close this window.</p>
                </div>
              )}

              {step === "success" && (
                <div className="pd-ok">
                  <div className="pd-ck"><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="26" /><path d="M14 27 l8 8 l16 -18" /></svg></div>
                  <h3>Payment successful</h3>
                  <p style={{ color: "var(--mute)", marginTop: 4 }}>Your digital receipt is ready.</p>
                  <div className="pd-tk">
                    <div className="big"><span style={{ color: "var(--mute)", fontWeight: 700 }}>Amount paid</span><b>{inr(paid ? tot(paid) : tot(modal))}</b></div>
                    <div style={{ paddingTop: 8 }}>
                      <div className="row"><span>Bill</span><i>{modal.month || "-"}</i></div>
                      {paid && paid.receiptNo && <div className="row"><span>Receipt no</span><i>{paid.receiptNo}</i></div>}
                      <div className="row"><span>Transaction</span><i>{(paid && paid.transactionId) || "-"}</i></div>
                      <div className="row"><span>Method</span><i>{(paid && paid.paymentMethod) || method.toUpperCase()}</i></div>
                      <div className="row"><span>Paid on</span><i>{fmtD((paid && paid.paidDate) || new Date())}</i></div>
                    </div>
                  </div>
                </div>
              )}

              {step === "error" && <div className="pd-bad">{perr}</div>}
            </div>

            <div className="pd-df">
              {step === "select" && <button type="button" className="pd-go" onClick={next}>{method === "upi" ? "Pay " : "Continue to pay "}{inr(tot(modal))}</button>}
              {step === "otp" && <div className="pd-two"><button type="button" onClick={() => setStep("select")}>Back</button><button type="button" className="pri" onClick={verifyOtp} disabled={otp.join("").length !== 6}>Verify and pay</button></div>}
              {step === "error" && <div className="pd-two"><button type="button" onClick={close}>Cancel</button><button type="button" className="pri" onClick={() => setStep("select")}>Try again</button></div>}
              {step === "success" && (
                <div className="pd-two">
                  <button type="button" onClick={() => { const x = cur; close(); setRc(x); }}>View receipt</button>
                  <button type="button" onClick={() => pdf(cur)}>PDF</button>
                  <button type="button" className="pri" onClick={close}>Done</button>
                </div>
              )}
            </div>
          </aside>
        </>
      )}

      {rc && <ReceiptModal payment={rc} student={user} onClose={() => setRc(null)} />}
      {toast && <div className="pd-t">{toast}</div>}
    </HzShell>
  );
}
