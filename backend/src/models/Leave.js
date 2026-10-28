const mongoose = require("mongoose");
const s = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    hostel: { type: mongoose.Schema.Types.ObjectId, ref: "Hostel", default: null, index: true },
    roomNumber: { type: String, default: "" },
    fromDate: { type: Date, required: true },
    toDate: { type: Date, required: true },
    reason: { type: String, required: true, trim: true },
    destination: { type: String, default: "", trim: true },
    contactPhone: { type: String, default: "", trim: true },
    status: { type: String, enum: ["pending", "approved", "rejected", "cancelled", "out", "completed"], default: "pending", index: true },
    wardenNote: { type: String, default: "" },
    passCode: { type: String, index: { unique: true, sparse: true } },
    approvedAt: { type: Date, default: null },
    exitAt: { type: Date, default: null },
    returnAt: { type: Date, default: null },
    lateDays: { type: Number, default: 0 },
  },
  { timestamps: true }
);
s.index({ hostel: 1, status: 1, createdAt: -1 });
module.exports = mongoose.model("Leave", s);
