const path = require("path");
const fs = require("fs");
const mongoose = require("mongoose");
const HostelRequest = require("../models/HostelRequest");
const { signRequest } = require("../services/certSign");
const Hostel = require("../models/Hostel");
const User = require("../models/User");
const { dropKycFiles, KYC_HOSTEL_DIR } = require("../middleware/uploadHostelKyc");
const { createNotification } = require("./notificationController");
const notify = async (userId, title, message, link) => { try { await createNotification({ userId, title, message, type: "notice", link }); } catch (e) {} };
const maskTail = (v) => (v ? "XXXX" + String(v).slice(-4) : "");

const TYPES = ["boys", "girls", "coed"];
const ID_TYPES = ["aadhar", "pan", "voter", "driving"];
const validId = (id) => mongoose.Types.ObjectId.isValid(id);
const clean = (v) => String(v == null ? "" : v).trim();
const digits = (v) => clean(v).replace(/\D/g, "");
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const nameRegex = (name) => new RegExp("^" + escapeRegex(name) + "$", "i");
const slugify = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "hostel";
const toInt = (v) => Math.max(0, parseInt(v, 10) || 0);

const uniqueSlug = async (base) => {
  let slug = base;
  let n = 2;
  while (await Hostel.exists({ slug })) slug = base + "-" + n++;
  return slug;
};

const idNumberError = (type, num) => {
  if (type === "aadhar" && !/^\d{12}$/.test(num)) return "Aadhar number must be exactly 12 digits";
  if (type === "pan" && !/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(num)) return "PAN must look like ABCDE1234F";
  if ((type === "voter" || type === "driving") && !/^[A-Z0-9]{6,20}$/.test(num)) return "ID number must be 6 to 20 letters or digits";
  return "";
};

const parseFacilities = (v) =>
  clean(v).split(",").map((s) => s.trim().slice(0, 40)).filter(Boolean).slice(0, 30);

const isHttpUrl = (v) => {
  try { const u = new URL(v); return u.protocol === "http:" || u.protocol === "https:"; } catch (e) { return false; }
};

