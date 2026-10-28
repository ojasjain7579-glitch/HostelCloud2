const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/authMiddleware");
const c = require("../controllers/adminDataController");

router.use(protect, authorize("admin"));

router.get("/students", c.getStudents);
router.get("/rooms", c.getRooms);
router.get("/payments", c.getPayments);
router.get("/complaints", c.getComplaints);
router.get("/reports", c.getReports);
router.get("/announcements", c.getAnnouncements);
router.post("/announcements", c.createAnnouncement);
router.delete("/announcements/:id", c.deleteAnnouncement);

module.exports = router;
