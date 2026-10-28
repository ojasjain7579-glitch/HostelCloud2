const User = require("../models/User");

const sameId = (a, b) => !!a && !!b && String(a._id || a) === String(b._id || b);

// admin: all hostels (or ?hostel=); others: own hostel only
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

// Staff whose posts a hostel can see: its own wardens + admins (admin posts are global)
const staffIds = (hostelId) => User.distinct("_id", { $or: [{ hostel: hostelId, role: "warden" }, { role: "admin" }] });

// Filter for posts (notices/moments) a hostel can see: by its staff OR by the hostel stamped on the post (survives warden deletion)
const postScope = async (hostelId) => ({ $or: [{ postedBy: { $in: await staffIds(hostelId) } }, { hostel: hostelId }] });

// May this user manage something posted by posterId? (admin: yes; warden: only own hostel's warden posts)
const canManagePoster = async (req, posterId) => {
  if (req.user.role === "admin") return true;
  const poster = await User.findById(posterId).select("hostel role");
  return !!poster && poster.role === "warden" && sameId(poster.hostel, req.user.hostel);
};

// Same check for a post document (works even when the warden who posted it was deleted)
const canManagePost = async (req, post) => {
  if (req.user.role === "admin") return true;
  if (post.hostel && sameId(post.hostel, req.user.hostel)) return true;
  return canManagePoster(req, post.postedBy);
};

module.exports = { sameId, hostelFilter, canManage, noHostel, staffIds, canManagePoster, postScope, canManagePost };