const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/authMiddleware");
const {
  createVisitor,
  getMyVisitors,
  getAllVisitors,
  updateVisitor,
} = require("../controllers/visitorController");

router.post("/", protect, authorize("student"), createVisitor);
router.get("/my", protect, authorize("student"), getMyVisitors);
router.get("/", protect, authorize("warden", "admin"), getAllVisitors);
router.put("/:id", protect, authorize("warden", "admin"), updateVisitor);

module.exports = router;
