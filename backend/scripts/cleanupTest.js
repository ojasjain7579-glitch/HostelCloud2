require("dotenv").config();
const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
const Hostel = require("../src/models/Hostel");
const User = require("../src/models/User");
const Room = require("../src/models/Room");
const HostelRequest = require("../src/models/HostelRequest");
const { KYC_HOSTEL_DIR } = require("../src/middleware/uploadHostelKyc");

const EMAIL = "zz.test.owner@example.com";
const NAME = "ZZ Test Hostel";

(async () => {
  const go = process.env.CONFIRM === "yes";
  await mongoose.connect(process.env.MONGO_URI);

  const hostel = await Hostel.findOne({ name: NAME });
  const owner = await User.findOne({ email: EMAIL, role: "hosteladmin" });
  const reqs = await HostelRequest.find({ ownerEmail: EMAIL });

  if (hostel) {
    const rooms = await Room.countDocuments({ hostel: hostel._id });
    const others = await User.countDocuments({ hostel: hostel._id, _id: { $ne: owner ? owner._id : null } });
    if (rooms > 0 || others > 0) {
      console.log("STOP: test hostel has " + rooms + " rooms and " + others + " other users. Not deleting.");
      await mongoose.disconnect();
      process.exit(1);
    }
  }

  console.log(go ? "DELETING:" : "DRY RUN (nothing deleted). Would delete:");
  console.log("  hostel  :", hostel ? hostel.name : "none");
  console.log("  owner   :", owner ? owner.email : "none");
  console.log("  requests:", reqs.length);
  const files = [];
  reqs.forEach((r) => [r.idImage, r.proofImage].forEach((f) => { if (f) files.push(path.join(KYC_HOSTEL_DIR, path.basename(f))); }));
  console.log("  files   :", files.length);

  if (go) {
    if (owner) await User.deleteOne({ _id: owner._id });
    if (hostel) await Hostel.deleteOne({ _id: hostel._id });
    await HostelRequest.deleteMany({ ownerEmail: EMAIL });
    files.forEach((f) => fs.unlink(f, () => {}));
    console.log("Done.");
  } else {
    console.log("To really delete, run again with CONFIRM=yes");
  }
  await mongoose.disconnect();
})().catch((e) => { console.log("Error: " + e.message); process.exit(1); });
