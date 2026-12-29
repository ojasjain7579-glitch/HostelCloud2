const express = require("express");
const mongoose = require("mongoose");
const HostelRequest = require("../models/HostelRequest");
const { signRequest, same } = require("../services/certSign");

const router = express.Router();

// 60 checks per 10 minutes per IP
const hits = new Map();
const limiter = (req, res, next) => {
  const now = Date.now();
  const key = req.ip || "unknown";
  const rec = hits.get(key);
  if (!rec || rec.reset < now) { hits.set(key, { count: 1, reset: now + 10 * 60 * 1000 }); return next(); }
  if (rec.count >= 60) return res.status(429).json({ valid: false, message: "Too many checks. Please wait a few minutes." });
  rec.count += 1;
  next();
};

const maskName = (n) => String(n || "").split(" ").filter(Boolean).map((w) => w[0] + "*".repeat(Math.max(1, w.length - 1))).join(" ");

// Valid only when the code matches the live record. Nothing is returned otherwise.
router.get("/:id", limiter, async (req, res) => {
  try {
    const id = req.params.id;
    const code = String(req.query.c || "").toUpperCase();
    if (!mongoose.Types.ObjectId.isValid(id) || !code) return res.json({ valid: false });
    const rq = await HostelRequest.findById(id).lean();
    const expected = rq ? signRequest(rq) : "";
    if (!rq || !expected || !same(expected, code)) return res.json({ valid: false });
    res.json({
      valid: true,
      code: expected,
      status: rq.status,
      hostelName: rq.hostelName,
      city: rq.city,
      ownerName: maskName(rq.ownerName),
      decidedOn: rq.reviewedAt,
      reference: "HC-" + new Date(rq.createdAt).getFullYear() + "-" + String(rq._id).slice(-6).toUpperCase(),
      listingId: rq.hostel ? "HCH-" + String(rq.hostel).slice(-6).toUpperCase() : "",
    });
  } catch (e) {
    res.json({ valid: false });
  }
});

// Verify by typing the reference number and the code printed on the paper
router.post("/lookup", limiter, async (req, res) => {
  try {
    const ref = String((req.body && req.body.reference) || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
    const code = String((req.body && req.body.code) || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (ref.length < 10 || code.length !== 12) return res.json({ valid: false });
    const grouped = code.match(/.{4}/g).join("-");
    const tail = ref.slice(-6).toLowerCase();
    const list = await HostelRequest.find({ status: { $in: ["approved", "rejected"] } })
      .select("_id status hostelName ownerEmail ownerName city reviewedAt createdAt hostel").limit(3000).lean();
    const rq = list.find((x) => String(x._id).slice(-6) === tail
      && ("HC" + new Date(x.createdAt).getFullYear() + String(x._id).slice(-6).toUpperCase()) === ref
      && same(signRequest(x), grouped));
    if (!rq) return res.json({ valid: false });
    res.json({
      valid: true,
      code: grouped,
      status: rq.status,
      hostelName: rq.hostelName,
      city: rq.city,
      ownerName: maskName(rq.ownerName),
      decidedOn: rq.reviewedAt,
      reference: "HC-" + new Date(rq.createdAt).getFullYear() + "-" + String(rq._id).slice(-6).toUpperCase(),
      listingId: rq.hostel ? "HCH-" + String(rq.hostel).slice(-6).toUpperCase() : "",
    });
  } catch (e) {
    res.json({ valid: false });
  }
});

module.exports = router;
