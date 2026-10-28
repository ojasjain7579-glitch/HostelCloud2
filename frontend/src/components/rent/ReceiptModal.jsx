import { useEffect } from "react";
import { MdClose, MdDownload, MdPrint } from "react-icons/md";
import { receiptData, downloadReceiptPdf, barPattern, stampSpec, fmtD, fmtDT } from "../../utils/receipt";

const RS = "\u20B9";
const nf = (n) => Number(n || 0).toLocaleString("en-IN");
const INK = "#0F1F1C";
const SANS = { fontFamily: "'DM Sans', 'Segoe UI', Arial, sans-serif", fontWeight: 300 };
const HEAD = { fontFamily: "'Bricolage Grotesque', 'DM Sans', sans-serif", fontWeight: 300 };

function Lbl({ children }) {
  return <div className="text-[10px] tracking-[0.18em] text-[#0F1F1C]/45 uppercase mb-1" style={{ fontWeight: 400 }}>{children}</div>;
}

function Stamp({ spec, hostel, date, txn }) {
  const c = spec.hex;
  const name = String(hostel).toUpperCase();
  const rt = spec.shape === 0 ? 55 : 50;
  const rb = spec.shape === 0 ? 61 : 60;
  const n1 = name.slice(0, 26);
  const n2 = name.slice(0, 30);
  const dots = [];
  for (let i = 0; i < 48; i++) {
    const t = (i / 48) * Math.PI * 2;
    dots.push(<circle key={i} cx={75 + 69 * Math.cos(t)} cy={75 + 69 * Math.sin(t)} r="1.7" fill={c} stroke="none" />);
  }
  return (
    <svg className="rc-stamp flex-shrink-0" width="160" height="160" viewBox="0 0 150 150">
      <defs>
        <filter id="rcRough"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" result="n" /><feDisplacementMap in="SourceGraphic" in2="n" scale="1.5" /></filter>
        <path id="rcArcTop" d={"M " + (75 - rt) + ",75 A " + rt + "," + rt + " 0 0 1 " + (75 + rt) + ",75"} />
        <path id="rcArcBot" d={"M " + (75 - rb) + ",75 A " + rb + "," + rb + " 0 0 0 " + (75 + rb) + ",75"} />
      </defs>
      <g filter="url(#rcRough)" fill="none" stroke={c}>
        {spec.shape === 1 && <rect x="6" y="30" width="138" height="90" rx="10" strokeWidth="3.5" />}
        {spec.shape === 1 && <rect x="12" y="36" width="126" height="78" rx="6" strokeWidth="1.2" />}
        {spec.shape === 0 && <circle cx="75" cy="75" r="71" strokeWidth="3.5" />}
        {spec.shape === 0 && <circle cx="75" cy="75" r="64" strokeWidth="1.2" />}
        {spec.shape === 2 && dots}
        {spec.shape === 2 && <circle cx="75" cy="75" r="63" strokeWidth="1.5" />}
        {spec.shape !== 1 && <circle cx="75" cy="75" r="44" strokeWidth="1.6" />}
        <g fill={c} stroke="none" fontFamily="Arial,Helvetica,sans-serif" fontWeight="bold" textAnchor="middle">
          {spec.shape === 1 && <text x="75" y="54" fontSize={n2.length > 22 ? 8.5 : 11}>{n2}</text>}
          {spec.shape === 1 && <text x="75" y="88" fontSize="30" letterSpacing="1">PAID</text>}
          {spec.shape === 1 && <text x="75" y="99" fontSize="8">{date}</text>}
          {spec.shape === 1 && <text x="75" y="109" fontSize="5.5" letterSpacing="1">HOSTELCLOUD {"\u2022"} VERIFIED</text>}
          {spec.shape !== 1 && <text fontSize={n1.length > 20 ? 8 : 9.5} letterSpacing="1"><textPath href="#rcArcTop" startOffset="50%">{n1}</textPath></text>}
          {spec.shape !== 1 && <text fontSize="7.5" letterSpacing="1.4"><textPath href="#rcArcBot" startOffset="50%">HOSTELCLOUD {"\u2022"} VERIFIED</textPath></text>}
          {spec.shape !== 1 && <text x="75" y="62" fontSize="9">{spec.initials}</text>}
          {spec.shape !== 1 && <text x="75" y="84" fontSize="26" letterSpacing="1">PAID</text>}
          {spec.shape !== 1 && <text x="75" y="96" fontSize="7.5">{date}</text>}
          {spec.shape !== 1 && <text x="75" y="106" fontSize="6">{"TXN " + String(txn).slice(-10)}</text>}
        </g>
      </g>
    </svg>
  );
}

