require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const readline = require("readline");
const User = require("../src/models/User");

const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
let muted = false;
rl._writeToOutput = function (s) {
  if (!muted) rl.output.write(s);
  else if (s.includes("\n") || s.includes("\r")) rl.output.write("\n");
};
const ask = (q, mute) =>
  new Promise((resolve) => {
    rl.output.write(q);
    muted = !!mute;
    rl.question("", (a) => { muted = false; resolve(a.trim()); });
  });

(async () => {
  const name = await ask("Admin name: ");
  const email = (await ask("Admin email: ")).toLowerCase();
  const pw = await ask("Password (min 8 chars, typing hidden): ", true);
  const pw2 = await ask("Password again: ", true);
  rl.close();

  if (!name || !/^\S+@\S+\.\S+$/.test(email)) { console.log("Invalid name or email. Nothing created."); process.exit(1); }
  if (pw.length < 8 || pw !== pw2) { console.log("Passwords must match and be at least 8 characters. Nothing created."); process.exit(1); }

  await mongoose.connect(process.env.MONGO_URI);
  if (await User.findOne({ email })) {
    console.log("A user with this email already exists. Nothing created.");
    await mongoose.disconnect();
    process.exit(1);
  }
  await User.create({
    name, email,
    password: await bcrypt.hash(pw, 10),
    role: "admin",
    isVerified: true,
    phone: "",
    hostel: null,
  });
  console.log(`Admin created: ${email}`);
  await mongoose.disconnect();
})();