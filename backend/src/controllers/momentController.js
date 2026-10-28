const fs = require("fs");
const path = require("path");
const Moment = require("../models/Moment");
const User = require("../models/User");
const { MOMENTS_DIR } = require("../middleware/momentsUpload");
const { createNotification } = require("./notificationController");
const { sameId, noHostel, staffIds, canManagePoster, postScope, canManagePost } = require("../services/hostelScope");

const dropFiles = (files) => (files || []).forEach((f) => fs.unlink(f.path, () => {}));

const createMoment = async (req, res) => {
  try {
    if (noHostel(req, res)) { dropFiles(req.files); return; }
    const { title, category } = req.body;
    if (!title || !title.trim()) {
      dropFiles(req.files);
      return res.status(400).json({ message: "Please give this moment a title" });
    }
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: "Please upload at least one photo" });
    }

    const moment = await Moment.create({
      title: title.trim(),
      category: category || "other",
      images: req.files.map((f) => f.filename),
      postedBy: req.user._id,
      hostel: req.user.role === "admin" ? null : req.user.hostel,
      posterName: req.user.name || "",
    });

    const studentFilter = req.user.role === "admin" ? { role: "student" } : { role: "student", hostel: req.user.hostel };
    const students = await User.find(studentFilter).select("_id");
    await Promise.all(
      students.map((s) =>
        createNotification({
          userId: s._id,
          title: "New Moments posted",
          message: title.trim(),
          type: "general",
          link: "/student/moments",
        })
      )
    );

    const populated = await moment.populate("postedBy", "name");
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getMoments = async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ message: "Not authorized" });
    let filter = {};
    if (req.user.role !== "admin") {
      if (noHostel(req, res)) return;
      filter = await postScope(req.user.hostel);
    }
    const moments = await Moment.find(filter).populate("postedBy", "name").sort({ createdAt: -1 });
    res.status(200).json(moments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getMomentImage = async (req, res) => {
  try {
    const moment = await Moment.findById(req.params.id);
    if (!moment) return res.status(404).json({ message: "Moment not found" });

    // If the request is authenticated, make sure the moment belongs to the user's hostel
    if (req.user && req.user.role !== "admin") {
      const poster = await User.findById(moment.postedBy).select("hostel role");
      const allowed = sameId(moment.hostel, req.user.hostel) || (poster && (poster.role === "admin" || sameId(poster.hostel, req.user.hostel)));
      if (!allowed) return res.status(403).json({ message: "This moment belongs to a different hostel" });
    }

    const index = Number(req.params.index);
    const filename = moment.images[index];
    if (!filename) return res.status(404).json({ message: "Image not found" });
    const filePath = path.join(MOMENTS_DIR, path.basename(filename));
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ message: "Image file is missing on the server" });
    }
    res.sendFile(filePath);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteMoment = async (req, res) => {
  try {
    const moment = await Moment.findById(req.params.id);
    if (!moment) return res.status(404).json({ message: "Moment not found" });
    if (!(await canManagePost(req, moment))) {
      return res.status(403).json({ message: "This moment belongs to a different hostel" });
    }
    moment.images.forEach((filename) => {
      const filePath = path.join(MOMENTS_DIR, path.basename(filename));
      fs.unlink(filePath, () => {});
    });
    await moment.deleteOne();
    res.status(200).json({ message: "Moment deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { createMoment, getMoments, getMomentImage, deleteMoment };