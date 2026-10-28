const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/authMiddleware");
const {
  createComplaint,
  getMyComplaints,
  getAllComplaints,
  updateComplaint,
} = require("../controllers/complaintController");

router.post("/", protect, authorize("student"), createComplaint);
router.get("/my", protect, authorize("student"), getMyComplaints);
router.get("/", protect, authorize("warden", "admin"), getAllComplaints);
router.put("/:id", protect, authorize("warden", "admin"), updateComplaint);

module.exports = router;
