const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/authMiddleware");
const { uploadHostelKyc } = require("../middleware/uploadHostelKyc");
const c = require("../controllers/hostelRequestController");

// Tiny in-memory limiter for the public apply endpoint: 5 applications per IP per hour.
// (Single server only. Replace with a shared store if the API ever runs on several instances.)
const hits = new Map();
const WINDOW_MS = 60 * 60 * 1000;
const MAX_HITS = 5;
const applyLimiter = (req, res, next) => {
  const now = Date.now();
  const key = req.ip || "unknown";
  const rec = hits.get(key);
  if (!rec || rec.reset < now) {
    hits.set(key, { count: 1, reset: now + WINDOW_MS });
    return next();
  }
  if (rec.count >= MAX_HITS) {
    return res.status(429).json({ message: "Too many applications from this connection. Please try again later." });
  }
  rec.count += 1;
  next();
};
setInterval(() => {
  const now = Date.now();
  for (const [k, v] of hits) if (v.reset < now) hits.delete(k);
}, 10 * 60 * 1000).unref();

// PUBLIC
// Separate, more relaxed limiter for checking an application status: 20 checks per 10 minutes per IP
const sHits = new Map();
const statusLimiter = (req, res, next) => {
  const now = Date.now();
  const key = req.ip || "unknown";
  const rec = sHits.get(key);
  if (!rec || rec.reset < now) { sHits.set(key, { count: 1, reset: now + 10 * 60 * 1000 }); return next(); }
  if (rec.count >= 20) return res.status(429).json({ message: "Too many checks. Please wait a few minutes and try again." });
  rec.count += 1;
  next();
};

router.post("/apply", applyLimiter, uploadHostelKyc, c.apply);

router.post("/status", statusLimiter, c.status);

// SUPER ADMIN ONLY
router.get("/", protect, authorize("admin"), c.list);
router.get("/:id", protect, authorize("admin"), c.getOne);
router.get("/:id/file/:kind", protect, authorize("admin"), c.getFile);
router.post("/:id/approve", protect, authorize("admin"), c.approve);
router.post("/:id/reject", protect, authorize("admin"), c.reject);

module.exports = router;