// PUBLIC: an owner applies to list a hostel
const apply = async (req, res) => {
  const files = req.files || {};
  const fail = (code, message) => { dropKycFiles(files); return res.status(code).json({ message }); };
  try {
    const b = req.body || {};
    const ownerName = clean(b.ownerName);
    const ownerEmail = clean(b.ownerEmail).toLowerCase();
    const ownerPhone = digits(b.ownerPhone);
    const ownerAltPhone = digits(b.ownerAltPhone);
    const password = String(b.password || "");
    const hostelName = clean(b.hostelName);
    const type = clean(b.type) || "coed";
    const city = clean(b.city);
    const address = clean(b.address);
    const idType = clean(b.idType) || "aadhar";
    const idNumber = clean(b.idNumber).replace(/\s+/g, "").toUpperCase();
    const panNumber = clean(b.panNumber).replace(/\s+/g, "").toUpperCase();
    const gstNumber = clean(b.gstNumber).replace(/\s+/g, "").toUpperCase();
    const pincode = digits(b.pincode);
    const contactPhone = digits(b.contactPhone);
    const contactEmail = clean(b.contactEmail).toLowerCase();
    const mapLink = clean(b.mapLink);
    const rentMin = toInt(b.rentMin);
    const rentMax = toInt(b.rentMax);
    const foundedYear = toInt(b.foundedYear);

    if (!ownerName || !ownerEmail || !hostelName || !city || !clean(b.state) || !address || !idNumber) return fail(400, "Please fill all required fields");
    if (!/^\S+@\S+\.\S+$/.test(ownerEmail)) return fail(400, "Please enter a valid email address");
    if (!/^\d{10}$/.test(ownerPhone)) return fail(400, "Mobile number must be exactly 10 digits");
    if (ownerAltPhone && !/^\d{10}$/.test(ownerAltPhone)) return fail(400, "Alternate mobile number must be exactly 10 digits");
    if (password.length < 8) return fail(400, "Password must be at least 8 characters");
    if (!TYPES.includes(type)) return fail(400, "Type must be boys, girls or coed");
    if (!ID_TYPES.includes(idType)) return fail(400, "Invalid ID type");
    const idErr = idNumberError(idType, idNumber);
    if (idErr) return fail(400, idErr);
    if (panNumber && !/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(panNumber)) return fail(400, "PAN must look like ABCDE1234F");
    if (gstNumber && !/^\d{2}[A-Z]{5}\d{4}[A-Z][A-Z\d]Z[A-Z\d]$/.test(gstNumber)) return fail(400, "GST number must be 15 characters, like 22ABCDE1234F1Z5");
    if (pincode && !/^\d{6}$/.test(pincode)) return fail(400, "Pincode must be exactly 6 digits");
    if (contactPhone && !/^\d{10}$/.test(contactPhone)) return fail(400, "Hostel contact number must be exactly 10 digits");
    if (contactEmail && !/^\S+@\S+\.\S+$/.test(contactEmail)) return fail(400, "Please enter a valid hostel contact email");
    if (mapLink && !isHttpUrl(mapLink)) return fail(400, "Map link must start with http:// or https://");
    if (rentMin && rentMax && rentMin > rentMax) return fail(400, "Minimum rent cannot be more than maximum rent");
    if (foundedYear && (foundedYear < 1900 || foundedYear > new Date().getFullYear())) return fail(400, "Please enter a valid year the hostel started");
    if (String(b.agreedToTerms) !== "true") return fail(400, "Please confirm that the details are correct and accept the terms");
    let tokenOk = false;
    try { const t = require("jsonwebtoken").verify(String(b.emailToken || ""), process.env.JWT_SECRET); tokenOk = !!t && t.purpose === "apply-email" && t.email === ownerEmail; } catch (e) {}
    if (!tokenOk) return fail(400, "Please verify your email with the code we send you");

    const idFile = files.idImage && files.idImage[0];
    const proofFile = files.proofImage && files.proofImage[0];
    const photoFile = files.ownerPhoto && files.ownerPhoto[0];
    if (!idFile) return fail(400, "Please upload a photo of your ID proof");

    if (await User.findOne({ email: ownerEmail })) return fail(400, "An account with this email already exists");
    if (await User.findOne({ phone: ownerPhone })) return fail(400, "An account with this mobile number already exists");
    if (await Hostel.findOne({ name: nameRegex(hostelName) })) return fail(400, "A hostel with this name already exists");
    if (await HostelRequest.findOne({ ownerEmail, status: "pending" })) return fail(400, "You already have an application under review");

    const bcrypt = require("bcryptjs");
    try {
      await HostelRequest.create({
        ownerName, ownerEmail, ownerPhone, ownerAltPhone,
        ownerAddress: clean(b.ownerAddress),
        ownerPhoto: photoFile ? photoFile.filename : "",
        passwordHash: await bcrypt.hash(password, 10),
        hostelName, type, city,
        locality: clean(b.locality), state: clean(b.state), pincode,
        address, mapLink, description: clean(b.description),
        contactPhone, contactEmail,
        facilities: parseFacilities(b.facilities),
        rentMin, rentMax, foundedYear,
        totalFloors: toInt(b.totalFloors),
        estimatedRooms: toInt(b.estimatedRooms),
        estimatedBeds: toInt(b.estimatedBeds),
        idType, idNumber, idImage: idFile.filename,
        panNumber, gstNumber, registrationNumber: clean(b.registrationNumber),
        proofType: clean(b.proofType), proofImage: proofFile ? proofFile.filename : "",
        agreedToTerms: true, agreedAt: new Date(),
      });
    } catch (e) {
      if (e && e.code === 11000) return fail(400, "You already have an application under review");
      throw e;
    }
    try {
      const admins = await User.find({ role: "admin" }).select("_id");
      await Promise.all(admins.map((a) => notify(a._id, "New hostel application", hostelName + " (" + city + ") is waiting for your review", "/admin/hostel-requests")));
    } catch (e) {}
    res.status(201).json({ message: "Application submitted. Track the decision any time with your email and password." });
  } catch (e) {
    dropKycFiles(files);
    console.error("hostel request apply failed:", e.message);
    res.status(500).json({ message: "Could not submit your application. Please try again." });
  }
};

