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
