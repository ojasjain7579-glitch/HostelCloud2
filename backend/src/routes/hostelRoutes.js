const express = require("express");
const { listHostels, getHostel, getMomentPhoto, discoverHostels, getLocations } = require("../controllers/hostelController");

const router = express.Router();

router.get("/", listHostels);
router.get("/discover", discoverHostels);
router.get("/locations", getLocations);
router.get("/:id/moments/:momentId/image/:index", getMomentPhoto);
router.get("/:id", getHostel);

module.exports = router;
