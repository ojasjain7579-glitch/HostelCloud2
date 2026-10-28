const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/authMiddleware");
const { createNotice, getNotices, deleteNotice } = require("../controllers/noticeController");

router.get("/", protect, getNotices);
router.post("/", protect, authorize("warden", "admin"), createNotice);
router.delete("/:id", protect, authorize("warden", "admin"), deleteNotice);

module.exports = router;
