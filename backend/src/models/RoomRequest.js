const mongoose = require("mongoose");

const roomRequestSchema = new mongoose.Schema(
  {
    hostel: { type: mongoose.Schema.Types.ObjectId, ref: "Hostel", default: null, index: true },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    room: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Room",
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    message: {
      type: String,
      default: "",
    },
    reason: {
      type: String,
      default: "",
      trim: true,
    },
    aadharNumber: {
      type: String,
      default: "",
      trim: true,
    },
    parentPhone: { type: String, default: "", trim: true },
    college: { type: String, default: "", trim: true },
    course: { type: String, default: "", trim: true },
    // Only the saved filename is stored (inside uploads/kyc), never a public URL
    aadharImage: {
      type: String,
      default: "",
    },
    wardenNote: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("RoomRequest", roomRequestSchema);

