const multer = require("multer");
const fs = require("fs");
const path = require("path");

const MOMENTS_DIR = path.join(__dirname, "..", "..", "uploads", "moments");
if (!fs.existsSync(MOMENTS_DIR)) fs.mkdirSync(MOMENTS_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, MOMENTS_DIR),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname) || ".jpg";
    cb(null, `moment_${Date.now()}_${Math.round(Math.random() * 1e9)}${ext}`);
  },
});

const fileFilter = (req, file, cb) => {
  if (["image/jpeg", "image/png", "image/webp"].includes(file.mimetype)) cb(null, true);
  else cb(new Error("Only JPG, PNG or WebP images are allowed"), false);
};

const uploadMoments = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024, files: 6 },
});

module.exports = { uploadMoments, MOMENTS_DIR };
