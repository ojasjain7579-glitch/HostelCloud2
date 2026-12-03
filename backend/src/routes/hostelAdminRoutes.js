const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/authMiddleware");
const { uploadHostelImages } = require("../middleware/uploadHostel");
const { uploadHostelKyc } = require("../middleware/uploadHostelKyc");
const h = require("../controllers/hostelAdminController");
const add = require("../controllers/additionalHostelController");

// Hostel Admin only (the Super Admin role is not allowed here)
router.use(protect, authorize("hosteladmin"));

router.get("/hostels", h.myHostels);
router.post("/switch", h.switchHostel);
router.get("/hostel", h.getHostel);
router.put("/hostel", uploadHostelImages, h.updateHostel);
router.delete("/hostel/images/:filename", h.removeImage);

router.get("/wardens", h.listWardens);
router.post("/wardens", h.createWarden);
router.delete("/wardens/:id", h.removeWarden);

router.post("/apply-additional", uploadHostelKyc, add.applyAdditional);

// My applications (with the decision letter data)
router.get("/applications", async (req, res) => {
  try {
    const HostelRequest = require("../models/HostelRequest");
    const items = await HostelRequest.find({ ownerEmail: req.user.email }).select("-passwordHash").populate("reviewedBy", "name").sort({ createdAt: -1 }).lean();
    const mask = (v) => (v ? "XXXX" + String(v).slice(-4) : "");
    items.forEach((i) => { i.idNumber = mask(i.idNumber); i.panNumber = mask(i.panNumber); i.gstNumber = mask(i.gstNumber); });
    items.forEach((i) => { i.verifyCode = require("../services/certSign").signRequest(i); });
    res.json(items);
  } catch (e) {
    res.status(500).json({ message: "Could not load your applications" });
  }
});

module.exports = router;
