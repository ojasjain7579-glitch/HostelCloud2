const multer = require("multer");
const path = require("path");
const fs = require("fs");

const PROFILES_DIR = path.join(__dirname, "..", "..", "uploads", "profiles");
fs.mkdirSync(PROFILES_DIR, { recursive: true });

const EXT_BY_MIME = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, PROFILES_DIR),
  filename: (req, file, cb) => {
    const ext = EXT_BY_MIME[file.mimetype] || ".jpg";
    cb(null, `${req.user._id}-${Date.now()}${ext}`);
  },
});

const fileFilter = (req, file, cb) => {
  if (EXT_BY_MIME[file.mimetype]) cb(null, true);
  else cb(new Error("Only JPG, PNG or WebP images are allowed"));
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 2 * 1024 * 1024 },
});

// Clean JSON errors instead of crashing
const uploadProfilePhoto = (req, res, next) => {
  upload.single("photo")(req, res, (err) => {
    if (err) {
      const message =
        err.code === "LIMIT_FILE_SIZE" ? "Photo must be 2 MB or smaller" : err.message;
      return res.status(400).json({ message });
    }
    next();
  });
};

module.exports = { uploadProfilePhoto, PROFILES_DIR };
