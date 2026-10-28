const fs = require("fs");
const R = "C:\\Users\\hp\\OneDrive\\Desktop\\HostelCloud\\backend\\src\\";
const F = {
  nm: R + "models\\Notice.js",
  mm: R + "models\\Moment.js",
  hs: R + "services\\hostelScope.js",
  nc: R + "controllers\\noticeController.js",
  mc: R + "controllers\\momentController.js",
  ac: R + "controllers\\adminController.js",
};
const S = {};
for (const k in F) S[k] = fs.readFileSync(F[k], "utf8");
if (S.hs.includes("posterName") || S.nm.includes("posterName")) { console.log("Pehle se laga hai. Kuch change nahi."); process.exit(0); }
const cnt = (s, a) => s.split(a).length - 1;

const HF = '    hostel: { type: mongoose.Schema.Types.ObjectId, ref: "Hostel", default: null, index: true },\n    posterName: { type: String, default: "" },\n';
const E = [
  ["nm", "    title: { type: String, required: true, trim: true },", HF + "    title: { type: String, required: true, trim: true },"],
  ["mm", "    title: { type: String, required: true, trim: true },", HF + "    title: { type: String, required: true, trim: true },"],

  ["hs", "const staffIds = (hostelId) => User.distinct(\"_id\", { $or: [{ hostel: hostelId, role: \"warden\" }, { role: \"admin\" }] });",
    "const staffIds = (hostelId) => User.distinct(\"_id\", { $or: [{ hostel: hostelId, role: \"warden\" }, { role: \"admin\" }] });\n\n// Filter for posts (notices/moments) a hostel can see: by its staff OR by the hostel stamped on the post (survives warden deletion)\nconst postScope = async (hostelId) => ({ $or: [{ postedBy: { $in: await staffIds(hostelId) } }, { hostel: hostelId }] });"],
  ["hs", "  const poster = await User.findById(posterId).select(\"hostel role\");\n  return !!poster && poster.role === \"warden\" && sameId(poster.hostel, req.user.hostel);\n};",
    "  const poster = await User.findById(posterId).select(\"hostel role\");\n  return !!poster && poster.role === \"warden\" && sameId(poster.hostel, req.user.hostel);\n};\n\n// Same check for a post document (works even when the warden who posted it was deleted)\nconst canManagePost = async (req, post) => {\n  if (req.user.role === \"admin\") return true;\n  if (post.hostel && sameId(post.hostel, req.user.hostel)) return true;\n  return canManagePoster(req, post.postedBy);\n};"],
  ["hs", "module.exports = { sameId, hostelFilter, canManage, noHostel, staffIds, canManagePoster };",
    "module.exports = { sameId, hostelFilter, canManage, noHostel, staffIds, canManagePoster, postScope, canManagePost };"],

  ["nc", 'const { noHostel, staffIds, canManagePoster } = require("../services/hostelScope");',
    'const { noHostel, postScope, canManagePost } = require("../services/hostelScope");'],
  ["nc", "      priority: priority || \"info\",\n      postedBy: req.user._id,\n    });",
    "      priority: priority || \"info\",\n      postedBy: req.user._id,\n      hostel: req.user.role === \"admin\" ? null : req.user.hostel,\n      posterName: req.user.name || \"\",\n    });"],
  ["nc", "      filter = { postedBy: { $in: await staffIds(req.user.hostel) } };", "      filter = await postScope(req.user.hostel);"],
  ["nc", "    if (!(await canManagePoster(req, notice.postedBy))) {", "    if (!(await canManagePost(req, notice))) {"],

  ["mc", 'const { sameId, noHostel, staffIds, canManagePoster } = require("../services/hostelScope");',
    'const { sameId, noHostel, staffIds, canManagePoster, postScope, canManagePost } = require("../services/hostelScope");'],
  ["mc", "      images: req.files.map((f) => f.filename),\n      postedBy: req.user._id,\n    });",
    "      images: req.files.map((f) => f.filename),\n      postedBy: req.user._id,\n      hostel: req.user.role === \"admin\" ? null : req.user.hostel,\n      posterName: req.user.name || \"\",\n    });"],
  ["mc", "      filter = { postedBy: { $in: await staffIds(req.user.hostel) } };", "      filter = await postScope(req.user.hostel);"],
  ["mc", "    if (!(await canManagePoster(req, moment.postedBy))) {", "    if (!(await canManagePost(req, moment))) {"],
  ["mc", "      const poster = await User.findById(moment.postedBy).select(\"hostel role\");\n      const allowed = poster && (poster.role === \"admin\" || sameId(poster.hostel, req.user.hostel));",
    "      const poster = await User.findById(moment.postedBy).select(\"hostel role\");\n      const allowed = sameId(moment.hostel, req.user.hostel) || (poster && (poster.role === \"admin\" || sameId(poster.hostel, req.user.hostel)));"],

  ["ac", "    await w.deleteOne();\n    res.json({ message: \"Warden removed\" });",
    "    // Keep the warden's posts (stamp them with the hostel + name), remove only personal records\n    const Notice = require(\"../models/Notice\");\n    const Moment = require(\"../models/Moment\");\n    for (const M of [Notice, Moment]) {\n      await M.updateMany({ postedBy: w._id, hostel: null }, { $set: { hostel: w.hostel } });\n      await M.updateMany({ postedBy: w._id, $or: [{ posterName: \"\" }, { posterName: null }] }, { $set: { posterName: w.name } });\n    }\n    for (const n of [\"Notification\", \"Otp\"]) {\n      try { await require(\"../models/\" + n).deleteMany({ user: w._id }); } catch (e) {}\n    }\n    await w.deleteOne();\n    res.json({ message: \"Warden removed. Their notices and moments are kept as Former warden.\" });"],
];

let bad = false;
for (const [k, a] of E) {
  const c = cnt(S[k], a);
  console.log((c === 1 ? "OK   " : "FAIL ") + k + " count=" + c + " :: " + a.slice(0, 60).replace(/\n/g, " "));
  if (c !== 1) bad = true;
}
if (bad) { console.log("ABORT: kuch change nahi hua."); process.exit(1); }
for (const [k, a, b] of E) S[k] = S[k].split(a).join(b);
for (const k in F) {
  if (!fs.existsSync(F[k] + ".bak2")) fs.copyFileSync(F[k], F[k] + ".bak2");
  fs.writeFileSync(F[k], S[k], "utf8");
  console.log("UPDATED " + F[k]);
}
