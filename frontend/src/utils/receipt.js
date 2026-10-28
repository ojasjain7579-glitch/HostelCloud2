import { jsPDF } from "jspdf";

const INK = [15, 31, 28], MINT = [125, 249, 193], GREY = [135, 142, 138], LINE = [226, 230, 225];
const nf = (n) => Number(n || 0).toLocaleString("en-IN");
export const fmtD = (d) => (d ? new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "-");
export const fmtDT = (d) => (d ? new Date(d).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: true }) : "-");

const PALETTE = [
  ["#0F5C3F", [15, 92, 63]], ["#1E40AF", [30, 64, 175]], ["#991B1B", [153, 27, 27]],
  ["#6D28D9", [109, 40, 217]], ["#0E7490", [14, 116, 144]], ["#B45309", [180, 83, 9]],
];

export const stampSpec = (name) => {
  const s = String(name || "HostelCloud").toLowerCase();
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  const pal = PALETTE[h % PALETTE.length];
  const shape = (h >>> 8) % 3;
  const words = String(name || "").split(/\s+/).filter((w) => w && !/^(student|hostel|pg|the)$/i.test(w));
  let initials = words.slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  if (initials.length < 2) initials = String(name || "HC").replace(/\s+/g, "").slice(0, 2).toUpperCase();
  return { hex: pal[0], rgb: pal[1], shape, initials };
};

export const receiptData = (p, student) => {
  const s = student || {};
  const info = p.studentInfo || {};
  const h = p.hostelInfo || {};
  const rent = Number(p.amount || 0);
  const lateFee = Number(p.lateFee || 0);
  const messFee = Number(p.messFee || 0); // HC-MS2
  return {
    receiptNo: p.receiptNo || "HC-" + String(p._id || "").slice(-8).toUpperCase(),
    hostelName: h.name || p.hostelName || "HostelCloud",
    hostelAddress: [h.address, h.city].filter(Boolean).join(", "),
    hostelPhone: h.contactPhone || "",
    name: info.name || s.name || "-",
    email: info.email || s.email || "-",
    phone: info.phone || s.phone || "-",
    room: info.roomNumber || s.roomNumber || "-",
    period: p.month || "-",
    dueDate: p.dueDate,
    paidDate: p.paidDate || new Date(),
    rent,
    lateDays: Number(p.lateDays || 0),
    lateFee,
    lateRate: Number(p.lateRate || 100),
    messFee, messDays: Number(p.messDays || 0),
    total: rent + messFee + lateFee,
    method: p.paymentMethod || "-",
    txn: p.transactionId || "-",
  };
};

export const barPattern = (str) => {
  const s = String(str || "HC");
  let h = 2166136261;
  const out = [];
  for (let i = 0; i < 44; i++) {
    h ^= s.charCodeAt(i % s.length) + i;
    h = Math.imul(h, 16777619) >>> 0;
    out.push(1 + (h % 3));
  }
  return out;
};