// SUPER ADMIN: review queue (paginated). Sensitive numbers are only shown in the detail view.
const list = async (req, res) => {
  try {
    const status = ["pending", "approved", "rejected"].includes(req.query.status) ? req.query.status : "pending";
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const [items, total, grouped] = await Promise.all([
      HostelRequest.find({ status }).select("-passwordHash -idNumber -panNumber -gstNumber").sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      HostelRequest.countDocuments({ status }),
      HostelRequest.aggregate([{ $group: { _id: "$status", n: { $sum: 1 } } }]),
    ]);
    const counts = { pending: 0, approved: 0, rejected: 0 };
    grouped.forEach((g) => { counts[g._id] = g.n; });
    res.json({ items, total, page, limit, counts });
  } catch (e) {
    res.status(500).json({ message: "Could not load applications" });
  }
};

const getOne = async (req, res) => {
  try {
    if (!validId(req.params.id)) return res.status(404).json({ message: "Application not found" });
    const rq = await HostelRequest.findById(req.params.id).select("-passwordHash").populate("reviewedBy", "name").lean();
    if (!rq) return res.status(404).json({ message: "Application not found" });
    rq.verifyCode = signRequest(rq);
    res.json(rq);
  } catch (e) {
    res.status(500).json({ message: "Could not load application" });
  }
};

// SUPER ADMIN: KYC image (never served publicly)
const FILE_KINDS = { id: "idImage", proof: "proofImage", owner: "ownerPhoto" };
const getFile = async (req, res) => {
  try {
    if (!validId(req.params.id)) return res.status(404).json({ message: "Not found" });
    const kind = FILE_KINDS[req.params.kind];
    if (!kind) return res.status(404).json({ message: "Not found" });
    const rq = await HostelRequest.findById(req.params.id).select("idImage proofImage ownerPhoto").lean();
    if (!rq || !rq[kind]) return res.status(404).json({ message: "File not found" });
    const p = path.join(KYC_HOSTEL_DIR, path.basename(rq[kind]));
    if (!fs.existsSync(p)) return res.status(404).json({ message: "File is missing on the server" });
    res.sendFile(p);
  } catch (e) {
    res.status(500).json({ message: "Could not load file" });
  }
};

