const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/authMiddleware");
const {
  getEligibleStudents,
  createInvite,
  getAllInvites,
  getMyInvites,
  respondInvite,
} = require("../controllers/roomInviteController");

router.get("/eligible-students", protect, authorize("warden", "admin"), getEligibleStudents);
router.post("/", protect, authorize("warden", "admin"), createInvite);
router.get("/", protect, authorize("warden", "admin"), getAllInvites);
router.get("/my", protect, authorize("student"), getMyInvites);
router.put("/:id", protect, authorize("student"), respondInvite);

module.exports = router;
