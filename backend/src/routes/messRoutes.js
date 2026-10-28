const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/authMiddleware");
const c = require("../controllers/messController");

router.get("/settings", protect, c.getSettings);
router.put("/settings", protect, authorize("warden", "admin"), c.putSettings);
router.get("/my", protect, authorize("student"), c.getMy);
router.post("/join", protect, authorize("student"), c.join);
router.post("/cancel-join", protect, authorize("student"), c.cancelJoin);
router.post("/leave", protect, authorize("student"), c.leaveMess);
router.get("/requests", protect, authorize("warden", "admin"), c.listRequests);
router.put("/requests/:id", protect, authorize("warden", "admin"), c.decide);
router.get("/report", protect, authorize("warden", "admin"), c.report);

module.exports = router;
