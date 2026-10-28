const multer = require("multer");
const path = require("path");
const fs = require("fs");

const ROOMS_DIR = path.join(__dirname, "..", "..", "uploads", "rooms");
fs.mkdirSync(ROOMS_DIR, { recursive: true });

const EXT_BY_MIME = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, ROOMS_DIR),
  filename: (req, file, cb) => {
    const ext = EXT_BY_MIME[file.mimetype] || ".jpg";
    const rand = Math.random().toString(36).slice(2, 8);
    cb(null, `${req.params.id}-${Date.now()}-${rand}${ext}`);
  },
});

const fileFilter = (req, file, cb) => {
  if (EXT_BY_MIME[file.mimetype]) cb(null, true);
  else cb(new Error("Only JPG, PNG or WebP images are allowed"));
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024, files: 6 },
});

// Clean JSON errors instead of crashing
const uploadRoomImages = (req, res, next) => {
  upload.array("images", 6)(req, res, (err) => {
    if (err) {
      let message = err.message;
      if (err.code === "LIMIT_FILE_SIZE") message = "Each photo must be 5 MB or smaller";
      if (err.code === "LIMIT_FILE_COUNT" || err.code === "LIMIT_UNEXPECTED_FILE")
        message = "You can upload up to 6 photos at a time";
      return res.status(400).json({ message });
    }
    next();
  });
};

module.exports = { uploadRoomImages, ROOMS_DIR };
