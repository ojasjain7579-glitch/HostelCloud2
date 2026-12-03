const crypto = require("crypto");

const secret = () => (process.env.CERT_SECRET || process.env.JWT_SECRET || "hostelcloud") + "|certificate";
const payload = (rq) => [
  String(rq._id), rq.status, rq.hostelName,
  String(rq.ownerEmail || "").toLowerCase(),
  rq.reviewedAt ? new Date(rq.reviewedAt).toISOString() : "",
].join("|");

// 12 character code, signed with a server secret. It changes if the status, hostel, owner or date changes.
const signRequest = (rq) => {
  if (!rq || !rq.status || rq.status === "pending") return "";
  const hex = crypto.createHmac("sha256", secret()).update(payload(rq)).digest("hex").toUpperCase().slice(0, 12);
  return hex.match(/.{4}/g).join("-");
};

const same = (a, b) => {
  try {
    const x = Buffer.from(String(a));
    const y = Buffer.from(String(b));
    return x.length === y.length && crypto.timingSafeEqual(x, y);
  } catch (e) { return false; }
};

module.exports = { signRequest, same };
