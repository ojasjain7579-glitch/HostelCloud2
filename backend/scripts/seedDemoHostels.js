require("dotenv").config();
const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../src/models/User");
const Hostel = require("../src/models/Hostel");
const Room = require("../src/models/Room");
const Payment = require("../src/models/Payment");

const DOMAIN = "@hcdemo.example.com";
const STU_PW = "Student@123";
const CONFIRM = process.env.CONFIRM === "yes";
const REMOVE = process.env.ACTION === "remove";
const ALL_PAID = process.env.ALL_PAID === "yes";
const NOW = new Date();
const DAY = 86400000;
const oid = () => new mongoose.Types.ObjectId();
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const COURSES = ["B.Tech CSE", "B.Com", "BBA", "B.Sc", "BA", "MBA", "B.Tech ECE", "M.Tech"];
const CAP = { single: 1, double: 2, triple: 3, four: 4 };
const MUL = { single: 1.45, double: 1, triple: 0.8, four: 0.65 };
const PAT = ["double", "triple", "double", "single", "four", "double", "triple", "double"];
const FAC = [
  ["WiFi", "Study Table", "Study Chair", "Cupboard", "Ceiling Fan", "24x7 Water"],
  ["WiFi", "Study Table", "Cupboard", "Ceiling Fan", "Attached Bathroom", "Power Backup"],
  ["WiFi", "Study Table", "Study Chair", "Bed with Mattress", "LED Lights", "RO Drinking Water"],
];
const OFFS = [-6, -4, -3, -2, -1, 0, 1, -5, 2, -2, 0, 3];
const PREV = [5, 5, 5, 5, 5, 5, 4, 4, 3, 3, 2, 1];
const PAYM = ["UPI", "CARD", "NETBANKING"];

