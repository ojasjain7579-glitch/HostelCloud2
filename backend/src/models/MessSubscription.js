const mongoose = require("mongoose");
const s = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    hostel: { type: mongoose.Schema.Types.ObjectId, ref: "Hostel", default: null, index: true },
    status: { type: String, enum: ["pending", "active", "leave_pending", "left", "rejected"], default: "pending", index: true },
    fee: { type: Number, default: 0 },
    meals: { type: [String], default: [] },
    startDate: { type: Date, default: null },
    endDate: { type: Date, default: null },
    note: { type: String, default: "" },
    wardenNote: { type: String, default: "" },
  },
  { timestamps: true }
);
s.index({ hostel: 1, status: 1 });
module.exports = mongoose.model("MessSubscription", s);
