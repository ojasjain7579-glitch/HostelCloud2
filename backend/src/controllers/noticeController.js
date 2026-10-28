const Notice = require("../models/Notice");
const User = require("../models/User");
const { createNotification } = require("./notificationController");
const { noHostel, postScope, canManagePost } = require("../services/hostelScope");

const createNotice = async (req, res) => {
  try {
    if (noHostel(req, res)) return;
    const { title, message, priority } = req.body;
    if (!title || !message) {
      return res.status(400).json({ message: "Title and message are required" });
    }

    const notice = await Notice.create({
      title,
      message,
      priority: priority || "info",
      postedBy: req.user._id,
      hostel: req.user.role === "admin" ? null : req.user.hostel,
      posterName: req.user.name || "",
    });

    // Warden: only students of own hostel. Admin: everyone.
    const studentFilter = req.user.role === "admin" ? { role: "student" } : { role: "student", hostel: req.user.hostel };
    const students = await User.find(studentFilter).select("_id");
    await Promise.all(
      students.map((s) =>
        createNotification({
          userId: s._id,
          title: "New Notice",
          message: title,
          type: "notice",
          link: "/student/notice-board",
        })
      )
    );

    const populated = await notice.populate("postedBy", "name");
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getNotices = async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ message: "Not authorized" });
    let filter = {};
    if (req.user.role !== "admin") {
      if (noHostel(req, res)) return;
      filter = await postScope(req.user.hostel);
    }
    const notices = await Notice.find(filter).populate("postedBy", "name").sort({ createdAt: -1 });
    res.status(200).json(notices);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteNotice = async (req, res) => {
  try {
    const notice = await Notice.findById(req.params.id);
    if (!notice) return res.status(404).json({ message: "Notice not found" });
    if (!(await canManagePost(req, notice))) {
      return res.status(403).json({ message: "This notice belongs to a different hostel" });
    }
    await notice.deleteOne();
    res.status(200).json({ message: "Notice deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { createNotice, getNotices, deleteNotice };