const H = [
  { key: "delhi", name: "Campus Nest Boys Hostel", slug: "demo-delhi-campus-nest", city: "Delhi", state: "Delhi", pincode: "110009", locality: "Mukherjee Nagar", address: "B-14, Near Batra Cinema, Mukherjee Nagar", type: "boys", tagline: "Study hard, stay close", base: 7500, dueDay: 5,
    admin: { name: "Rakesh Malhotra", user: "admin.delhi", pw: "HAdmin@Delhi26" }, warden: { name: "Sunil Verma", user: "warden.delhi", pw: "Warden@Delhi26" },
    colleges: ["Delhi University", "IP University", "DTU"],
    students: ["Aarav Sharma", "Vivaan Gupta", "Aditya Singh", "Arjun Mehta", "Rohan Yadav", "Kunal Chauhan", "Harsh Tiwari", "Nikhil Jain", "Shivam Mishra", "Karan Bansal", "Yash Kapoor", "Dev Saxena"] },
  { key: "bengaluru", name: "Silicon Stay Co-living", slug: "demo-bengaluru-silicon-stay", city: "Bengaluru", state: "Karnataka", pincode: "560034", locality: "Koramangala", address: "27, 5th Block, Koramangala", type: "coed", tagline: "Co-living for the city's learners", base: 9500, dueDay: 10,
    admin: { name: "Kiran Shetty", user: "admin.bengaluru", pw: "HAdmin@Blr26" }, warden: { name: "Meera Nambiar", user: "warden.bengaluru", pw: "Warden@Blr26" },
    colleges: ["Christ University", "RV College of Engineering", "PES University"],
    students: ["Ananya Iyer", "Rahul Menon", "Diya Nair", "Karthik Reddy", "Sneha Hegde", "Vignesh Pillai", "Ishita Rao", "Manoj Gowda", "Pooja Shetty", "Sandeep Naik", "Neha Bhat", "Abhishek Joshi"] },
  { key: "pune", name: "Deccan Girls Residency", slug: "demo-pune-deccan-girls", city: "Pune", state: "Maharashtra", pincode: "411038", locality: "Kothrud", address: "Plot 9, Paud Road, Kothrud", type: "girls", tagline: "A safe second home", base: 8000, dueDay: 7,
    admin: { name: "Prakash Deshpande", user: "admin.pune", pw: "HAdmin@Pune26" }, warden: { name: "Snehal Patwardhan", user: "warden.pune", pw: "Warden@Pune26" },
    colleges: ["Fergusson College", "SPPU", "MIT-WPU"],
    students: ["Aditi Kulkarni", "Riya Patil", "Sakshi Jadhav", "Pranjal Deshmukh", "Tanvi Joshi", "Mrunal Pawar", "Shreya Gokhale", "Kavya More", "Neha Shinde", "Isha Bhosale", "Pooja Salunkhe", "Rutuja Kale"] },
  { key: "jaipur", name: "Pink City Scholars Hostel", slug: "demo-jaipur-pink-city", city: "Jaipur", state: "Rajasthan", pincode: "302017", locality: "Malviya Nagar", address: "C-62, Sector 4, Malviya Nagar", type: "boys", tagline: "Where scholars settle in", base: 5500, dueDay: 3,
    admin: { name: "Vikram Singh Rathore", user: "admin.jaipur", pw: "HAdmin@Jaipur26" }, warden: { name: "Mahesh Chaturvedi", user: "warden.jaipur", pw: "Warden@Jaipur26" },
    colleges: ["MNIT Jaipur", "University of Rajasthan", "JECRC"],
    students: ["Devendra Rathore", "Mohit Agarwal", "Lokesh Meena", "Ritik Soni", "Ashish Khandelwal", "Pankaj Choudhary", "Vishal Gurjar", "Sumit Purohit", "Deepak Joshi", "Naveen Bishnoi", "Tarun Sharma", "Gaurav Shekhawat"] },
  { key: "hyderabad", name: "HiTech Co-Living Hostel", slug: "demo-hyderabad-hitech", city: "Hyderabad", state: "Telangana", pincode: "500081", locality: "Madhapur", address: "H.No 1-98, Ayyappa Society, Madhapur", type: "coed", tagline: "Live close to the HiTech buzz", base: 8500, dueDay: 15,
    admin: { name: "Srinivas Reddy", user: "admin.hyderabad", pw: "HAdmin@Hyd26" }, warden: { name: "Lakshmi Prasanna", user: "warden.hyderabad", pw: "Warden@Hyd26" },
    colleges: ["Osmania University", "IIIT Hyderabad", "JNTU"],
    students: ["Sai Teja", "Harika Reddy", "Venkat Rao", "Sravani Chowdary", "Pranav Varma", "Divya Sri", "Rakesh Goud", "Mounika Yadav", "Naresh Babu", "Lavanya Rao", "Charan Kumar", "Anusha Naidu"] },
];

