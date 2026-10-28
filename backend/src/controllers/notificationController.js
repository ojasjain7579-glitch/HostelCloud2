const Notification = require("../models/Notification");

// Helper function - used internally by other controllers
const createNotification = async ({ userId, title, message, type, link }) => {
  try {
    await Notification.create({ user: userId, title, message, type, link: link || null });
  } catch (error) {
    console.error("Notification creation failed:", error.message);
  }
};

// @desc Get logged-in user's notifications
// @route GET /api/notifications
const getMyNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(30);
    const unreadCount = await Notification.countDocuments({ user: req.user._id, isRead: false });
    res.status(200).json({ notifications, unreadCount });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Mark all notifications as read
// @route PUT /api/notifications/read-all
const markAllRead = async (req, res) => {
  try {
    await Notification.updateMany({ user: req.user._id, isRead: false }, { isRead: true });
    res.status(200).json({ message: "All marked as read" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Mark single notification as read
// @route PUT /api/notifications/:id/read
const markOneRead = async (req, res) => {
  try {
    await Notification.updateOne({ _id: req.params.id, user: req.user._id }, { isRead: true });
    res.status(200).json({ message: "Marked as read" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { createNotification, getMyNotifications, markAllRead, markOneRead };
