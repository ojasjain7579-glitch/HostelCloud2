const express = require("express");
const { listHostels, getHostel, getMomentPhoto } = require("../controllers/hostelController");

const router = express.Router();

router.get("/", listHostels);
router.get("/:id/moments/:momentId/image/:index", getMomentPhoto);
router.get("/:id", getHostel);

module.exports = router;