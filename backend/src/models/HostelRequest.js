const mongoose = require("mongoose");

const hostelRequestSchema = new mongoose.Schema(
  {
    // Applicant (becomes the hosteladmin account on approval)
    ownerName: { type: String, required: true, trim: true },
    ownerEmail: { type: String, required: true, lowercase: true, trim: true },
    ownerPhone: { type: String, required: true, trim: true },
    ownerAltPhone: { type: String, default: "", trim: true },
    ownerAddress: { type: String, default: "", trim: true },
    ownerPhoto: { type: String, default: "" },
    passwordHash: { type: String, required: true },

    // Hostel details
    hostelName: { type: String, required: true, trim: true },
    type: { type: String, enum: ["boys", "girls", "coed"], default: "coed" },
    city: { type: String, required: true, trim: true },
    locality: { type: String, default: "", trim: true },
    state: { type: String, default: "", trim: true },
    pincode: { type: String, default: "", trim: true },
    address: { type: String, required: true, trim: true },
    mapLink: { type: String, default: "", trim: true },
    description: { type: String, default: "", trim: true },
    contactPhone: { type: String, default: "", trim: true },
    contactEmail: { type: String, default: "", trim: true },
    facilities: { type: [String], default: [] },
    rentMin: { type: Number, default: 0 },
    rentMax: { type: Number, default: 0 },
    foundedYear: { type: Number, default: 0 },
    totalFloors: { type: Number, default: 0 },
    estimatedRooms: { type: Number, default: 0 },
    estimatedBeds: { type: Number, default: 0 },

    // KYC (files are stored privately, served only to the Super Admin)
    idType: { type: String, enum: ["aadhar", "pan", "voter", "driving"], default: "aadhar" },
    idNumber: { type: String, required: true, trim: true },
    idImage: { type: String, required: true },
    panNumber: { type: String, default: "", trim: true },
    gstNumber: { type: String, default: "", trim: true },
    registrationNumber: { type: String, default: "", trim: true },
    proofType: { type: String, default: "", trim: true },
    proofImage: { type: String, default: "" },

    // Consent
    agreedToTerms: { type: Boolean, default: false },
    additional: { type: Boolean, default: false },
    agreedAt: { type: Date, default: null },

    // Review
    status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
    reviewNote: { type: String, default: "", trim: true },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    reviewedAt: { type: Date, default: null },

    // Filled in on approval
    hostel: { type: mongoose.Schema.Types.ObjectId, ref: "Hostel", default: null },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true }
);

hostelRequestSchema.index({ status: 1, createdAt: -1 });
hostelRequestSchema.index({ ownerEmail: 1 });
// One open (pending) application per email
hostelRequestSchema.index(
  { ownerEmail: 1 },
  { unique: true, partialFilterExpression: { status: "pending" }, name: "one_pending_per_email" }
);

module.exports = mongoose.model("HostelRequest", hostelRequestSchema);
