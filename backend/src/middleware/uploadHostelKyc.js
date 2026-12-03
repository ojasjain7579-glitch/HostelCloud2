const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const multer = require("multer");

// Private folder: NOT exposed through express.static. Files are sent only by a protected Super Admin route.
const KYC_HOSTEL_DIR = path.join(__dirname, "..", "..", "uploads", "kyc-hostel");
fs.mkdirSync(KYC_HOSTEL_DIR, { recursive: true });

const EXT = { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp" };

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, KYC_HOSTEL_DIR),
  filename: (req, file, cb) => cb(null, `kyc-${Date.now()}-${crypto.randomBytes(6).toString("hex")}${EXT[file.mimetype] || ".jpg"}`),
});

const fileFilter = (req, file, cb) => {
  if (EXT[file.mimetype]) cb(null, true);
  else cb(new Error("Only JPG, PNG or WebP images are allowed"));
};

const upload = multer({ storage, fileFilter, limits: { fileSize: 3 * 1024 * 1024, files: 3 } });

// idImage (required) + proofImage (optional). Errors come back as clean 400 JSON.
const uploadHostelKyc = (req, res, next) => {
  upload.fields([{ name: "idImage", maxCount: 1 }, { name: "proofImage", maxCount: 1 }, { name: "ownerPhoto", maxCount: 1 }])(req, res, (err) => {
    if (err) {
      const msg = err.code === "LIMIT_FILE_SIZE" ? "Each image must be 3 MB or smaller" : err.message || "Upload failed";
      return res.status(400).json({ message: msg });
    }
    next();
  });
};

// Delete every uploaded file of a request (used when validation fails after upload)
const dropKycFiles = (files) => {
  Object.values(files || {}).forEach((list) => list.forEach((f) => fs.unlink(f.path, () => {})));
};

module.exports = { uploadHostelKyc, dropKycFiles, KYC_HOSTEL_DIR };
