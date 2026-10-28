const multer = require("multer");
const path = require("path");
const fs = require("fs");

const KYC_DIR = path.join(__dirname, "..", "..", "uploads", "kyc");
fs.mkdirSync(KYC_DIR, { recursive: true });

const EXT_BY_MIME = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, KYC_DIR),
  filename: (req, file, cb) => {
    const ext = EXT_BY_MIME[file.mimetype] || ".jpg";
    const userId = req.user ? req.user._id : "anon";
    cb(null, `${Date.now()}-${userId}${ext}`);
  },
});

const fileFilter = (req, file, cb) => {
  if (EXT_BY_MIME[file.mimetype]) {
    cb(null, true);
  } else {
    cb(new Error("Only JPG, PNG or WebP images are allowed"));
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 2 * 1024 * 1024 },
});

// Wrapper so upload errors come back as clean JSON (400) instead of crashing
const uploadKyc = (req, res, next) => {
  upload.single("aadharImage")(req, res, (err) => {
    if (err) {
      const message =
        err.code === "LIMIT_FILE_SIZE" ? "Image must be 2 MB or smaller" : err.message;
      return res.status(400).json({ message });
    }
    next();
  });
};

module.exports = { uploadKyc, KYC_DIR };