const mail = (u) => u + DOMAIN;
const phone = (hi, n) => "7" + (hi + 1) + String(n).padStart(8, "0");
const pphone = (hi, n) => "9" + (hi + 1) + String(n).padStart(8, "0");
const hs = (a, b, c) => (((a + 3) * 7919 + (b + 5) * 104729 + (c + 7) * 1299709) >>> 0);
const lbl = (d, f) => (f === "iso" ? d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") : f === "short" ? MONTHS[d.getMonth()].slice(0, 3) + " " + d.getFullYear() : MONTHS[d.getMonth()] + " " + d.getFullYear());
const inr = (n) => "Rs " + Number(n).toLocaleString("en-IN");

async function removeDemo() {
  const users = await User.find({ email: { $regex: "@hcdemo\\.example\\.com$" } }).select("_id").lean();
  const hostels = await Hostel.find({ slug: { $regex: "^demo-" } }).select("_id").lean();
  const uids = users.map((u) => u._id), hids = hostels.map((h) => h._id);
  const pc = await Payment.countDocuments({ $or: [{ hostel: { $in: hids } }, { student: { $in: uids } }] });
  const rc = await Room.countDocuments({ hostel: { $in: hids } });
  console.log("Demo data found: " + hids.length + " hostels, " + rc + " rooms, " + uids.length + " users, " + pc + " payments");
  if (!CONFIRM) { console.log("Nothing deleted. To delete it: set CONFIRM=yes and run again."); return; }
  await Payment.deleteMany({ $or: [{ hostel: { $in: hids } }, { student: { $in: uids } }] });
  await Room.deleteMany({ hostel: { $in: hids } });
  await User.deleteMany({ _id: { $in: uids } });
  await Hostel.deleteMany({ _id: { $in: hids } });
  console.log("Demo data deleted.");
}

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  if (REMOVE) { await removeDemo(); await mongoose.disconnect(); return; }

  const sample = await Payment.findOne({ month: { $type: "string", $ne: "" } }).select("month").lean();
  const fmt = sample ? (/^\d{4}-\d{2}$/.test(sample.month) ? "iso" : /^[A-Za-z]{3} \d{4}$/.test(sample.month) ? "short" : "long") : "long";
  const sa = await User.findOne({ role: "admin" }).select("_id").lean();
  const stuHash = await bcrypt.hash(STU_PW, 10);

  const hostels = [], users = [], rooms = [], payments = [];
  for (let hi = 0; hi < H.length; hi++) {
    const h = H[hi];
    h.id = oid();
    const aHash = await bcrypt.hash(h.admin.pw, 10);
    const wHash = await bcrypt.hash(h.warden.pw, 10);
    const admin = { _id: oid(), name: h.admin.name, email: mail(h.admin.user), phone: phone(hi, 1), password: aHash, role: "hosteladmin", hostel: h.id, isVerified: true, createdAt: new Date(NOW.getTime() - 70 * DAY) };
    const warden = { _id: oid(), name: h.warden.name, email: mail(h.warden.user), phone: phone(hi, 2), password: wHash, role: "warden", hostel: h.id, isVerified: true, createdAt: new Date(NOW.getTime() - 65 * DAY) };
    h.adminDoc = admin; h.wardenDoc = warden;
    users.push(admin, warden);

    hostels.push({
      _id: h.id, name: h.name, slug: h.slug, owner: admin._id, locality: h.locality, city: h.city, state: h.state, pincode: h.pincode, address: h.address, type: h.type, tagline: h.tagline,
      description: h.name + " in " + h.locality + ", " + h.city + ". Clean rooms, a friendly warden and a study friendly atmosphere.",
      about: h.name + " is a verified student hostel in " + h.locality + ", " + h.city + ". Rooms are available as single, double, triple and four sharing.",
      features: ["WiFi", "Mess / Food", "Laundry", "CCTV", "Study Room", "Power Backup", "Hot Water", "RO Water"],
      rules: ["Gate closes at 10:30 PM", "Visitors only with warden approval", "Keep the common areas clean"],
      activities: ["Weekend movie night", "Festival celebrations", "Monthly hostel meet"],
      contactPhone: warden.phone, contactEmail: admin.email, mapLink: "https://maps.google.com/?q=" + encodeURIComponent(h.name + " " + h.city),
      verificationStatus: "approved", verifiedAt: new Date(NOW.getTime() - 20 * DAY), verifiedBy: sa ? sa._id : undefined, isActive: true, images: [],
      createdAt: new Date(NOW.getTime() - 75 * DAY),
    });

    const students = h.students.map((name, i) => {
      const prev = PREV[i % PREV.length];
      const joined = new Date(NOW.getFullYear(), NOW.getMonth() - prev, 1 + (i % 3), 11, 0, 0);
      return {
        _id: oid(), name, email: mail(name.toLowerCase().replace(/\s+/g, ".")), phone: phone(hi, 100 + i), password: stuHash, role: "student", hostel: h.id, isVerified: true,
        college: h.colleges[i % 3], course: COURSES[(i * 3 + hi) % COURSES.length], parentPhone: pphone(hi, 500 + i), roomNumber: "", createdAt: joined, allottedAt: new Date(joined.getTime() + DAY),
      };
    });

    // rooms: enough beds for about 60 percent filled
    const hrooms = []; let beds = 0, k = 0;
    const need = Math.ceil(students.length / 0.6);
    while (beds < need) {
      const type = PAT[k % PAT.length];
      const floor = 1 + Math.floor(k / 6);
      hrooms.push({ _id: oid(), hostel: h.id, roomNumber: String(floor * 100 + 1 + (k % 6)), floor, type, capacity: CAP[type], occupied: 0, rent: Math.round((h.base * MUL[type]) / 100) * 100, facilities: FAC[k % FAC.length], students: [], images: [], createdAt: new Date(NOW.getTime() - 70 * DAY) });
      beds += CAP[type]; k++;
    }
    let si = 0;
    hrooms.forEach((r, idx) => {
      const room = idx % 3 === 2 && r.capacity > 1 ? r.capacity - 1 : r.capacity;
      const take = Math.min(room, students.length - si);
      for (let t = 0; t < take; t++) { const s = students[si++]; s.roomNumber = r.roomNumber; s.rent = r.rent; r.students.push(s._id); }
      r.occupied = take;
    });
    for (const r of hrooms) { while (si < students.length && r.occupied < r.capacity) { const s = students[si++]; s.roomNumber = r.roomNumber; s.rent = r.rent; r.students.push(s._id); r.occupied++; } }
    rooms.push(...hrooms);

    // rent: every earlier month paid on different dates, current month paid on different dates, two bills left unpaid
    students.forEach((s, i) => {
      const pc = PREV[i % PREV.length];
      for (let m = pc; m >= 0; m--) {
        const due0 = new Date(NOW.getFullYear(), NOW.getMonth() - m, h.dueDay, 23, 59, 0);
        let due = due0, status = "paid", paid = null;
        if (m > 0) {
          const off = OFFS[hs(hi, i, m) % OFFS.length];
          paid = new Date(due0.getTime() + off * DAY);
          paid.setHours(9 + (hs(i, m, hi) % 11), hs(m, i, hi) % 60, 0, 0);
        } else if (!ALL_PAID && i === 4) { due = new Date(NOW.getTime() + (3 + hi) * DAY); status = "pending"; }
        else if (!ALL_PAID && i === 9) { due = new Date(NOW.getTime() - (4 + hi) * DAY); status = "overdue"; }
        else {
          const day = 1 + ((i * 5 + hi * 3) % Math.max(1, NOW.getDate()));
          paid = new Date(NOW.getFullYear(), NOW.getMonth(), day, 9 + ((i * 3) % 11), (i * 17) % 60, 0);
          if (paid > NOW) paid = new Date(NOW.getTime() - 60000);
        }
        let lateDays = 0;
        if (paid) lateDays = paid > due ? Math.ceil((paid - due) / DAY) : 0;
        else if (status === "overdue") lateDays = Math.floor((NOW - due) / DAY);
        const created = new Date(Math.min(due.getTime(), NOW.getTime()) - 8 * DAY);
        const id = oid();
        const p = {
          _id: id, hostel: h.id, student: s._id, month: lbl(due0, fmt), amount: s.rent, messFee: 0, messDays: 0, lateDays, lateFee: lateDays * 100, lateRate: 100,
          dueDate: due, status, roomNumber: s.roomNumber, hostelName: h.name,
          studentInfo: { name: s.name, email: s.email, phone: s.phone, roomNumber: s.roomNumber },
          hostelInfo: { name: h.name, address: h.address, city: h.city, contactPhone: warden.phone },
          createdAt: created, updatedAt: paid || created,
        };
        if (paid) {
          p.paidDate = paid;
          p.paymentMethod = PAYM[hs(hi, i, m + 1) % 3];
          p.transactionId = "TXN" + String(hs(hi, i, m + 9)).padStart(10, "0").slice(-10) + String(100 + i);
          p.receiptNo = "HC-" + String(id).slice(-8).toUpperCase();
        }
        payments.push(p);
      }
    });
    users.push(...students);
  }

  // 1. validate everything before touching the database
  const errs = new Set();
  const check = (Model, docs, label) => docs.forEach((d) => { const e = new Model(d).validateSync(); if (e) Object.keys(e.errors).forEach((k) => errs.add(label + "." + k + ": " + e.errors[k].message)); });
  check(Hostel, hostels, "Hostel"); check(User, users, "User"); check(Room, rooms, "Room"); check(Payment, payments, "Payment");

  // 2. duplicates
  const dupU = await User.find({ $or: [{ email: { $in: users.map((u) => u.email) } }, { phone: { $in: users.map((u) => u.phone) } }] }).select("email phone").lean();
  const dupH = await Hostel.find({ $or: [{ slug: { $in: hostels.map((x) => x.slug) } }, { name: { $in: hostels.map((x) => x.name) } }] }).select("name slug").lean();

  const st = { paid: 0, pending: 0, overdue: 0 };
  payments.forEach((p) => { st[p.status]++; });
  console.log("PLAN: " + hostels.length + " hostels, " + rooms.length + " rooms, " + users.length + " users (" + H.length + " hostel admins, " + H.length + " wardens, " + (users.length - 2 * H.length) + " students), " + payments.length + " payments");
  console.log("Payments: " + st.paid + " paid, " + st.pending + " pending, " + st.overdue + " overdue | month label style: " + fmt);

  if (errs.size) { console.log("\nVALIDATION PROBLEMS (nothing was written):"); Array.from(errs).slice(0, 12).forEach((x) => console.log("  " + x)); await mongoose.disconnect(); process.exitCode = 1; return; }
  if (dupU.length || dupH.length) {
    console.log("\nSome demo data already exists (" + dupU.length + " users, " + dupH.length + " hostels). Remove it first with: ACTION=remove and CONFIRM=yes");
    await mongoose.disconnect(); process.exitCode = 1; return;
  }
  console.log("Validation OK. No duplicates.");
  if (!CONFIRM) { console.log("\nDRY RUN ONLY, nothing was written. To write it: set CONFIRM=yes and run again."); await mongoose.disconnect(); return; }

  await Hostel.insertMany(hostels);
  await User.insertMany(users);
  await Room.insertMany(rooms);
  await Payment.insertMany(payments);

  const out = [];
  out.push("HOSTELCLOUD DEMO LOGINS", "Students all use the password: " + STU_PW, "");
  H.forEach((h) => {
    out.push(h.name + " | " + h.city, "  Hostel Admin : " + h.adminDoc.email + " / " + h.admin.pw, "  Warden       : " + h.wardenDoc.email + " / " + h.warden.pw);
    users.filter((u) => u.role === "student" && String(u.hostel) === String(h.id)).forEach((u) => out.push("  Student      : " + u.email + " (mobile " + u.phone + ") room " + u.roomNumber + " | " + u.name));
    out.push("");
  });
  const file = path.join(__dirname, "demo-logins.txt");
  fs.writeFileSync(file, out.join("\n"), "utf8");
  console.log("\nWRITTEN. Logins saved in: " + file);
  H.forEach((h) => console.log(h.city.padEnd(10) + " admin " + h.adminDoc.email + " / " + h.admin.pw + "   warden " + h.wardenDoc.email + " / " + h.warden.pw));
  console.log("Students: password " + STU_PW + ", emails are in the file above.");
  await mongoose.disconnect();
})().catch((e) => { console.log("Error: " + e.message); process.exit(1); });
