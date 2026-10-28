import { useState, useEffect } from "react";
import Layout from "../../components/common/Layout";
import { useAuth } from "../../context/AuthContext";
import ReceiptModal from "../../components/rent/ReceiptModal";
import { Coin, Note, Piggy, Confetti } from "../../components/rent/MoneyArt";
import { downloadReceiptPdf, fmtD, fmtDT } from "../../utils/receipt";
import {
  MdCheckCircle, MdPending, MdWarning, MdClose, MdCreditCard, MdAccountBalance, MdQrCode2,
  MdReceiptLong, MdCalendarToday, MdDownload, MdTrendingUp, MdSchedule, MdEventAvailable, MdTimer, MdPayments,
} from "react-icons/md";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";
const RS = "\u20B9";
const INK = "#0F1F1C";
const DAY = 86400000;
const H = { fontFamily: "'Bricolage Grotesque', sans-serif" };
const HAND = { fontFamily: "'Caveat', cursive" };
const inr = (n) => Number(n || 0).toLocaleString("en-IN");
const card = { border: "3px solid " + INK, boxShadow: "4px 4px 0 " + INK };

const STATUS = {
  paid: { label: "Paid", icon: <MdCheckCircle />, bg: "#7DF9C1" },
  pending: { label: "Pending", icon: <MdPending />, bg: "#FFC93C" },
  overdue: { label: "Overdue", icon: <MdWarning />, bg: "#FF9A7A" },
};
const METHODS = [
  { key: "upi", label: "UPI", sub: "GPay, PhonePe, Paytm", icon: <MdQrCode2 /> },
  { key: "card", label: "Card", sub: "Debit / Credit card", icon: <MdCreditCard /> },
  { key: "netbanking", label: "Net Banking", sub: "All major banks", icon: <MdAccountBalance /> },
];

const dueChip = (p) => {
  if (p.lateDays > 0) return { t: "Late by " + p.lateDays + " day" + (p.lateDays > 1 ? "s" : ""), bg: "#FF6A3D", color: "#fff" };
  const d = Math.floor((new Date(p.dueDate) - Date.now()) / DAY);
  if (d <= 0) return { t: "Due today", bg: "#FFC93C", color: INK };
  return { t: "Due in " + d + " day" + (d > 1 ? "s" : ""), bg: d <= 3 ? "#FFC93C" : "#7DF9C1", color: INK };
};

