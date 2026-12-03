const mongoose = require("mongoose");

const noticeSchema = new mongoose.Schema(
  {
    hostel: { type: mongoose.Schema.Types.ObjectId, ref: "Hostel", default: null, index: true },
    posterName: { type: String, default: "" },
    audience: { type: [String], default: undefined },
    posterRole: { type: String },
    title: { type: String, required: true, trim: true },
    message: { type: String, required: true },
    postedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    priority: {
      type: String,
      enum: ["info", "important", "urgent"],
      default: "info",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Notice", noticeSchema);
