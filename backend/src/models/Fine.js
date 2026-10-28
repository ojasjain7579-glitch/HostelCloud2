const mongoose = require("mongoose");
const s = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    hostel: { type: mongoose.Schema.Types.ObjectId, ref: "Hostel", default: null, index: true },
    type: { type: String, enum: ["unauthorized_exit", "late_return", "other"], default: "other" },
    amount: { type: Number, required: true },
    reason: { type: String, default: "" },
    roomNumber: { type: String, default: "" },
    leave: { type: mongoose.Schema.Types.ObjectId, ref: "Leave", default: null },
    status: { type: String, enum: ["unpaid", "paid", "waived"], default: "unpaid", index: true },
    paidDate: { type: Date, default: null },
    transactionId: { type: String, default: null },
  },
  { timestamps: true }
);
s.index({ hostel: 1, status: 1, createdAt: -1 });
module.exports = mongoose.model("Fine", s);
