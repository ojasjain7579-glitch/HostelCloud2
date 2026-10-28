const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema(
  {
    hostel: { type: mongoose.Schema.Types.ObjectId, ref: "Hostel", default: null, index: true },
    student: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    studentInfo: {
      name: { type: String, default: "" },
      email: { type: String, default: "" },
      phone: { type: String, default: "" },
      roomNumber: { type: String, default: "" },
    },
    month: { type: String, required: true }, // billing period label, e.g. "15 Oct 2026 - 14 Nov 2026"
    cycleNo: { type: Number, default: null },
    periodStart: { type: Date, default: null },
    periodEnd: { type: Date, default: null },
    amount: { type: Number, required: true },
    messFee: { type: Number, default: 0 },
    messDays: { type: Number, default: 0 },
    lateFee: { type: Number, default: 0 },
    lateDays: { type: Number, default: 0 },
    dueDate: { type: Date, required: true },
    status: { type: String, enum: ["pending", "paid", "overdue"], default: "pending" },
    paidDate: { type: Date, default: null },
    transactionId: { type: String, default: null },
    paymentMethod: { type: String, default: null },
    receiptNo: { type: String, default: null },
    lastReminderAt: { type: Date, default: null },
  },
  { timestamps: true }
);

// one bill per student per billing cycle (old manual bills have no cycleNo and are ignored)
paymentSchema.index(
  { student: 1, cycleNo: 1 },
  { unique: true, partialFilterExpression: { cycleNo: { $type: "number" } } }
);

module.exports = mongoose.model("Payment", paymentSchema);
