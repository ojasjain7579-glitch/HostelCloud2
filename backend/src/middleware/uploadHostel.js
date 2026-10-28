const fs = require("fs");
const path = require("path");
const multer = require("multer");

const HOSTELS_DIR = path.join(__dirname, "..", "..", "uploads", "hostels");
fs.mkdirSync(HOSTELS_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, HOSTELS_DIR),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `hostel-${Date.now()}-${Math.round(Math.random() * 1e6)}${ext}`);
  },
});

const fileFilter = (req, file, cb) => {
  if (/^image\/(jpeg|png|webp)$/.test(file.mimetype)) cb(null, true);
  else cb(new Error("Only JPG, PNG or WebP images are allowed"));
};

const upload = multer({ storage, fileFilter, limits: { fileSize: 3 * 1024 * 1024, files: 6 } });

// Wrapper so upload errors come back as clean 400 JSON
const uploadHostelImages = (req, res, next) => {
  upload.array("images", 6)(req, res, (err) => {
    if (err) return res.status(400).json({ message: err.message || "Upload failed" });
    next();
  });
};

module.exports = { uploadHostelImages, HOSTELS_DIR };