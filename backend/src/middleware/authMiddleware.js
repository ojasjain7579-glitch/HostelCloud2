const jwt = require("jsonwebtoken");
const User = require("../models/User");

const deny = (res, code, message) => res.status(401).json({ message, code });

const protect = async (req, res, next) => {
  const h = req.headers.authorization;
  if (!h || !h.startsWith("Bearer")) return deny(res, "AUTH_NONE", "Not authorized, no token");
  const token = String(h.split(" ")[1] || "");
  if (!token || token === "null" || token === "undefined") {
    return deny(res, "AUTH_NONE", "Not authorized, no token (please log in again)");
  }
  if (!process.env.JWT_SECRET) {
    console.error("JWT_SECRET is missing in backend/.env, nobody can log in until it is set");
    return res.status(500).json({ message: "Server is missing JWT_SECRET in .env", code: "SERVER_CONFIG" });
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (e) {
    console.warn("auth failed on " + req.method + " " + req.originalUrl + " -> " + e.name + ": " + e.message);
    if (e.name === "TokenExpiredError") return deny(res, "AUTH_EXPIRED", "Session expired. Please log in again.");
    return deny(res, "AUTH_INVALID", "Not authorized, token failed (" + e.message + ")");
  }

  let user;
  try {
    user = await User.findById(decoded.id).select("-password");
  } catch (e) {
    console.error("auth lookup failed on " + req.originalUrl + " -> " + e.message);
    return res.status(503).json({ message: "Server could not reach the database. Please try again.", code: "DB_DOWN" });
  }
  if (!user) return deny(res, "AUTH_NO_USER", "User not found. Please log in again.");
  req.user = user;

  // Students must verify their email before using anything except the auth routes
  if (user.role === "student" && !user.isVerified && !req.originalUrl.startsWith("/api/auth/")) {
    return res.status(403).json({ message: "Please verify your email first", code: "EMAIL_NOT_VERIFIED" });
  }
  next();
};

// Hostel Admin never runs rooms, bookings, visitors, leave, moments or mess.
// Reads stay open (the dashboard and Students page need them). Every change is refused.
const HA_NO_WRITE = /^\/api\/(visitors|leave|moments|room-requests|room-invites|mess)(\/|$)/;
const HA_ROOM_WRITE = /^\/api\/rooms(\/?$|\/[a-f0-9]{24}(\/|$))/;
const hostelAdminBlocked = (req) => {
  if (req.method === "GET" || req.method === "HEAD") return false;
  const url = String(req.originalUrl || "").split("?")[0];
  return HA_NO_WRITE.test(url) || HA_ROOM_WRITE.test(url);
};

// A hosteladmin (hostel owner) can do what a warden can, but only inside their own hostel.
// Routes that list only "admin" (Super Admin) stay closed to them.
const authorize = (...roles) => {
  return (req, res, next) => {
    const role = req.user.role;
    const allowed = roles.includes(role) || (role === "hosteladmin" && roles.includes("warden") && !hostelAdminBlocked(req));
    if (!allowed) {
      return res.status(403).json({ message: `Role '${role}' is not allowed to access this` });
    }
    next();
  };
};

module.exports = { protect, authorize };
