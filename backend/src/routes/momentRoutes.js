const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/authMiddleware");
const { uploadMoments } = require("../middleware/momentsUpload");
const { createMoment, getMoments, getMomentImage, deleteMoment } = require("../controllers/momentController");

router.get("/", protect, getMoments);
router.get("/:id/image/:index", protect, getMomentImage);
router.post("/", protect, authorize("warden", "admin"), uploadMoments.array("images", 6), createMoment);
router.delete("/:id", protect, authorize("warden", "admin"), deleteMoment);

module.exports = router;
