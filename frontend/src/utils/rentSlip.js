const inr = (n) => Number(n || 0).toLocaleString("en-IN");
const esc = (s) =>
  String(s ?? "-").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const fmtDateTime = (d) =>
  d
    ? new Date(d).toLocaleString("en-IN", {
        day: "numeric", month: "short", year: "numeric",
        hour: "2-digit", minute: "2-digit", hour12: true,
      })
    : "-";

// p = payment object, student = { name, roomNumber }
export const openSlip = (p, student) => {
  const total = p.totalPayable ?? Number(p.amount || 0) + Number(p.lateFee || 0);
  const receiptNo = "HC-" + String(p._id || "").slice(-8).toUpperCase();
  const hostel = p.hostelName || "Sunrise Student Hostel";
  const html = `<!doctype html><html><head><meta charset="utf-8"><title>Rent Slip ${esc(receiptNo)}</title>
<style>
*{box-sizing:border-box}body{font-family:Arial,Helvetica,sans-serif;background:#F5F7F2;margin:0;padding:24px;color:#0F1F1C}
.slip{max-width:580px;margin:0 auto;background:#fff;border-radius:16px;overflow:hidden;border:1px solid #e5e7eb}
.head{background:#0F1F1C;color:#fff;padding:24px;display:flex;align-items:center;justify-content:space-between;gap:12px}
.brand{display:flex;align-items:center;gap:12px}
.brand h1{margin:0;font-size:22px;letter-spacing:-0.5px}.brand p{margin:3px 0 0;color:#7DF9C1;font-size:12px}
.paid{background:#7DF9C1;color:#0F1F1C;font-weight:bold;font-size:12px;padding:6px 14px;border-radius:99px}
.hostel{background:#16302B;color:#fff;padding:12px 24px;font-size:13px;display:flex;justify-content:space-between}
.hostel b{color:#7DF9C1}
.body{padding:24px}.stampwrap{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:14px}.stampnote{font-size:12px;color:#6b7280;max-width:240px;line-height:1.5}.stamp{transform:rotate(-12deg);opacity:.88;flex-shrink:0}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}.row{display:flex;justify-content:space-between;padding:10px 0;border-bottom:1px solid #eef0ec;font-size:14px}
.row span:first-child{color:#6b7280}.row span:last-child{font-weight:bold;text-align:right}
.total{display:flex;justify-content:space-between;background:#7DF9C1;border-radius:12px;padding:16px;margin-top:18px;font-size:18px;font-weight:bold}
.foot{text-align:center;color:#9ca3af;font-size:12px;padding:0 24px 24px}
.btn{display:block;margin:20px auto 0;background:#0F1F1C;color:#fff;border:0;border-radius:99px;padding:12px 28px;font-weight:bold;cursor:pointer}
@media print{body{background:#fff;padding:0}.btn{display:none}.slip{border:0}}
</style></head><body><div class="slip">
<div class="head">
  <div class="brand">
    <svg width="44" height="44" viewBox="0 0 44 44"><rect width="44" height="44" rx="12" fill="#7DF9C1"/><path d="M12 22 L22 13 L32 22 V32 H25 V25 H19 V32 H12 Z" fill="#0F1F1C"/></svg>
    <div><h1>HostelCloud</h1><p>Rent Payment Receipt</p></div>
  </div>
  <span class="paid">PAID</span>
</div>
<div class="hostel"><span>Hostel: <b>${esc(hostel)}</b></span><span>Paid to: <b>Warden, ${esc(hostel)}</b></span></div>
<div class="body">
<div class="row"><span>Receipt No.</span><span>${esc(receiptNo)}</span></div>
<div class="row"><span>Student</span><span>${esc(student && student.name)}</span></div>
<div class="row"><span>Room</span><span>${esc(student && student.roomNumber)}</span></div>
<div class="row"><span>Rent for</span><span>${esc(p.month)}</span></div>
<div class="row"><span>Due date</span><span>${esc(new Date(p.dueDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }))}</span></div>
<div class="row"><span>Rent amount</span><span>Rs. ${inr(p.amount)}</span></div>
<div class="row"><span>Late fee</span><span>Rs. ${inr(p.lateFee)}</span></div>
<div class="row"><span>Payment method</span><span>${esc(p.paymentMethod)}</span></div>
<div class="row"><span>Transaction ID</span><span>${esc(p.transactionId)}</span></div>
<div class="row"><span>Paid on (date and time)</span><span>${esc(fmtDateTime(p.paidDate))}</span></div>
<div class="total"><span>Total paid</span><span>Rs. ${inr(total)}</span></div>
<div class="stampwrap">
  <div class="stampnote">Payment received and verified by the hostel office.<br>Receipt valid with the stamp shown here.</div>
  <svg class="stamp" width="160" height="160" viewBox="0 0 150 150" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <filter id="rough"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="1.6"/></filter>
      <path id="arcTop" d="M 18,75 A 57,57 0 0 1 132,75"/>
      <path id="arcBot" d="M 14,75 A 61,61 0 0 0 136,75"/>
    </defs>
    <g filter="url(#rough)" fill="none" stroke="#0F5C3F">
      <circle cx="75" cy="75" r="71" stroke-width="3.5"/>
      <circle cx="75" cy="75" r="64" stroke-width="1.2"/>
      <circle cx="75" cy="75" r="42" stroke-width="1.6"/>
      <g fill="#0F5C3F" stroke="none" font-family="Arial,Helvetica,sans-serif" font-weight="bold" text-anchor="middle">
        <text font-size="10" letter-spacing="1"><textPath href="#arcTop" startOffset="50%">${esc(String(hostel).toUpperCase().slice(0, 26))}</textPath></text>
        <text font-size="8.5" letter-spacing="1.5"><textPath href="#arcBot" startOffset="50%">HOSTELCLOUD &#8226; VERIFIED</textPath></text>
        <text x="75" y="83" font-size="26" letter-spacing="1">PAID</text>
        <text x="75" y="95" font-size="7.5">${esc(p.paidDate ? new Date(p.paidDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "-")}</text>
        <text x="75" y="105" font-size="6">TXN ${esc(String(p.transactionId || "").slice(-10))}</text>
      </g>
    </g>
  </svg>
</div>
</div>
<div class="foot">Issued by HostelCloud on behalf of ${esc(hostel)}. This is a computer generated receipt (demo payment). No signature required.</div>
</div><button class="btn" onclick="window.print()">Print / Save as PDF</button></body></html>`;
  const w = window.open("", "_blank");
  if (!w) {
    alert("Please allow pop-ups for this site to download the slip.");
    return;
  }
  w.document.open();
  w.document.write(html);
  w.document.close();
  setTimeout(() => w.print(), 500);
};
