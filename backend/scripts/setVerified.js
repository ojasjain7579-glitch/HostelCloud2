require("dotenv").config();
const mongoose = require("mongoose");
const User = require("../src/models/User");

const email = (process.argv[2] || "").toLowerCase();
const value = process.argv[3] !== "false";

(async () => {
  if (!email) {
    console.log("Usage: node scripts\\setVerified.js email@example.com [true|false]");
    process.exit(1);
  }
  await mongoose.connect(process.env.MONGO_URI);
  const r = await User.updateOne({ email }, { isVerified: value, emailVerified: value });
  console.log(r.matchedCount ? `${email} -> verified = ${value}` : `No user found with email ${email}`);
  await mongoose.disconnect();
})();
