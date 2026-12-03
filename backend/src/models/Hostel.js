const mongoose = require("mongoose");

const hostelSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    type: { type: String, enum: ["boys", "girls", "coed"], default: "coed" },
    city: { type: String, default: "", trim: true },
    address: { type: String, default: "", trim: true },
    description: { type: String, default: "", trim: true },
    contactPhone: { type: String, default: "", trim: true },
    isActive: { type: Boolean, default: true },
    images: { type: [String], default: [] },
    mapLink: { type: String, default: "", trim: true },
    mess: { type: mongoose.Schema.Types.Mixed, default: {} },
    leaveRules: { type: mongoose.Schema.Types.Mixed, default: {} },
    tagline: { type: String, default: "", trim: true },
    about: { type: String, default: "", trim: true },
    contactEmail: { type: String, default: "", trim: true },
    features: { type: [String], default: [] },
    rules: { type: [String], default: [] },
    activities: { type: [String], default: [] },

    // ---- V2 additions (all optional, old hostels keep working) ----
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    slug: { type: String, trim: true, lowercase: true },
    locality: { type: String, default: "", trim: true },
    state: { type: String, default: "", trim: true },
    pincode: { type: String, default: "", trim: true },
    // Old hostels stay visible: default is "approved". New owner applications will set "pending" explicitly.
    verificationStatus: {
      type: String,
      enum: ["draft", "pending", "approved", "rejected", "suspended"],
      default: "approved",
    },
    verificationNote: { type: String, default: "", trim: true },
    verifiedAt: { type: Date, default: null },
    verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true }
);

hostelSchema.index({ slug: 1 }, { unique: true, sparse: true });
hostelSchema.index({ owner: 1 });
hostelSchema.index({ city: 1, locality: 1, verificationStatus: 1, isActive: 1 });

module.exports = mongoose.model("Hostel", hostelSchema);