const RentPayment = () => {
  const { token, user } = useAuth();
  const [payments, setPayments] = useState([]);
  const [upcoming, setUpcoming] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [payModal, setPayModal] = useState(null);
  const [payStep, setPayStep] = useState("select");
  const [payMethod, setPayMethod] = useState("upi");
  const [payError, setPayError] = useState("");
  const [receipt, setReceipt] = useState(null);

  const auth = { Authorization: "Bearer " + token };

  const fetchPayments = async () => {
    try {
      const res = await fetch(API + "/api/payments/my", { headers: auth, cache: "no-store" });
      const data = await res.json();
      const list = Array.isArray(data) ? data : [];
      setPayments(list);
      setLoading(false);
      return list;
    } catch (err) {
      setError("Could not load payment details.");
      setLoading(false);
      return [];
    }
  };
  const fetchUpcoming = async () => {
    try {
      const res = await fetch(API + "/api/payments/my-next", { headers: auth, cache: "no-store" });
      if (res.ok) setUpcoming(await res.json());
    } catch (e) {}
  };
  useEffect(() => { fetchPayments().then(fetchUpcoming); }, []);

  const openPayModal = (p) => { setPayModal(p); setPayStep("select"); setPayMethod("upi"); setPayError(""); };

  const handlePay = () => {
    setPayStep("processing");
    setPayError("");
    setTimeout(async () => {
      try {
        const res = await fetch(API + "/api/payments/" + payModal._id + "/pay", {
          method: "POST",
          headers: { "Content-Type": "application/json", ...auth },
          body: JSON.stringify({ method: payMethod.toUpperCase() }),
        });
        const data = await res.json();
        if (res.ok) {
          setPayModal(data);
          setPayStep("success");
          fetchPayments().then(fetchUpcoming);
        } else {
          setPayError(data.message || "Payment failed. Please try again.");
          setPayStep("select");
        }
      } catch (err) {
        setPayError("Server error. Please try again.");
        setPayStep("select");
      }
    }, 1800);
  };

  const payable = (p) => p.totalPayable ?? Number(p.amount || 0) + Number(p.lateFee || 0);
  const unpaid = payments.filter((p) => p.status !== "paid").sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
  const paidList = payments.filter((p) => p.status === "paid");
  const pendingTotal = unpaid.reduce((s, p) => s + payable(p), 0);
  const paidTotal = paidList.reduce((s, p) => s + payable(p), 0);
  const lateTotal = payments.reduce((s, p) => s + Number(p.lateFee || 0), 0);
  const nextDue = unpaid[0];
  const chip = nextDue ? dueChip(nextDue) : null;

  const tiles = [
    { label: "Total paid", value: paidTotal, icon: <MdTrendingUp />, bg: "#7DF9C1", ic: "#0F1F1C", icc: "#7DF9C1", tx: INK },
    { label: "Pending now", value: pendingTotal, icon: <MdSchedule />, bg: "#0F1F1C", ic: "#FFC93C", icc: INK, tx: "#fff" },
    { label: "Late fees", value: lateTotal, icon: <MdWarning />, bg: "#FFC93C", ic: "#0F1F1C", icc: "#FFC93C", tx: INK },
  ];

  return (
    <Layout title="Rent Payment">
      <style>{`
        @keyframes rpPop{0%{opacity:0;transform:translateY(16px) scale(.97)}100%{opacity:1;transform:none}}
        @keyframes rpFloat{0%,100%{transform:translateY(0) rotate(var(--r,0deg))}50%{transform:translateY(-10px) rotate(var(--r,0deg))}}
        @keyframes rpSpin{0%{transform:rotateY(0)}100%{transform:rotateY(360deg)}}
        @keyframes rpPulse{0%,100%{box-shadow:0 0 0 0 rgba(255,106,61,.5)}50%{box-shadow:0 0 0 10px rgba(255,106,61,0)}}
        @keyframes rpFall{0%{transform:translateY(-20px) rotate(0);opacity:1}100%{transform:translateY(420px) rotate(540deg);opacity:0}}
        .rp-pop{animation:rpPop .6s cubic-bezier(.2,.8,.2,1) both}
        .rp-float{animation:rpFloat 3.4s ease-in-out infinite}
        .rp-float2{--r:-8deg;animation:rpFloat 4.2s ease-in-out .6s infinite}
        .rp-spin{animation:rpSpin 3.2s linear infinite;transform-style:preserve-3d}
        .rp-pulse{animation:rpPulse 1.8s ease-out infinite}
        .rp-conf{position:absolute;top:0;width:9px;height:14px;border-radius:2px;animation:rpFall 2s ease-in both}
        .rp-card{transition:transform .2s}.rp-card:hover{transform:translate(-2px,-2px)}
        @media (prefers-reduced-motion: reduce){.rp-pop,.rp-float,.rp-float2,.rp-spin,.rp-pulse,.rp-conf{animation:none!important}}
      `}</style>

      <div className="space-y-6">
        {/* HERO */}
        <div className="rp-pop relative overflow-hidden rounded-3xl bg-[#0F1F1C] text-white p-6 md:p-8" style={{ border: "3px solid #7DF9C1", boxShadow: "6px 6px 0 #7DF9C1" }}>
          <div className="absolute -right-12 -top-12 w-56 h-56 rounded-full bg-[#7DF9C1]/10" />
          <div className="absolute right-24 -bottom-16 w-40 h-40 rounded-full bg-[#FFC93C]/10" />
          <div className="hidden md:block absolute right-6 top-5">
            <Piggy size={120} className="rp-float" />
            <Coin size={46} className="rp-spin absolute -left-6 top-0" />
            <Note width={84} className="rp-float2 absolute -left-10 top-20" />
          </div>
          <div className="relative md:pr-48">
            {nextDue ? (
              <>
                <p className="text-[#7DF9C1] text-xl" style={HAND}>your next rent</p>
                <p className="text-5xl md:text-6xl font-extrabold tracking-tight" style={H}>{RS}{inr(payable(nextDue))}</p>
                <p className="text-white/60 text-sm mt-1">{nextDue.month}</p>
                <div className="flex flex-wrap items-center gap-2 mt-3">
                  <span className={"inline-flex items-center gap-1.5 text-xs font-extrabold px-3 py-1.5 rounded-full " + (nextDue.lateDays > 0 ? "rp-pulse" : "")} style={{ background: chip.bg, color: chip.color }}><MdTimer /> {chip.t}</span>
                  <span className="text-xs text-white/60">Due date {fmtD(nextDue.dueDate)}</span>
                </div>
                {nextDue.lateFee > 0 && (
                  <p className="text-sm mt-3 text-[#FFB59E] font-bold">Rent {RS}{inr(nextDue.amount)} + late fee {RS}{inr(nextDue.lateFee)} ({nextDue.lateDays} day x {RS}{nextDue.lateRate || 100}). The late fee keeps growing until you pay.</p>
                )}
                <button onClick={() => openPayModal(nextDue)} className="mt-5 flex items-center gap-2 bg-[#FFC93C] text-[#0F1F1C] font-extrabold px-6 py-3 rounded-full" style={{ border: "3px solid #fff", boxShadow: "3px 3px 0 #7DF9C1" }}>
                  <MdCreditCard /> Pay now
                </button>
              </>
            ) : upcoming && upcoming.allotted ? (
              <>
                <p className="text-[#7DF9C1] text-xl" style={HAND}>all caught up!</p>
                <p className="text-3xl md:text-4xl font-extrabold" style={H}>No dues right now</p>
                <p className="text-white/70 mt-2">Next rent of <b className="text-[#7DF9C1]">{RS}{inr(upcoming.rent)}</b> is due on <b className="text-[#FFC93C]">{fmtD(upcoming.nextDueDate)}</b>.</p>
                <p className="text-white/50 text-xs mt-1">Billing date: {upcoming.billDay}{["th","st","nd","rd"][((upcoming.billDay % 100) - 20) % 10] || ["th","st","nd","rd"][upcoming.billDay % 100] || "th"} of every month (from your room allotment on {fmtD(upcoming.allottedAt)}).</p>
              </>
            ) : (
              <>
                <p className="text-[#7DF9C1] text-xl" style={HAND}>no room yet</p>
                <p className="text-3xl font-extrabold" style={H}>Rent starts after allotment</p>
                <p className="text-white/60 mt-2 text-sm">Your monthly billing starts from the day a room is allotted.</p>
              </>
            )}
          </div>
        </div>

        {/* TILES */}
        <div className="grid sm:grid-cols-3 gap-4">
          {tiles.map((t, i) => (
            <div key={t.label} style={{ ...card, background: t.bg, animationDelay: i * 80 + "ms" }} className="rp-pop rp-card rounded-2xl p-5">
              <div className="w-11 h-11 rounded-xl flex items-center justify-center text-xl mb-3" style={{ background: t.ic, color: t.icc }}>{t.icon}</div>
              <p className="text-xs font-bold opacity-60" style={{ color: t.tx }}>{t.label}</p>
              <p className="text-3xl font-extrabold" style={{ color: t.tx, ...H }}>{RS}{inr(t.value)}</p>
            </div>
          ))}
        </div>

        {/* HOW IT WORKS */}
        <div className="grid sm:grid-cols-3 gap-4">
          {[
            { i: <MdEventAvailable />, t: "Bill on your date", d: "Rent is billed every month on your allotment date." },
            { i: <MdPayments />, t: "Pay by the due date", d: "Pay by the due date and there is no extra charge." },
            { i: <MdWarning />, t: RS + (payments[0]?.lateRate || 100) + " late fee per day", d: "A late fee is added for every day after the due date." },
          ].map((s, i) => (
            <div key={s.t} className="rp-pop bg-white rounded-2xl p-4 flex gap-3 items-start" style={{ ...card, animationDelay: 200 + i * 80 + "ms" }}>
              <span className="w-10 h-10 rounded-full flex items-center justify-center text-xl flex-shrink-0" style={{ background: ["#7DF9C1", "#FFC93C", "#FF9A7A"][i], border: "2px solid " + INK }}>{s.i}</span>
              <div><p className="font-extrabold text-sm" style={H}>{s.t}</p><p className="text-xs text-[#0F1F1C]/60 mt-0.5">{s.d}</p></div>
            </div>
          ))}
        </div>

        {error && <div className="bg-white text-[#FF6A3D] font-bold text-sm rounded-2xl px-4 py-3" style={card}>{error}</div>}

        {/* HISTORY */}
        <div>
          <h3 className="font-extrabold text-[#0F1F1C] text-xl mb-3 flex items-center gap-2" style={H}><MdReceiptLong /> Your rent bills</h3>
          {loading ? (
            <div className="text-center py-16 text-[#0F1F1C]/50">
              <div className="w-10 h-10 border-4 border-[#7DF9C1] border-t-[#0F1F1C] rounded-full animate-spin mx-auto mb-4" />Loading bills...
            </div>
          ) : payments.length === 0 ? (
            <div className="bg-white rounded-2xl text-center py-14" style={card}>
              <Coin size={60} className="rp-spin mx-auto mb-3" />
              <p className="font-extrabold text-[#0F1F1C]" style={H}>No bills yet</p>
              <p className="text-[#0F1F1C]/60 text-sm">Your first bill arrives one month after allotment, on the same date.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {payments.map((p, i) => {
                const cfg = STATUS[p.status] || STATUS.pending;
                const c = p.status !== "paid" ? dueChip(p) : null;
                return (
                  <div key={p._id} style={{ ...card, animationDelay: i * 60 + "ms" }} className="rp-pop rp-card bg-white rounded-2xl overflow-hidden flex">
                    <div className="w-2.5" style={{ background: cfg.bg }} />
                    <div className="flex-1 p-4 flex items-center justify-between flex-wrap gap-3">
                      <div>
                        <p className="font-extrabold text-[#0F1F1C]" style={H}>{p.month}</p>
                        <p className="text-xs text-[#0F1F1C]/55 flex items-center gap-1 mt-0.5">
                          <MdCalendarToday />
                          {p.status === "paid" ? "Paid on " + fmtDT(p.paidDate) : "Due " + fmtD(p.dueDate)}
                        </p>
                        {c && <span className="inline-block mt-1.5 text-[11px] font-extrabold px-2.5 py-0.5 rounded-full" style={{ background: c.bg, color: c.color }}>{c.t}</span>}
                        {p.status === "paid" && p.receiptNo && <p className="text-[11px] text-[#0F1F1C]/45 mt-1 font-mono">{p.receiptNo}</p>}
                      </div>
                      <div className="flex items-center gap-3 flex-wrap">
                        <div className="text-right">
                          <p className="font-extrabold text-lg text-[#0F1F1C]" style={H}>{RS}{inr(payable(p))}</p>
                          {Number(p.messFee) > 0 && <p className="text-[11px] text-[#0F5C3F] font-bold">incl. mess fee {RS}{inr(p.messFee)}</p>}{/* HC-MS2 */}
                          {Number(p.lateFee) > 0 && <p className="text-[11px] text-[#C2410C] font-bold">incl. late fee {RS}{inr(p.lateFee)}</p>}
                        </div>
                        <span className="flex items-center gap-1 text-xs font-extrabold px-3 py-1.5 rounded-full text-[#0F1F1C]" style={{ background: cfg.bg, border: "2px solid " + INK }}>{cfg.icon} {cfg.label}</span>
                        {p.status === "paid" ? (
                          <div className="flex gap-2">
                            <button onClick={() => setReceipt(p)} className="text-xs font-extrabold bg-[#0F1F1C] text-white px-4 py-2 rounded-full flex items-center gap-1.5"><MdReceiptLong /> Receipt</button>
                            <button onClick={() => downloadReceiptPdf(p, user)} className="text-xs font-extrabold bg-[#FFC93C] text-[#0F1F1C] px-3 py-2 rounded-full flex items-center gap-1" style={{ border: "2px solid " + INK }}><MdDownload /> PDF</button>
                          </div>
                        ) : (
                          <button onClick={() => openPayModal(p)} className="text-sm font-extrabold bg-[#7DF9C1] text-[#0F1F1C] px-5 py-2 rounded-full" style={{ border: "3px solid " + INK, boxShadow: "2px 2px 0 " + INK }}>Pay</button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* PAY MODAL */}
      {payModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="rp-pop relative bg-white rounded-3xl w-full max-w-md overflow-hidden" style={{ border: "3px solid " + INK, boxShadow: "6px 6px 0 " + INK }}>
            {payStep === "success" && <Confetti />}
            <div className="bg-[#0F1F1C] text-white px-6 py-5 flex items-center justify-between">
              <div>
                <p className="text-white/50 text-xs">Paying for {payModal.month}</p>
                <p className="text-3xl font-extrabold text-[#7DF9C1]" style={H}>{RS}{inr(payable(payModal))}</p>
                {Number(payModal.lateFee) > 0 && payStep !== "success" && <p className="text-[11px] text-[#FFB59E]">incl. late fee {RS}{inr(payModal.lateFee)} ({payModal.lateDays} days)</p>}
              </div>
              {payStep !== "processing" && <button onClick={() => setPayModal(null)} className="text-white/60 hover:text-white text-2xl"><MdClose /></button>}
            </div>
            <div className="p-6">
              {payStep === "select" && (
                <>
                  {payError && <div className="text-[#FF6A3D] font-bold text-sm rounded-xl px-4 py-3 mb-4" style={{ border: "2px solid #FF6A3D" }}>{payError}</div>}
                  <p className="text-sm font-extrabold text-[#0F1F1C] mb-3">Choose payment method</p>
                  <div className="space-y-2.5 mb-5">
                    {METHODS.map((m) => (
                      <button key={m.key} onClick={() => setPayMethod(m.key)} className={"w-full flex items-center gap-3 p-3.5 rounded-2xl text-left transition-all " + (payMethod === m.key ? "bg-[#7DF9C1]/30" : "bg-white")} style={{ border: payMethod === m.key ? "3px solid " + INK : "2px solid #d4d9d2" }}>
                        <span className="w-10 h-10 rounded-xl bg-[#0F1F1C] text-[#7DF9C1] flex items-center justify-center text-xl">{m.icon}</span>
                        <span><span className="block font-extrabold text-[#0F1F1C] text-sm">{m.label}</span><span className="block text-xs text-[#0F1F1C]/50">{m.sub}</span></span>
                      </button>
                    ))}
                  </div>
                  <button onClick={handlePay} className="w-full bg-[#FFC93C] text-[#0F1F1C] font-extrabold py-3 rounded-full" style={{ border: "3px solid " + INK, boxShadow: "3px 3px 0 " + INK }}>Pay {RS}{inr(payable(payModal))}</button>
                  <p className="text-[11px] text-[#0F1F1C]/45 text-center mt-3">Demo payment. No real money is charged.</p>
                </>
              )}
              {payStep === "processing" && (
                <div className="text-center py-10">
                  <Coin size={64} className="rp-spin mx-auto mb-4" />
                  <p className="font-extrabold text-[#0F1F1C]">Processing payment...</p>
                  <p className="text-xs text-[#0F1F1C]/50 mt-1">Please do not close this window</p>
                </div>
              )}
              {payStep === "success" && (
                <div className="text-center relative">
                  <div className="w-16 h-16 rounded-full bg-[#7DF9C1] text-[#0F1F1C] flex items-center justify-center text-4xl mx-auto mb-3" style={{ border: "3px solid " + INK }}><MdCheckCircle /></div>
                  <p className="font-extrabold text-[#0F1F1C] text-2xl" style={H}>Payment complete!</p>
                  <div className="bg-[#F5F7F2] rounded-2xl p-4 mt-4 text-left text-sm space-y-2" style={{ border: "2px dashed " + INK }}>
                    <div className="flex justify-between gap-3"><span className="text-[#0F1F1C]/50">Period</span><span className="font-bold text-right">{payModal.month}</span></div>
                    <div className="flex justify-between"><span className="text-[#0F1F1C]/50">Method</span><span className="font-bold">{payModal.paymentMethod}</span></div>
                    <div className="flex justify-between gap-3"><span className="text-[#0F1F1C]/50">Transaction</span><span className="font-bold font-mono text-xs break-all">{payModal.transactionId}</span></div>
                    <div className="flex justify-between gap-3"><span className="text-[#0F1F1C]/50">Receipt</span><span className="font-bold font-mono text-xs">{payModal.receiptNo}</span></div>
                  </div>
                  <div className="flex gap-3 mt-5">
                    <button onClick={() => { setReceipt(payModal); setPayModal(null); }} className="flex-1 py-3 bg-[#0F1F1C] text-white font-extrabold rounded-full text-sm flex items-center justify-center gap-2"><MdReceiptLong /> View receipt</button>
                    <button onClick={() => downloadReceiptPdf(payModal, user)} className="flex-1 py-3 bg-[#FFC93C] text-[#0F1F1C] font-extrabold rounded-full text-sm flex items-center justify-center gap-2" style={{ border: "3px solid " + INK }}><MdDownload /> PDF</button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {receipt && <ReceiptModal payment={receipt} student={user} onClose={() => setReceipt(null)} />}
    </Layout>
  );
};

export default RentPayment;
