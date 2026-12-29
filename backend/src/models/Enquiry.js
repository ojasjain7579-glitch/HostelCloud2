const mongoose = require("mongoose");

const enquirySchema = new mongoose.Schema(
  {
    hostel: { type: mongoose.Schema.Types.ObjectId, ref: "Hostel", required: true },
    kind: { type: String, enum: ["enquiry", "visit"], default: "enquiry" },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    phone: { type: String, required: true, trim: true },
    email: { type: String, default: "", trim: true, lowercase: true, maxlength: 120 },
    message: { type: String, default: "", trim: true, maxlength: 500 },
    visitDate: { type: Date, default: null },
    status: { type: String, enum: ["new", "contacted", "closed"], default: "new" },
  },
  { timestamps: true }
);

enquirySchema.index({ hostel: 1, createdAt: -1 });

module.exports = mongoose.model("Enquiry", enquirySchema);
