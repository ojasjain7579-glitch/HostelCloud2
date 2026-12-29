const mongoose = require("mongoose");

const special = new mongoose.Schema(
  {
    date: { type: Date, required: true },
    title: { type: String, default: "" },
    breakfast: { type: String, default: "" },
    lunch: { type: String, default: "" },
    snacks: { type: String, default: "" },
    dinner: { type: String, default: "" },
    note: { type: String, default: "" },
  },
  { _id: true }
);

// One document per hostel: the weekly menu, meal timings and dated special days
const s = new mongoose.Schema(
  {
    hostel: { type: mongoose.Schema.Types.ObjectId, ref: "Hostel", required: true, unique: true },
    weekly: { type: mongoose.Schema.Types.Mixed, default: {} },
    timings: { type: mongoose.Schema.Types.Mixed, default: {} },
    specials: { type: [special], default: [] },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true, minimize: false }
);

module.exports = mongoose.model("MessMenu", s);
