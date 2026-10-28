const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/authMiddleware");
const {
  getMyPayments, getMyUpcoming, payFee, getAllPayments, getAnalytics,
  sendReminder, remindAll, createPayment, generateMonthlyFee,
} = require("../controllers/paymentController");

router.get("/my", protect, authorize("student"), getMyPayments);
router.get("/my-next", protect, authorize("student"), getMyUpcoming);
router.get("/analytics", protect, authorize("warden", "admin"), getAnalytics);
router.post("/remind-all", protect, authorize("warden", "admin"), remindAll);
router.post("/:id/remind", protect, authorize("warden", "admin"), sendReminder);
router.post("/:id/pay", protect, authorize("student"), payFee);
router.get("/", protect, authorize("warden", "admin"), getAllPayments);
router.post("/", protect, authorize("warden", "admin"), createPayment);

module.exports = router;

