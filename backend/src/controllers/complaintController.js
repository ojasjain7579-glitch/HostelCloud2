const Complaint = require("../models/Complaint");
const User = require("../models/User");
const { createNotification } = require("./notificationController");

const sameId = (a, b) => !!a && !!b && String(a._id || a) === String(b._id || b);

// admin: all hostels (or ?hostel=); warden: own hostel only
const hostelFilter = (req) => {
  if (req.user.role === "admin") return req.query.hostel ? { hostel: req.query.hostel } : {};
  return { hostel: req.user.hostel };
};

const canManage = (req, doc) => req.user.role === "admin" || sameId(doc.hostel, req.user.hostel);

const noHostel = (req, res) => {
  if (req.user.role !== "admin" && !req.user.hostel) {
    res.status(403).json({ message: "Your account is not linked to a hostel. Please contact the admin." });
    return true;
  }
  return false;
};

const createComplaint = async (req, res) => {
  try {
    const { category, title, description } = req.body;
    if (!category || !title || !description) {
      return res.status(400).json({ message: "Please fill all required fields" });
    }

    if (!req.user.roomNumber) {
      return res.status(400).json({ message: "You must have an allotted room to file a complaint" });
    }

    const complaint = await Complaint.create({
      student: req.user._id,
      category,
      title,
      description,
      roomNumber: req.user.roomNumber,
      hostel: req.user.hostel,
    });

    // Tell the wardens of this hostel
    try {
      const wardens = await User.find({ role: "warden", hostel: req.user.hostel }).select("_id");
      for (const w of wardens) {
        await createNotification({
          userId: w._id,
          title: "New Complaint",
          message: `${req.user.name} (Room ${req.user.roomNumber}) filed a complaint: ${title}`,
          type: "complaint",
          link: "/warden/complaints",
        });
      }
    } catch (e) {
      console.error("Warden notification failed:", e.message);
    }

    res.status(201).json(complaint);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getMyComplaints = async (req, res) => {
  try {
    const complaints = await Complaint.find({ student: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json(complaints);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getAllComplaints = async (req, res) => {
  try {
    if (noHostel(req, res)) return;
    const complaints = await Complaint.find(hostelFilter(req))
      .populate("student", "name email roomNumber")
      .sort({ createdAt: -1 });
    res.status(200).json(complaints);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateComplaint = async (req, res) => {
  try {
    const { status, wardenNote } = req.body;
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ message: "Complaint not found" });
    if (!canManage(req, complaint)) {
      return res.status(403).json({ message: "This complaint belongs to a different hostel" });
    }

    complaint.status = status || complaint.status;
    if (wardenNote !== undefined) complaint.wardenNote = wardenNote;
    await complaint.save();

    const statusLabels = { pending: "Pending", "in-progress": "In Progress", resolved: "Resolved" };
    await createNotification({
      userId: complaint.student,
      title: "Complaint Status Updated",
      message: `Your complaint "${complaint.title}" is now ${statusLabels[complaint.status]}.${wardenNote ? " Note: " + wardenNote : ""}`,
      type: "complaint",
      link: "/student/complaint",
    });

    const populated = await complaint.populate("student", "name email roomNumber");
    res.status(200).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { createComplaint, getMyComplaints, getAllComplaints, updateComplaint };