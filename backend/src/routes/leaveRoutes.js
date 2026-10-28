const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/authMiddleware");
const c = require("../controllers/leaveController");
const S = authorize("student"), W = authorize("warden", "admin");

router.post("/", protect, S, c.createLeave);
router.get("/my", protect, S, c.myLeaves);
router.get("/", protect, W, c.listLeaves);
router.get("/report", protect, W, c.report);
router.get("/rules", protect, W, c.getRules);
router.put("/rules", protect, W, c.putRules);
router.get("/verify/:code", protect, W, c.verifyPass);
router.get("/fines", protect, W, c.listFines);
router.post("/unauthorized", protect, W, c.unauthorized);
router.put("/fines/:id/waive", protect, W, c.waiveFine);
router.post("/fines/:id/pay", protect, S, c.payFine);
router.put("/:id/cancel", protect, S, c.cancelLeave);
router.put("/:id/decide", protect, W, c.decideLeave);
router.post("/:id/exit", protect, W, c.markExit);
router.post("/:id/return", protect, W, c.markReturn);

module.exports = router;
