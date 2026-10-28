const fs = require("fs");
const A = "src\\pages\\student\\RoomsPage.jsx", B = "src\\pages\\warden\\BookingRequests.jsx";
let a = fs.readFileSync(A, "utf8"), b = fs.readFileSync(B, "utf8");
if (a.includes("parentPhone")) { console.log("Pehle se laga hai."); process.exit(0); }
const cnt = (t, x) => t.split(x).length - 1;
const LBL = '<label className="block text-sm font-extrabold mb-1.5">Message to warden (optional)</label>';
const UI = `<label className="block text-sm font-extrabold mb-1.5">Parents / guardian mobile (10 digits) *</label>
                  <input type="text" inputMode="numeric" maxLength={10} value={parentPhone} onChange={(e) => setParentPhone(e.target.value.replace(/\\D/g, ""))} placeholder="Parents contact number" className="input-field text-sm mb-4" />
                  <label className="block text-sm font-extrabold mb-1.5">College / coaching name *</label>
                  <input type="text" value={college} onChange={(e) => setCollege(e.target.value)} placeholder="Where do you study? e.g. IET DAVV, Allen Kota classes" className="input-field text-sm mb-4" />
                  <label className="block text-sm font-extrabold mb-1.5">Course / class <span className="font-normal text-[#0F1F1C]/50">(optional)</span></label>
                  <input type="text" value={course} onChange={(e) => setCourse(e.target.value)} placeholder="e.g. B.Tech 2nd year, JEE coaching" className="input-field text-sm mb-4" />
                  ` + LBL;
const EA = [
  [a, 'const [aadharPreview, setAadharPreview] = useState("");', 'const [aadharPreview, setAadharPreview] = useState("");\n  const [parentPhone, setParentPhone] = useState("");\n  const [college, setCollege] = useState("");\n  const [course, setCourse] = useState("");'],
  [a, 'setAadharPreview("");', 'setAadharPreview("");\n    setParentPhone(""); setCollege(""); setCourse("");'],
  [a, 'if (!aadharFile) { setSubmitError("Please upload an image of your Aadhar card"); return; }', 'if (!aadharFile) { setSubmitError("Please upload an image of your Aadhar card"); return; }\n    if (!/^\\d{10}$/.test(parentPhone)) { setSubmitError("Parents mobile number must be exactly 10 digits"); return; }\n    if (!college.trim()) { setSubmitError("Please enter your college or coaching name"); return; }'],
  [a, 'formData.append("aadharImage", aadharFile);', 'formData.append("aadharImage", aadharFile);\n      formData.append("parentPhone", parentPhone);\n      formData.append("college", college.trim());\n      formData.append("course", course.trim());'],
  [a, LBL, UI],
];
const BR = '{(req.reason || req.aadharNumber || req.aadharImage) && (';
const BUI = `{(req.parentPhone || req.college) && (
                  <div className="bg-[#7DF9C1]/20 border border-[#7DF9C1] rounded-xl p-3 mb-3 text-sm space-y-1">
                    {req.parentPhone && <p className="text-gray-600"><span className="font-medium text-gray-700">Parents mobile:</span> <a href={"tel:" + req.parentPhone} className="font-semibold underline">{req.parentPhone}</a></p>}
                    {req.college && <p className="text-gray-600"><span className="font-medium text-gray-700">College / coaching:</span> {req.college}{req.course ? " (" + req.course + ")" : ""}</p>}
                  </div>
                )}

                ` + BR;
const EB = [[b, BR, BUI]];
let bad = false;
EA.concat(EB).forEach(([t, x], i) => { const c = cnt(t, x); console.log((c === 1 ? "OK   " : "FAIL ") + (i + 1) + " count=" + c); if (c !== 1) bad = true; });
if (bad) { console.log("ABORT: kuch change nahi hua."); process.exit(1); }
EA.forEach(([t, x, y]) => { a = a.replace(x, () => y); });
b = b.replace(BR, () => BUI);
fs.writeFileSync(A, a, "utf8"); fs.writeFileSync(B, b, "utf8");
console.log("UPDATED RoomsPage + BookingRequests");
