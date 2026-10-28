const mongoose = require("mongoose");

const momentSchema = new mongoose.Schema(
  {
    hostel: { type: mongoose.Schema.Types.ObjectId, ref: "Hostel", default: null, index: true },
    posterName: { type: String, default: "" },
    title: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ["festival", "trip", "party", "other"],
      default: "other",
    },
    images: { type: [String], default: [] },
    postedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Moment", momentSchema);