export default function ReceiptModal({ payment, student, onClose }) {
  useEffect(() => {
    const k = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  if (!payment) return null;
  const r = receiptData(payment, student);
  const spec = stampSpec(r.hostelName);
  const bars = barPattern(r.receiptNo);
  let bx = 0;
  const barRects = [];
  bars.forEach((w, i) => {
    const bw = w * 1.5;
    const x = bx;
    bx += bw + 1.1;
    if (i % 2 === 0 && x + bw < 180) barRects.push(<rect key={i} x={x} y="0" width={bw} height="38" fill="#0F1F1C" />);
  });

  return (
    <div className="fixed inset-0 z-[60] bg-black/70 overflow-y-auto p-4" onClick={onClose}>
      <style>{`
        @keyframes rcStamp{0%{opacity:0;transform:rotate(14deg) scale(2.4)}60%{opacity:1;transform:rotate(-10deg) scale(.92)}100%{opacity:.9;transform:rotate(-10deg) scale(1)}}
        .rc-stamp{animation:rcStamp .7s .35s cubic-bezier(.2,.8,.2,1) both}
        @media print{body *{visibility:hidden}#rcpt-print,#rcpt-print *{visibility:visible}#rcpt-print{position:absolute;left:0;top:0;width:100%;box-shadow:none!important}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}}
      `}</style>
      <div className="max-w-xl mx-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-end gap-2 mb-3">
          <button onClick={() => downloadReceiptPdf(payment, student)} className="flex items-center gap-2 bg-[#FFC93C] text-[#0F1F1C] font-bold px-4 py-2 rounded-full text-sm" style={{ border: "2px solid " + INK }}><MdDownload /> Download PDF</button>
          <button onClick={() => window.print()} className="flex items-center gap-2 bg-white text-[#0F1F1C] font-bold px-4 py-2 rounded-full text-sm" style={{ border: "2px solid " + INK }}><MdPrint /> Print</button>
          <button onClick={onClose} className="bg-white text-[#0F1F1C] rounded-full w-10 h-10 flex items-center justify-center text-xl" style={{ border: "2px solid " + INK }} aria-label="Close"><MdClose /></button>
        </div>

        <div id="rcpt-print" className="relative bg-white rounded-3xl overflow-hidden" style={{ ...SANS, border: "1px solid #d9ded8", boxShadow: "0 12px 40px rgba(0,0,0,.25)" }}>
          <div className="h-1.5 bg-[#7DF9C1]" />
          <svg className="absolute right-[-40px] top-[170px] pointer-events-none" width="300" height="300" viewBox="0 0 44 44" style={{ opacity: 0.035 }}>
            <rect width="44" height="44" rx="12" fill={INK} /><path d="M12 22 L22 13 L32 22 V32 H25 V25 H19 V32 H12 Z" fill="#fff" />
          </svg>

          <div className="relative p-7">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <svg width="40" height="40" viewBox="0 0 44 44"><rect width="44" height="44" rx="12" fill="#7DF9C1" /><path d="M12 22 L22 13 L32 22 V32 H25 V25 H19 V32 H12 Z" fill="#0F1F1C" /></svg>
                <div>
                  <div className="text-2xl text-[#0F1F1C] leading-none" style={HEAD}>HostelCloud</div>
                  <div className="text-[10px] tracking-[0.2em] text-[#0F1F1C]/45 mt-1" style={{ fontWeight: 400 }}>RENT PAYMENT RECEIPT</div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-[10px] tracking-[0.18em] text-[#0F1F1C]/45" style={{ fontWeight: 400 }}>RECEIPT NO.</div>
                <div className="text-sm text-[#0F1F1C] font-mono">{r.receiptNo}</div>
              </div>
            </div>

            <div className="mt-6 pb-5 border-b border-[#0F1F1C]/10">
              <div className="text-3xl leading-tight" style={{ ...HEAD, color: spec.hex }}>{r.hostelName}</div>
              <div className="text-xs text-[#0F1F1C]/55 mt-1">{[r.hostelAddress, r.hostelPhone && "Ph: " + r.hostelPhone].filter(Boolean).join("  |  ")}</div>
            </div>

            <div className="mt-5 grid sm:grid-cols-2 gap-5">
              <div>
                <Lbl>Billed to</Lbl>
                <div className="text-lg text-[#0F1F1C] leading-tight" style={{ fontWeight: 400 }}>{r.name}</div>
                <div className="text-xs text-[#0F1F1C]/55 break-all mt-0.5">{r.email}</div>
                <div className="text-xs text-[#0F1F1C]/55">Phone: {r.phone}</div>
                <div className="text-xs text-[#0F1F1C]/55">Room: {r.room}</div>
              </div>
              <div className="space-y-2.5">
                <div><Lbl>Paid on</Lbl><div className="text-sm text-[#0F1F1C]" style={{ fontWeight: 400 }}>{fmtDT(r.paidDate)}</div></div>
                <div><Lbl>Payment method</Lbl><div className="text-sm text-[#0F1F1C]" style={{ fontWeight: 400 }}>{r.method}</div></div>
                <div><Lbl>Transaction ID</Lbl><div className="text-xs text-[#0F1F1C] break-all font-mono">{r.txn}</div></div>
              </div>
            </div>

            <div className="mt-6 border-t border-[#0F1F1C]/70">
              <div className="flex justify-between pt-2 border-b border-[#0F1F1C]/10"><Lbl>Description</Lbl><Lbl>Amount</Lbl></div>
              <div className="flex justify-between py-3 border-b border-[#0F1F1C]/10">
                <div><div className="text-[#0F1F1C]" style={{ fontWeight: 400 }}>Hostel rent</div><div className="text-xs text-[#0F1F1C]/50">Period: {r.period}</div></div>
                <div className="text-[#0F1F1C]" style={{ fontWeight: 400 }}>{RS}{nf(r.rent)}</div>
              </div>
              {r.messFee > 0 && (
                <div className="flex justify-between py-3 border-b border-[#0F1F1C]/10">
                  <div><div className="text-[#0F1F1C]" style={{ fontWeight: 400 }}>Mess fee</div><div className="text-xs text-[#0F1F1C]/50">{r.messDays} day(s) of mess in this period</div></div>
                  <div className="text-[#0F1F1C]" style={{ fontWeight: 400 }}>{RS}{nf(r.messFee)}</div>
                </div>
              )} {/* HC-MS2 */}
              <div className="flex justify-between py-3">
                <div><div className="text-[#0F1F1C]" style={{ fontWeight: 400 }}>Late fee</div>
                  <div className="text-xs text-[#0F1F1C]/50">{r.lateDays > 0 ? r.lateDays + " day(s) x " + RS + r.lateRate + " after due date " + fmtD(r.dueDate) : "Paid on time, no late fee"}</div></div>
                <div className="text-[#0F1F1C]" style={{ fontWeight: 400 }}>{RS}{nf(r.lateFee)}</div>
              </div>
              <div className="flex justify-between items-center rounded-xl px-4 py-3 bg-[#E2FCF0]">
                <span className="text-xs tracking-[0.18em] text-[#0F1F1C]/70" style={{ fontWeight: 400 }}>TOTAL PAID</span>
                <span className="text-2xl text-[#0F1F1C]" style={{ ...HEAD, fontWeight: 600 }}>{RS}{nf(r.total)}</span>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2">
              <div><Lbl>Due date</Lbl><div className="text-sm text-[#0F1F1C]" style={{ fontWeight: 400 }}>{fmtD(r.dueDate)}</div></div>
              <div><Lbl>Paid on</Lbl><div className="text-sm text-[#0F1F1C]" style={{ fontWeight: 400 }}>{fmtD(r.paidDate)}</div></div>
              <div><Lbl>Status</Lbl><div className="text-sm" style={{ fontWeight: 500, color: spec.hex }}>Paid in full</div></div>
            </div>

            <div className="mt-6 flex items-end justify-between gap-4">
              <div>
                <svg width="180" height="38" viewBox="0 0 180 38" aria-label="receipt barcode">{barRects}</svg>
                <div className="text-[10px] text-[#0F1F1C]/45 mt-1 font-mono">{r.receiptNo}</div>
                <p className="text-[10px] text-[#0F1F1C]/40 mt-2 max-w-[230px] leading-relaxed">Payment received and verified by the hostel office. Computer generated receipt (demo payment). No signature required.</p>
              </div>
              <Stamp spec={spec} hostel={r.hostelName} date={fmtD(r.paidDate)} txn={r.txn} />
            </div>

            <div className="mt-6 pt-3 border-t border-[#0F1F1C]/10 text-center text-[10px] text-[#0F1F1C]/40">Issued by HostelCloud on behalf of {r.hostelName}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