function drawStamp(doc, spec, cx, cy, k, hostelName, dateStr, txn) {
  const phi = -10, pr = (phi * Math.PI) / 180;
  const c = spec.rgb;
  const pt = (x, y) => {
    const dx = (x - 75) * k, dy = (y - 75) * k;
    return [cx + dx * Math.cos(pr) - dy * Math.sin(pr), cy + dx * Math.sin(pr) + dy * Math.cos(pr)];
  };
  const fs = (u) => u * k * 2.835;
  const name = String(hostelName).toUpperCase();
  doc.setDrawColor(c[0], c[1], c[2]); doc.setFillColor(c[0], c[1], c[2]); doc.setTextColor(c[0], c[1], c[2]);
  try { doc.setGState(new doc.GState({ opacity: 0.88 })); } catch (e) {}

  const txtC = (s, u, x, y) => {
    doc.setFont("helvetica", "bold"); doc.setFontSize(fs(u));
    const w = doc.getTextWidth(s);
    const [px, py] = pt(x, y);
    const a = -pr;
    doc.text(s, px - (w / 2) * Math.cos(a), py + (w / 2) * Math.sin(a), { angle: -phi });
  };
  const arc = (s, u, r, top) => {
    doc.setFont("helvetica", "bold"); doc.setFontSize(fs(u));
    const ws = [...s].map((ch) => doc.getTextWidth(ch) / k + 0.8);
    const tot = ws.reduce((a, b) => a + b, 0) / r;
    let th = top ? -Math.PI / 2 - tot / 2 : Math.PI / 2 + tot / 2;
    [...s].forEach((ch, i) => {
      const st = ws[i] / r;
      const mid = top ? th + st / 2 : th - st / 2;
      const [x, y] = pt(75 + r * Math.cos(th), 75 + r * Math.sin(th));
      const rho = ((top ? mid + Math.PI / 2 : mid - Math.PI / 2) * 180) / Math.PI + phi;
      doc.text(ch, x, y, { angle: -rho });
      th += top ? st : -st;
    });
  };
  const ring = (r, lw) => { doc.setLineWidth(lw * k); doc.circle(cx, cy, r * k, "S"); };
  const frame = (x, y, w, h, lw) => {
    doc.setLineWidth(lw * k);
    const p = [pt(x, y), pt(x + w, y), pt(x + w, y + h), pt(x, y + h)];
    for (let i = 0; i < 4; i++) doc.line(p[i][0], p[i][1], p[(i + 1) % 4][0], p[(i + 1) % 4][1]);
  };

  if (spec.shape === 1) {
    frame(6, 30, 138, 90, 3.5); frame(12, 36, 126, 78, 1.2);
    const n = name.slice(0, 30);
    txtC(n, n.length > 22 ? 8.5 : 11, 75, 54);
    txtC("PAID", 30, 75, 88);
    txtC(dateStr, 8, 75, 99);
    txtC("HOSTELCLOUD \u2022 VERIFIED", 5.5, 75, 109);
  } else {
    if (spec.shape === 0) { ring(71, 3.5); ring(64, 1.2); }
    else {
      for (let i = 0; i < 48; i++) { const t = (i / 48) * Math.PI * 2; const [x, y] = pt(75 + 69 * Math.cos(t), 75 + 69 * Math.sin(t)); doc.circle(x, y, 1.7 * k, "F"); }
      ring(63, 1.5);
    }
    ring(44, 1.6);
    const n = name.slice(0, 26);
    arc(n, n.length > 20 ? 8 : 9.5, spec.shape === 0 ? 55 : 50, true);
    arc("HOSTELCLOUD \u2022 VERIFIED", 7.5, spec.shape === 0 ? 61 : 60, false);
    txtC(spec.initials, 9, 75, 62);
    txtC("PAID", 26, 75, 84);
    txtC(dateStr, 7.5, 75, 96);
    txtC("TXN " + String(txn || "").slice(-10), 6, 75, 106);
  }
  try { doc.setGState(new doc.GState({ opacity: 1 })); } catch (e) {}
}

