const Visitor = require("../models/Visitor");
const User = require("../models/User");
const { createNotification } = require("./notificationController");
const { hostelFilter, canManage, noHostel } = require("../services/hostelScope");

const createVisitor = async (req, res) => {
  try {
    const { visitorName, visitorPhone, relation, visitDate, visitTime, purpose } = req.body;
    if (!visitorName || !visitDate) {
      return res.status(400).json({ message: "Visitor name and visit date are required" });
    }
    if (!req.user.roomNumber) {
      return res.status(400).json({ message: "You must have an allotted room to add a visitor" });
    }
    const visitor = await Visitor.create({
      student: req.user._id,
      visitorName,
      visitorPhone: visitorPhone || "",
      relation: relation || "Other",
      visitDate,
      visitTime: visitTime || "",
      purpose: purpose || "",
      roomNumber: req.user.roomNumber,
      hostel: req.user.hostel,
    });

    try {
      const wardens = await User.find({ role: "warden", hostel: req.user.hostel }).select("_id");
      for (const w of wardens) {
        await createNotification({
          userId: w._id,
          title: "New Visitor Request",
          message: `${req.user.name} (Room ${req.user.roomNumber}) requested a visit for ${visitorName}.`,
          type: "visitor",
          link: "/warden/visitors",
        });
      }
    } catch (e) {
      console.error("Warden notification failed:", e.message);
    }

    res.status(201).json(visitor);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Student sees ONLY their own visitors
const getMyVisitors = async (req, res) => {
  try {
    const visitors = await Visitor.find({ student: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json(visitors);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Warden sees own hostel; admin sees all
const getAllVisitors = async (req, res) => {
  try {
    if (noHostel(req, res)) return;
    const visitors = await Visitor.find(hostelFilter(req))
      .populate("student", "name email phone roomNumber")
      .sort({ createdAt: -1 });
    res.status(200).json(visitors);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateVisitor = async (req, res) => {
  try {
    const { status, wardenNote } = req.body;
    if (!["approved", "rejected"].includes(status)) {
      return res.status(400).json({ message: "Status must be approved or rejected" });
    }
    const visitor = await Visitor.findById(req.params.id);
    if (!visitor) return res.status(404).json({ message: "Visitor request not found" });
    if (!canManage(req, visitor)) {
      return res.status(403).json({ message: "This request belongs to a different hostel" });
    }
    if (visitor.status !== "pending") {
      return res.status(400).json({ message: "Request already processed" });
    }
    visitor.status = status;
    visitor.wardenNote = wardenNote || "";
    await visitor.save();

    await createNotification({
      userId: visitor.student,
      title: status === "approved" ? "Visitor Approved" : "Visitor Rejected",
      message: `Your visitor request for ${visitor.visitorName} was ${status}.${wardenNote ? " Note: " + wardenNote : ""}`,
      type: "visitor",
      link: "/student/my-visitors",
    });

    const populated = await visitor.populate("student", "name email phone roomNumber");
    res.status(200).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { createVisitor, getMyVisitors, getAllVisitors, updateVisitor };