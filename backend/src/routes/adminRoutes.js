const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/authMiddleware");
const { uploadHostelImages } = require("../middleware/uploadHostel");
const a = require("../controllers/adminController");

router.use(protect, authorize("admin"));

router.get("/hostels", a.listHostels);
router.post("/hostels", uploadHostelImages, a.createHostel);
router.put("/hostels/:id", uploadHostelImages, a.updateHostel);
router.delete("/hostels/:id/images/:filename", a.removeHostelImage);

router.get("/wardens", a.listWardens);
router.post("/wardens", a.createWarden);
router.delete("/wardens/:id", a.deleteWarden);

module.exports = router;