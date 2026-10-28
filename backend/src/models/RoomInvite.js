const mongoose = require("mongoose");

const roomInviteSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    room: { type: mongoose.Schema.Types.ObjectId, ref: "Room", required: true },
    status: {
      type: String,
      enum: ["pending", "accepted", "declined"],
      default: "pending",
    },
    wardenNote: { type: String, default: "" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("RoomInvite", roomInviteSchema);
