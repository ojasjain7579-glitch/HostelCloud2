require("dotenv").config();
const mongoose = require("mongoose");
const Hostel = require("../src/models/Hostel");
const User = require("../src/models/User");
const Room = require("../src/models/Room");
const RoomRequest = require("../src/models/RoomRequest");
const Payment = require("../src/models/Payment");
const Complaint = require("../src/models/Complaint");
const Visitor = require("../src/models/Visitor");

(async () => {
  await mongoose.connect(process.env.MONGO_URI);

  let hostel = await Hostel.findOne({ name: "Sunrise Student Hostel" });
  if (!hostel) {
    hostel = await Hostel.create({
      name: "Sunrise Student Hostel",
      type: "coed",
      city: "",
      address: "",
      description: "Our first hostel on HostelCloud.",
    });
    console.log("Created default hostel:", hostel.name);
  } else {
    console.log("Default hostel already exists:", hostel.name);
  }

  const none = { hostel: null };
  const r = {
    students_and_wardens: (await User.updateMany({ ...none, role: { $in: ["student", "warden"] } }, { hostel: hostel._id })).modifiedCount,
    rooms: (await Room.updateMany(none, { hostel: hostel._id })).modifiedCount,
    requests: (await RoomRequest.updateMany(none, { hostel: hostel._id })).modifiedCount,
    payments: (await Payment.updateMany(none, { hostel: hostel._id })).modifiedCount,
    complaints: (await Complaint.updateMany(none, { hostel: hostel._id })).modifiedCount,
    visitors: (await Visitor.updateMany(none, { hostel: hostel._id })).modifiedCount,
  };
  console.log("Moved into the default hostel:", r);

  // Old rule "roomNumber unique everywhere" is replaced by "unique inside a hostel"
  try { await Room.collection.dropIndex("roomNumber_1"); console.log("Dropped old roomNumber index"); }
  catch (e) { console.log("Old roomNumber index: nothing to drop"); }
  await Room.syncIndexes();
  console.log("Room indexes:", Object.keys(await Room.collection.indexInformation()));

  await mongoose.disconnect();
  console.log("Migration finished.");
})();
