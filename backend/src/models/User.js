const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    hostel: { type: mongoose.Schema.Types.ObjectId, ref: "Hostel", default: null, index: true },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: ["student", "warden", "hosteladmin", "admin"],
      default: "student",
    },
    phone: {
      type: String,
      default: "",
    },
    parentPhone: { type: String, default: "", trim: true },
    college: { type: String, default: "", trim: true },
    course: { type: String, default: "", trim: true },
    // Saved filename inside uploads/profiles
    photo: { type: String, default: "" },
    roomNumber: {
      type: String,
      default: null,
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);


