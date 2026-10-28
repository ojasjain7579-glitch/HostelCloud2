const mongoose = require("mongoose");

const visitorSchema = new mongoose.Schema(
  {
    hostel: { type: mongoose.Schema.Types.ObjectId, ref: "Hostel", default: null, index: true },
    student: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    visitorName: { type: String, required: true },
    visitorPhone: { type: String, default: "" },
    relation: {
      type: String,
      enum: ["Parent", "Sibling", "Relative", "Friend", "Guardian", "Other"],
      default: "Other",
    },
    visitDate: { type: Date, required: true },
    visitTime: { type: String, default: "" },
    purpose: { type: String, default: "" },
    roomNumber: { type: String, required: true },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    wardenNote: { type: String, default: "" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Visitor", visitorSchema);