export function downloadReceiptPdf(p, student) {
  const r = receiptData(p, student);
  const spec = stampSpec(r.hostelName);
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const fill = (c) => doc.setFillColor(c[0], c[1], c[2]);
  const draw = (c) => doc.setDrawColor(c[0], c[1], c[2]);
  const txt = (c) => doc.setTextColor(c[0], c[1], c[2]);
  const T = (s, x, y, o) => doc.text(String(s), x, y, o);
  const font = (w, size, c) => { doc.setFont("helvetica", w); doc.setFontSize(size); txt(c); };
  const label = (s, x, y, o) => { font("normal", 6.5, GREY); T(s, x, y, o); };

  fill([255, 255, 255]); doc.rect(0, 0, 210, 297, "F");
  draw(LINE); doc.setLineWidth(0.4); doc.roundedRect(12, 12, 186, 273, 3, 3, "S");
  fill(MINT); doc.rect(12.5, 12.5, 185, 2, "F");

  fill(MINT); doc.roundedRect(22, 22, 12, 12, 3, 3, "F");
  fill(INK); doc.triangle(23.6, 28.6, 28, 24.4, 32.4, 28.6, "F"); doc.rect(25.4, 28.6, 5.2, 4, "F");
  font("normal", 16, INK); T("HostelCloud", 38, 29.5);
  font("normal", 7, GREY); T("RENT PAYMENT RECEIPT", 38, 34.5);
  label("RECEIPT NO.", 188, 26.5, { align: "right" });
  font("normal", 10, INK); T(r.receiptNo, 188, 32, { align: "right" });
  draw(LINE); doc.setLineWidth(0.3); doc.line(22, 41, 188, 41);

  font("normal", 18, spec.rgb); T(doc.splitTextToSize(r.hostelName, 166)[0], 22, 54);
  font("normal", 8, GREY);
  if (r.hostelAddress) T(doc.splitTextToSize(r.hostelAddress, 166)[0], 22, 60);
  if (r.hostelPhone) T("Ph: " + r.hostelPhone, 22, 65);

  label("BILLED TO", 22, 78);
  font("normal", 12, INK); T(doc.splitTextToSize(r.name, 80)[0], 22, 85);
  font("normal", 8.5, GREY); T(doc.splitTextToSize(r.email, 80)[0], 22, 91); T("Phone: " + r.phone, 22, 96); T("Room: " + r.room, 22, 101);

  label("PAID ON", 112, 78); font("normal", 9.5, INK); T(fmtDT(r.paidDate), 112, 84);
  label("PAYMENT METHOD", 112, 92); font("normal", 9.5, INK); T(r.method, 112, 98);
  label("TRANSACTION ID", 112, 106); font("normal", 8, INK); T(doc.splitTextToSize(r.txn, 76)[0], 112, 111);

  draw(INK); doc.setLineWidth(0.3); doc.line(22, 120, 188, 120);
  label("DESCRIPTION", 22, 125); label("AMOUNT", 188, 125, { align: "right" });
  draw(LINE); doc.line(22, 128, 188, 128);

  font("normal", 10.5, INK); T("Hostel rent", 22, 136);
  font("normal", 8, GREY); T("Period: " + r.period, 22, 141);
  font("normal", 10.5, INK); T("Rs. " + nf(r.rent), 188, 136, { align: "right" });
  if (r.messFee > 0) { font("normal", 8, GREY); T("+ Mess fee (" + r.messDays + " day(s)): Rs. " + nf(r.messFee), 188, 141, { align: "right" }); }
  draw(LINE); doc.line(22, 146, 188, 146);

  font("normal", 10.5, INK); T("Late fee", 22, 154);
  font("normal", 8, GREY);
  T(r.lateDays > 0 ? r.lateDays + " day(s) x Rs. " + r.lateRate + " after due date " + fmtD(r.dueDate) : "Paid on time, no late fee", 22, 159);
  font("normal", 10.5, INK); T("Rs. " + nf(r.lateFee), 188, 154, { align: "right" });

  fill([226, 252, 240]); doc.roundedRect(22, 166, 166, 14, 2.5, 2.5, "F");
  font("normal", 9, INK); T("TOTAL PAID", 28, 174.6);
  font("bold", 15, INK); T("Rs. " + nf(r.total), 182, 175.2, { align: "right" });

  const cell = (l, v, x) => { label(l, x, 192); font("normal", 9.5, INK); T(v, x, 198); };
  cell("DUE DATE", fmtD(r.dueDate), 22); cell("PAID ON", fmtD(r.paidDate), 70); cell("STATUS", "Paid in full", 118);

  fill(INK);
  let x = 22;
  barPattern(r.receiptNo).forEach((w, i) => { const bw = w * 0.42; if (i % 2 === 0 && x + bw < 110) doc.rect(x, 222, bw, 12, "F"); x += bw + 0.32; });
  font("normal", 7, GREY); T(r.receiptNo, 22, 239);
  T(doc.splitTextToSize("Payment received and verified by the hostel office. This is a computer generated receipt for a demo payment. No signature required.", 84), 22, 247);

  drawStamp(doc, spec, 152, 224, 0.34, r.hostelName, fmtD(r.paidDate), r.txn);

  font("normal", 7, GREY);
  T("Issued by HostelCloud on behalf of " + r.hostelName, 105, 276, { align: "center" });
  doc.save("Rent-Receipt-" + r.receiptNo + ".pdf");
}
