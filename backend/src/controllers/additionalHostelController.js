const HostelRequest = require("../models/HostelRequest");
const Hostel = require("../models/Hostel");
const User = require("../models/User");
const { dropKycFiles } = require("../middleware/uploadHostelKyc");

const TYPES = ["boys", "girls", "coed"];
const clean = (v) => String(v == null ? "" : v).trim();
const digits = (v) => clean(v).replace(/\D/g, "");
const toInt = (v) => Math.max(0, parseInt(v, 10) || 0);
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const nameRegex = (n) => new RegExp("^" + escapeRegex(n) + "$", "i");
const emailOk = (v) => /^\S+@\S+\.\S+$/.test(v);

// A logged-in Hostel Admin applies for one more hostel. Owner + KYC details are reused from the first approved application.
const applyAdditional = async (req, res) => {
  const files = req.files || {};
  const fail = (code, message) => { dropKycFiles(files); return res.status(code).json({ message }); };
  try {
    const b = req.body || {};
    const me = await User.findById(req.user._id);
    const base = await HostelRequest.findOne({ ownerEmail: me.email, status: "approved" }).sort({ createdAt: 1 }).lean();
    if (!base) return fail(400, "We could not find your earlier verified application. Please contact support.");

    const hostelName = clean(b.hostelName);
    const type = clean(b.type) || "coed";
    const city = clean(b.city);
    const address = clean(b.address);
    const pincode = digits(b.pincode);
    const contactPhone = digits(b.contactPhone);
    const contactEmail = clean(b.contactEmail).toLowerCase();
    const mapLink = clean(b.mapLink);
    const rentMin = toInt(b.rentMin);
    const rentMax = toInt(b.rentMax);

    if (!hostelName || !city || !address) return fail(400, "Hostel name, city and full address are required");
    if (!TYPES.includes(type)) return fail(400, "Type must be boys, girls or coed");
    if (pincode && pincode.length !== 6) return fail(400, "Pincode must be exactly 6 digits");
    if (contactPhone && contactPhone.length !== 10) return fail(400, "Hostel contact number must be exactly 10 digits");
    if (contactEmail && !emailOk(contactEmail)) return fail(400, "Please enter a valid hostel contact email");
    if (mapLink && !/^https?:\/\//i.test(mapLink)) return fail(400, "Map link must start with http:// or https://");
    if (rentMin && rentMax && rentMin > rentMax) return fail(400, "Minimum rent cannot be more than maximum rent");
    if (String(b.agreedToTerms) !== "true") return fail(400, "Please confirm the details and accept the terms");
    if (await Hostel.findOne({ name: nameRegex(hostelName) })) return fail(400, "A hostel with this name already exists");
    if (await HostelRequest.findOne({ ownerEmail: me.email, status: "pending" })) return fail(400, "You already have an application under review");

    const proofFile = files.proofImage && files.proofImage[0];
    try {
      await HostelRequest.create({
        ownerName: base.ownerName, ownerEmail: me.email, ownerPhone: me.phone || base.ownerPhone,
        ownerAltPhone: base.ownerAltPhone || "", ownerAddress: base.ownerAddress || "", ownerPhoto: base.ownerPhoto || "",
        passwordHash: me.password,
        hostelName, type, city, address, pincode, mapLink, contactPhone, contactEmail,
        locality: clean(b.locality), state: clean(b.state), description: clean(b.description),
        facilities: clean(b.facilities).split(",").map((s) => s.trim().slice(0, 40)).filter(Boolean).slice(0, 30),
        rentMin, rentMax, foundedYear: toInt(b.foundedYear), totalFloors: toInt(b.totalFloors),
        estimatedRooms: toInt(b.estimatedRooms), estimatedBeds: toInt(b.estimatedBeds),
        idType: base.idType, idNumber: base.idNumber, idImage: base.idImage,
        panNumber: base.panNumber || "", gstNumber: base.gstNumber || "",
        registrationNumber: clean(b.registrationNumber),
        proofType: clean(b.proofType), proofImage: proofFile ? proofFile.filename : "",
        agreedToTerms: true, agreedAt: new Date(), additional: true,
      });
    } catch (e) {
      if (e && e.code === 11000) return fail(400, "You already have an application under review");
      throw e;
    }
    try {
      const { createNotification } = require("./notificationController");
      const admins = await User.find({ role: "admin" }).select("_id");
      await Promise.all(admins.map((a) => createNotification({ userId: a._id, title: "New hostel application", message: hostelName + " (" + city + ") is waiting for your review", type: "notice", link: "/admin/hostel-requests" })));
    } catch (e) {}
    res.status(201).json({ message: "Application submitted. The new hostel will appear in your account once it is approved." });
  } catch (e) {
    dropKycFiles(files);
    console.error("additional hostel apply failed:", e.message);
    res.status(500).json({ message: "Could not submit your application. Please try again." });
  }
};

module.exports = { applyAdditional };