// SUPER ADMIN: approve -> creates Hostel + hosteladmin account
const approve = async (req, res) => {
  let hostel = null;
  let user = null;
  let claimed = false;
  let madeUser = false;
  try {
    if (!validId(req.params.id)) return res.status(404).json({ message: "Application not found" });
    const rq = await HostelRequest.findById(req.params.id);
    if (!rq) return res.status(404).json({ message: "Application not found" });
    if (rq.status !== "pending") return res.status(400).json({ message: "This application was already processed" });

    if (!rq.additional && (await User.findOne({ email: rq.ownerEmail }))) return res.status(400).json({ message: "An account with this email already exists now" });
    if (!rq.additional && (await User.findOne({ phone: rq.ownerPhone }))) return res.status(400).json({ message: "An account with this mobile number already exists now" });
    if (await Hostel.findOne({ name: nameRegex(rq.hostelName) })) return res.status(400).json({ message: "A hostel with this name already exists now" });

    // Claim first, so two admins cannot approve the same application twice
    const claim = await HostelRequest.findOneAndUpdate(
      { _id: rq._id, status: "pending" },
      { $set: { status: "approved", reviewedBy: req.user._id, reviewedAt: new Date(), reviewNote: clean(req.body && req.body.note) } },
      { new: true }
    );
    if (!claim) return res.status(400).json({ message: "This application was already processed" });
    claimed = true;

    hostel = await Hostel.create({
      name: rq.hostelName, type: rq.type, city: rq.city, locality: rq.locality, state: rq.state, pincode: rq.pincode,
      address: rq.address, description: rq.description, contactPhone: rq.contactPhone, contactEmail: rq.contactEmail,
      mapLink: rq.mapLink || "", features: rq.facilities || [],
      slug: await uniqueSlug(slugify(rq.hostelName + " " + rq.city)),
      verificationStatus: "approved", verifiedAt: new Date(), verifiedBy: req.user._id, isActive: true,
    });
    user = rq.additional ? await User.findOne({ email: rq.ownerEmail, role: "hosteladmin" }) : await User.create({
      name: rq.ownerName, email: rq.ownerEmail, phone: rq.ownerPhone, password: rq.passwordHash,
      role: "hosteladmin", isVerified: true, hostel: hostel._id,
    });
    madeUser = !rq.additional;
    hostel.owner = user._id;
    await hostel.save();
    claim.hostel = hostel._id;
    claim.user = user._id;
    await claim.save();

    await notify(user._id, "Your hostel is approved", hostel.name + " is now live on HostelCloud. Open My Applications to see your approval letter.", "/hosteladmin/applications");
    res.json({ message: "Approved. Hostel created and the owner can now log in.", hostelId: hostel._id, ownerEmail: user.email });
  } catch (e) {
    // Undo anything half-done so the application can be approved again
    if (user && madeUser) await User.deleteOne({ _id: user._id }).catch(() => {});
    if (hostel) await Hostel.deleteOne({ _id: hostel._id }).catch(() => {});
    if (claimed) await HostelRequest.updateOne({ _id: req.params.id }, { $set: { status: "pending", reviewedBy: null, reviewedAt: null, hostel: null, user: null } }).catch(() => {});
    console.error("hostel request approve failed:", e.message);
    res.status(500).json({ message: "Could not approve. Nothing was changed, please try again." });
  }
};

// SUPER ADMIN: reject (a reason is required)
const reject = async (req, res) => {
  try {
    if (!validId(req.params.id)) return res.status(404).json({ message: "Application not found" });
    const note = clean(req.body && req.body.note);
    if (!note) return res.status(400).json({ message: "Please write a reason for rejecting" });
    const rq = await HostelRequest.findOneAndUpdate(
      { _id: req.params.id, status: "pending" },
      { $set: { status: "rejected", reviewNote: note, reviewedBy: req.user._id, reviewedAt: new Date() } },
      { new: true }
    );
    if (!rq) return res.status(400).json({ message: "This application was already processed or does not exist" });
    try {
      const ow = await User.findOne({ email: rq.ownerEmail, role: "hosteladmin" }).select("_id");
      if (ow) await notify(ow._id, "Hostel application rejected", rq.hostelName + ": " + rq.reviewNote, "/hosteladmin/applications");
    } catch (e) {}
    res.json({ message: "Application rejected" });
  } catch (e) {
    res.status(500).json({ message: "Could not reject the application" });
  }
};

// PUBLIC: an applicant checks the decision with the email and password used on the form
const status = async (req, res) => {
  try {
    const email = clean(req.body && req.body.email).toLowerCase();
    const password = String((req.body && req.body.password) || "");
    const items = email && password ? await HostelRequest.find({ ownerEmail: email }).populate("reviewedBy", "name").sort({ createdAt: -1 }).lean() : [];
    const bcrypt = require("bcryptjs");
    if (!items.length || !(await bcrypt.compare(password, items[0].passwordHash))) {
      return res.status(401).json({ message: "No application found for this email and password" });
    }
    items.forEach((i) => { delete i.passwordHash; i.idNumber = maskTail(i.idNumber); i.panNumber = maskTail(i.panNumber); i.gstNumber = maskTail(i.gstNumber); });
    items.forEach((i) => { i.verifyCode = signRequest(i); });
    res.json(items);
  } catch (e) {
    res.status(500).json({ message: "Could not check your application" });
  }
};

module.exports = { apply, list, getOne, getFile, approve, reject, status };

