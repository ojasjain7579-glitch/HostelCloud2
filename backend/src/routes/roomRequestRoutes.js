const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/authMiddleware");
const { uploadKyc } = require("../middleware/upload");
const {
  createRoomRequest,
  getRoomRequests,
  getMyRoomRequests,
  getKycImage,
  updateRoomRequest,
} = require("../controllers/roomController");

router.post("/", protect, authorize("student"), uploadKyc, createRoomRequest);
router.get("/", protect, authorize("warden", "admin"), getRoomRequests);
router.get("/my", protect, authorize("student"), getMyRoomRequests);
router.get("/:id/kyc-image", protect, authorize("warden", "admin"), getKycImage);
router.put("/:id", protect, authorize("warden", "admin"), updateRoomRequest);

module.exports = router;
