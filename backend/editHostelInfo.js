const fs = require("fs");
const B = "C:\\Users\\hp\\OneDrive\\Desktop\\HostelCloud\\";
const F = {
  model: B + "backend\\src\\models\\Hostel.js",
  admin: B + "backend\\src\\controllers\\adminController.js",
  hc:    B + "backend\\src\\controllers\\hostelController.js",
  rt:    B + "backend\\src\\routes\\hostelRoutes.js",
  ah:    B + "frontend\\src\\pages\\admin\\AdminHostels.jsx",
};
const S = {};
for (const k in F) S[k] = fs.readFileSync(F[k], "utf8");
if (S.model.includes("tagline")) { console.log("Pehle se laga hai. Kuch change nahi."); process.exit(0); }
const cnt = (s, a) => s.split(a).length - 1;

const E = [
  ["model", 'mapLink: { type: String, default: "", trim: true },',
    'mapLink: { type: String, default: "", trim: true },\n    tagline: { type: String, default: "", trim: true },\n    about: { type: String, default: "", trim: true },\n    contactEmail: { type: String, default: "", trim: true },\n    features: { type: [String], default: [] },\n    rules: { type: [String], default: [] },\n    activities: { type: [String], default: [] },'],

  ["admin", 'const listHostels = async (req, res) => {',
    'const toList = (v) => String(v).split(/\\r?\\n/).map((s) => s.trim()).filter(Boolean).slice(0, 30);\nconst extraFields = (b) => {\n  const o = {};\n  ["tagline", "about", "contactEmail"].forEach((k) => { if (b[k] !== undefined) o[k] = String(b[k]).trim(); });\n  ["features", "rules", "activities"].forEach((k) => { if (b[k] !== undefined) o[k] = toList(b[k]); });\n  return o;\n};\n\nconst listHostels = async (req, res) => {'],
  ["admin", 'const hostel = await Hostel.create({',
    'const hostel = await Hostel.create({\n      ...extraFields(req.body),'],
  ["admin", 'if (b.isActive !== undefined) hostel.isActive',
    'Object.assign(hostel, extraFields(b));\n    if (b.isActive !== undefined) hostel.isActive'],

  ["hc", 'const Room = require("../models/Room");',
    'const Room = require("../models/Room");\nconst Moment = require("../models/Moment");\nconst path = require("path");\nconst fs = require("fs");\nconst { staffIds } = require("../services/hostelScope");\nconst { MOMENTS_DIR } = require("../middleware/momentsUpload");'],
  ["hc", 'res.json({ hostel, summary, rooms });',
    'let moments = [];\n    try {\n      const ids = await staffIds(id);\n      const ms = await Moment.find({ postedBy: { $in: ids } }).sort({ createdAt: -1 }).limit(12).lean();\n      moments = ms.map((m) => ({\n        _id: m._id, title: m.title, category: m.category, createdAt: m.createdAt,\n        images: (m.images || []).slice(0, 6).map((f, i) => "/api/hostels/" + id + "/moments/" + m._id + "/image/" + i),\n      }));\n    } catch (e) { moments = []; }\n    res.json({ hostel, summary, rooms, moments });'],

  ["rt", 'const { listHostels, getHostel } = require("../controllers/hostelController");',
    'const { listHostels, getHostel, getMomentPhoto } = require("../controllers/hostelController");'],
  ["rt", 'router.get("/:id", getHostel);',
    'router.get("/:id/moments/:momentId/image/:index", getMomentPhoto);\nrouter.get("/:id", getHostel);'],

  ["ah", 'const EMPTY = { name: "", type: "coed", city: "", address: "", description: "", contactPhone: "", mapLink: "" };',
    'const EMPTY = { name: "", type: "coed", city: "", address: "", description: "", contactPhone: "", mapLink: "", tagline: "", about: "", contactEmail: "", features: "", rules: "", activities: "" };'],
  ["ah", 'description: h.description || "", contactPhone: h.contactPhone || "", mapLink: h.mapLink || "" });',
    'description: h.description || "", contactPhone: h.contactPhone || "", mapLink: h.mapLink || "", tagline: h.tagline || "", about: h.about || "", contactEmail: h.contactEmail || "", features: (h.features || []).join("\\n"), rules: (h.rules || []).join("\\n"), activities: (h.activities || []).join("\\n") });'],
  ["ah", '<textarea className="input-field" rows={3} placeholder="Description" value={form.description} onChange={set("description")} />',
    '<textarea className="input-field" rows={3} placeholder="Description" value={form.description} onChange={set("description")} />\n' +
    '              <input className="input-field" placeholder="Tagline (e.g. Your home away from home)" value={form.tagline} onChange={set("tagline")} />\n' +
    '              <input className="input-field" placeholder="Contact email" value={form.contactEmail} onChange={set("contactEmail")} />\n' +
    '              <textarea className="input-field" rows={4} placeholder="About this hostel (shown on public page)" value={form.about} onChange={set("about")} />\n' +
    '              <textarea className="input-field" rows={4} placeholder="Features - one per line (WiFi, Mess, Laundry, CCTV, 24x7 Water...)" value={form.features} onChange={set("features")} />\n' +
    '              <textarea className="input-field" rows={4} placeholder="Rules - one per line" value={form.rules} onChange={set("rules")} />\n' +
    '              <textarea className="input-field" rows={3} placeholder="Activities - one per line" value={form.activities} onChange={set("activities")} />'],
];

let bad = false;
for (const [k, a] of E) {
  const c = cnt(S[k], a);
  console.log((c === 1 ? "OK   " : "FAIL ") + k + " count=" + c + " :: " + a.slice(0, 55));
  if (c !== 1) bad = true;
}
if (bad) { console.log("ABORT: kuch change nahi hua."); process.exit(1); }

for (const [k, a, b] of E) S[k] = S[k].split(a).join(b);

S.hc += '\n\n// PUBLIC: one moment photo of this hostel\nexports.getMomentPhoto = async (req, res) => {\n' +
'  try {\n' +
'    const { id, momentId, index } = req.params;\n' +
'    if (!mongoose.Types.ObjectId.isValid(id) || !mongoose.Types.ObjectId.isValid(momentId)) return res.status(404).json({ message: "Not found" });\n' +
'    const ids = (await staffIds(id)).map(String);\n' +
'    const m = await Moment.findById(momentId).lean();\n' +
'    if (!m || !ids.includes(String(m.postedBy))) return res.status(404).json({ message: "Not found" });\n' +
'    const f = (m.images || [])[Number(index)];\n' +
'    if (!f) return res.status(404).json({ message: "Not found" });\n' +
'    const p = path.join(MOMENTS_DIR, path.basename(f));\n' +
'    if (!fs.existsSync(p)) return res.status(404).json({ message: "Not found" });\n' +
'    res.sendFile(p);\n' +
'  } catch (e) {\n' +
'    res.status(500).json({ message: "Could not load photo" });\n' +
'  }\n};\n';

for (const k in F) {
  if (!fs.existsSync(F[k] + ".bak")) fs.copyFileSync(F[k], F[k] + ".bak");
  fs.writeFileSync(F[k], S[k], "utf8");
  console.log("UPDATED " + F[k]);
}
