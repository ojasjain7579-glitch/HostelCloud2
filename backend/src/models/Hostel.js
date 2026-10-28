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
  },
  { timestamps: true }
);

module.exports = mongoose.model("Hostel", hostelSchema);
