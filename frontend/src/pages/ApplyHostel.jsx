import { useState } from "react";
import { Link } from "react-router-dom";
import AuthShell, { Field } from "../components/auth/AuthShell";
import {
  MdPerson, MdEmail, MdPhone, MdLock, MdApartment, MdLocationCity, MdPlace, MdBadge,
  MdErrorOutline, MdCheckCircle, MdUploadFile, MdArrowForward, MdArrowBack, MdHome, MdLink,
} from "react-icons/md";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";
const MAX_MB = 3;
const OK_TYPES = ["image/jpeg", "image/png", "image/webp"];
const FACILITIES = ["WiFi", "Mess / Food", "Laundry", "CCTV", "Parking", "Study Room", "AC Rooms", "Power Backup", "Hot Water", "RO Water", "Gym", "Housekeeping", "Lift", "Common TV"];
const STEPS = ["You", "Hostel", "Verify", "Review"];
const STICK = ["\u{1F3E0}", "\u{1F511}", "\u{2728}", "\u{1F4C4}"];
const ID_LABEL = { aadhar: "Aadhar", pan: "PAN", voter: "Voter ID", driving: "Driving licence" };

const CSS = `
.ah-bar{display:flex;gap:6px;margin-bottom:20px}
.ah-seg{flex:1;text-align:center}
.ah-seg i{display:block;height:6px;border-radius:99px;background:#e1e6de;overflow:hidden;position:relative}
.ah-seg i::after{content:"";position:absolute;inset:0;background:#0F1F1C;transform:scaleX(0);transform-origin:left;transition:transform .45s cubic-bezier(.2,.8,.2,1)}
.ah-seg.on i::after{transform:scaleX(1)}
.ah-seg span{display:block;font-size:11px;font-weight:800;margin-top:6px;color:#9aa69f;letter-spacing:.06em;text-transform:uppercase}
.ah-seg.on span{color:#0F1F1C}
.ah-pane{animation:ah-in .4s cubic-bezier(.2,.8,.2,1) both}
@keyframes ah-in{from{opacity:0;transform:translateX(26px)}to{opacity:1;transform:none}}
.ah-st{position:absolute;font-size:26px;animation:ah-fl 5s ease-in-out infinite;pointer-events:none;opacity:.9}
@keyframes ah-fl{0%,100%{transform:translateY(0) rotate(-8deg)}50%{transform:translateY(-10px) rotate(8deg)}}
.ah-banner{position:relative;overflow:hidden;border-radius:20px;padding:14px 16px;margin-bottom:16px;color:#fff;background:linear-gradient(135deg,#0F1F1C,#16302B 60%,#0F8A5F 140%)}
.ah-banner b{display:block;font-size:15px}
.ah-banner small{opacity:.75;font-size:12px}
.ah-h{font-size:11px;font-weight:800;letter-spacing:.16em;color:#8a978f;margin:6px 0 2px}
.ah-lab{display:block;font-size:14px;font-weight:700;color:#0F1F1C;margin-bottom:6px}
.ah-inp{width:100%;background:#fff;border:1.5px solid #dfe5dc;border-radius:16px;padding:13px 14px;font-size:14px;color:#0F1F1C;outline:none;transition:border-color .2s,box-shadow .2s}
.ah-inp:focus{border-color:#0F1F1C;box-shadow:0 0 0 4px rgba(125,249,193,.35)}
.ah-chips{display:flex;flex-wrap:wrap;gap:8px}
.ah-chip{padding:8px 14px;border-radius:99px;border:1.5px solid #dfe5dc;background:#fff;font-size:13px;font-weight:700;color:#33413c;cursor:pointer;transition:all .18s}
.ah-chip:hover{transform:translateY(-2px)}
.ah-chip.on{background:#0F1F1C;color:#7DF9C1;border-color:#0F1F1C;animation:ah-pop .25s}
@keyframes ah-pop{50%{transform:scale(1.12)}}
.ah-file{display:flex;align-items:center;gap:10px;border:2px dashed #cfd8cc;border-radius:18px;padding:14px;background:#fff;cursor:pointer;transition:border-color .2s,background .2s}
.ah-file:hover{border-color:#0F1F1C;background:#f7faf5}
.ah-file input{display:none}
.ah-file.has{border-style:solid;border-color:#12B886;background:#effcf6}
.ah-file span{font-size:13px;color:#4a5a52;word-break:break-all}
.ah-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;font-weight:800;font-size:15px;padding:14px 22px;border-radius:99px;border:0;cursor:pointer;transition:transform .15s,box-shadow .2s,opacity .2s}
.ah-btn:hover:not(:disabled){transform:translateY(-2px);box-shadow:0 10px 20px rgba(15,31,28,.2)}
.ah-btn:disabled{opacity:.5;cursor:not-allowed}
.ah-sum{background:#fff;border:1px solid #e5e9e3;border-radius:18px;padding:14px 16px}
.ah-sum p{font-size:13px;margin-top:6px;color:#33413c}
.ah-sum p b{color:#0F1F1C}
.ah-done{animation:ah-bounce .7s both}
@keyframes ah-bounce{0%{transform:scale(.4);opacity:0}60%{transform:scale(1.15)}100%{transform:scale(1);opacity:1}}
@media (prefers-reduced-motion:reduce){.ah-pane,.ah-st,.ah-chip.on,.ah-done{animation:none!important}.ah-chip:hover,.ah-btn:hover{transform:none}}
`;

const empty = {
  ownerName: "", ownerEmail: "", ownerPhone: "", ownerAltPhone: "", ownerAddress: "", password: "",
  hostelName: "", type: "coed", city: "", locality: "", state: "", pincode: "", address: "", mapLink: "",
  contactPhone: "", contactEmail: "", description: "",
  rentMin: "", rentMax: "", foundedYear: "", totalFloors: "", estimatedRooms: "", estimatedBeds: "",
  idType: "aadhar", idNumber: "", panNumber: "", gstNumber: "", registrationNumber: "", proofType: "",
};

const dg = (v) => String(v || "").replace(/\D/g, "");
const emailOk = (v) => /^\S+@\S+\.\S+$/.test(String(v).trim());

function FilePick({ label, file, onPick, hint }) {
  return (
    <div>
      <span className="ah-lab"><MdUploadFile style={{ display: "inline", fontSize: 18, marginRight: 4 }} />{label}</span>
      <label className={"ah-file" + (file ? " has" : "")}>
        <input type="file" accept="image/jpeg,image/png,image/webp" onChange={onPick} />
        {file ? <MdCheckCircle style={{ color: "#12B886", fontSize: 22 }} /> : <MdUploadFile style={{ fontSize: 22, color: "#6B7B73" }} />}
        <span>{file ? file.name : "Tap to choose a photo"}</span>
      </label>
      {hint && <p style={{ fontSize: 12, color: "#8a978f", marginTop: 4 }}>{hint}</p>}
    </div>
  );
}

export default function ApplyHostel() {
  const [step, setStep] = useState(0);
  const [f, setF] = useState(empty);
  const [facs, setFacs] = useState([]);
  const [files, setFiles] = useState({ ownerPhoto: null, idImage: null, proofImage: null });
  const [agree, setAgree] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [otp, setOtp] = useState("");
  const [emailToken, setEmailToken] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpBusy, setOtpBusy] = useState(false);

  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));
  const num = (k) => (e) => setF((s) => ({ ...s, [k]: dg(e.target.value) }));
  const toggle = (name) => setFacs((l) => (l.includes(name) ? l.filter((x) => x !== name) : [...l, name]));

  const pick = (key) => (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return setFiles((s) => ({ ...s, [key]: null }));
    if (!OK_TYPES.includes(file.type)) { setError("Only JPG, PNG or WebP images are allowed"); e.target.value = ""; return; }
    if (file.size > MAX_MB * 1024 * 1024) { setError("Each image must be " + MAX_MB + " MB or smaller"); e.target.value = ""; return; }
    setError("");
    setFiles((s) => ({ ...s, [key]: file }));
  };

  const check = (n) => {
    if (n === 0) {
      if (!f.ownerName.trim() || !f.ownerEmail.trim()) return "Please enter your name and email";
      if (!emailOk(f.ownerEmail)) return "Please enter a valid email address";
      if (dg(f.ownerPhone).length !== 10) return "Mobile number must be exactly 10 digits";
      if (f.ownerAltPhone && dg(f.ownerAltPhone).length !== 10) return "Alternate mobile number must be exactly 10 digits";
      if (f.password.length < 8) return "Password must be at least 8 characters";
      if (!emailToken) return "Please verify your email with the code we send you";
    }
    if (n === 1) {
      if (!f.hostelName.trim() || !f.city.trim() || !f.state.trim() || !f.address.trim()) return "Hostel name, city, state and full address are required";
      if (f.pincode && dg(f.pincode).length !== 6) return "Pincode must be exactly 6 digits";
      if (f.contactPhone && dg(f.contactPhone).length !== 10) return "Hostel contact number must be exactly 10 digits";
      if (f.contactEmail && !emailOk(f.contactEmail)) return "Please enter a valid hostel contact email";
      if (f.mapLink && !/^https?:\/\//i.test(f.mapLink.trim())) return "Map link must start with http:// or https://";
      if (f.rentMin && f.rentMax && Number(f.rentMin) > Number(f.rentMax)) return "Minimum rent cannot be more than maximum rent";
      if (f.foundedYear && (Number(f.foundedYear) < 1900 || Number(f.foundedYear) > new Date().getFullYear())) return "Please enter a valid year";
    }
    if (n === 2) {
      const id = f.idNumber.replace(/\s+/g, "").toUpperCase();
      if (!id) return "Please enter your ID number";
      if (f.idType === "aadhar" && !/^\d{12}$/.test(id)) return "Aadhar number must be exactly 12 digits";
      if (f.idType === "pan" && !/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(id)) return "PAN must look like ABCDE1234F";
      if ((f.idType === "voter" || f.idType === "driving") && !/^[A-Z0-9]{6,20}$/.test(id)) return "ID number must be 6 to 20 letters or digits";
      const pan = f.panNumber.replace(/\s+/g, "").toUpperCase();
      if (pan && !/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(pan)) return "PAN must look like ABCDE1234F";
      const gst = f.gstNumber.replace(/\s+/g, "").toUpperCase();
      if (gst && !/^\d{2}[A-Z]{5}\d{4}[A-Z][A-Z\d]Z[A-Z\d]$/.test(gst)) return "GST number must be 15 characters, like 22ABCDE1234F1Z5";
      if (!files.idImage) return "Please upload a photo of your ID proof";
    }
    return "";
  };

  const next = () => {
    const msg = check(step);
    if (msg) return setError(msg);
    setError("");
    setStep((s) => Math.min(3, s + 1));
  };
  const back = () => { setError(""); setStep((s) => Math.max(0, s - 1)); };

  const sendOtp = async () => {
    setError("");
    if (!emailOk(f.ownerEmail)) return setError("Please enter a valid email address first");
    setOtpBusy(true);
    try {
      const res = await fetch(`${API}/api/apply-otp/send`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: f.ownerEmail.trim() }) });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d.message || "Could not send the code");
      setOtpSent(true);
      alert(d.message || "Code sent");
    } catch (err) { setError(err.message || "Could not send the code"); }
    setOtpBusy(false);
  };

  const verifyOtp = async () => {
    setError("");
    setOtpBusy(true);
    try {
      const res = await fetch(`${API}/api/apply-otp/verify`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: f.ownerEmail.trim(), code: otp }) });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d.message || "Wrong code");
      setEmailToken(d.emailToken);
    } catch (err) { setError(err.message || "Could not verify the code"); }
    setOtpBusy(false);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (step < 3) return next();
    for (let n = 0; n < 3; n++) {
      const msg = check(n);
      if (msg) { setStep(n); return setError(msg); }
    }
    if (!agree) return setError("Please confirm the details and accept the terms");

    const fd = new FormData();
    Object.keys(f).forEach((k) => fd.append(k, f[k]));
    fd.set("ownerPhone", dg(f.ownerPhone));
    fd.set("ownerAltPhone", dg(f.ownerAltPhone));
    fd.set("contactPhone", dg(f.contactPhone));
    fd.set("facilities", facs.join(","));
    fd.set("agreedToTerms", "true");
    fd.set("emailToken", emailToken);
    if (files.idImage) fd.append("idImage", files.idImage);
    if (files.proofImage) fd.append("proofImage", files.proofImage);
    if (files.ownerPhoto) fd.append("ownerPhoto", files.ownerPhoto);

    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API}/api/hostel-requests/apply`, { method: "POST", body: fd });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || "Could not submit. Please try again.");
      setDone(true);
    } catch (err) {
      setError(err.message || "Server error. Please try again.");
    }
    setLoading(false);
  };

  if (done) {
    return (
      <AuthShell title="Application sent" subtitle="We will review your documents.">
        <style>{CSS}</style>
        <div style={{ textAlign: "center", padding: "24px 0" }}>
          <div className="ah-done" style={{ fontSize: 64 }}>{"\u{1F389}"}</div>
          <p style={{ marginTop: 14, fontSize: 14, color: "#4a5a52" }}>
            Your hostel application is under review. Once it is approved you can log in as <b>Hostel Admin</b> with the email and password you just entered.
          </p>
          <Link to="/" className="ah-btn" style={{ background: "#0F1F1C", color: "#fff", marginTop: 22, textDecoration: "none" }}><MdHome /> Back to home</Link>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title="List your hostel"
      subtitle="Apply to join HostelCloud. We verify every hostel before it goes live."
      footer={<>Already approved? <Link to="/login" className="font-bold text-[#0F8A5F] hover:underline">Log in</Link></>}
    >
      <style>{CSS}</style>

      <div className="ah-banner">
        <span className="ah-st" style={{ right: 14, top: 8 }}>{STICK[step]}</span>
        <span className="ah-st" style={{ right: 56, top: 26, animationDelay: "1.2s", fontSize: 18 }}>{STICK[(step + 2) % 4]}</span>
        <b>Step {step + 1} of 4: {["Tell us about you", "Your hostel", "Verification", "Review and submit"][step]}</b>
        <small>{["Your login will be created from these details.", "Students will see this information.", "Only our review team can see your documents.", "Check everything once before sending."][step]}</small>
      </div>

      <div className="ah-bar">
        {STEPS.map((s, i) => (
          <div key={s} className={"ah-seg" + (i <= step ? " on" : "")}><i /><span>{s}</span></div>
        ))}
      </div>

      <form onSubmit={submit} className="space-y-4">
        {error && (
          <div className="flex items-start gap-2 bg-red-50 border border-red-200 text-red-600 text-sm rounded-2xl px-4 py-3">
            <MdErrorOutline className="text-lg mt-0.5 flex-shrink-0" /> <span>{error}</span>
          </div>
        )}

        {step === 0 && (
          <div className="ah-pane space-y-4" key="s0">
            <Field label="Your full name" icon={<MdPerson />} type="text" placeholder="Owner name" value={f.ownerName} onChange={set("ownerName")} />
            <Field label="Email" icon={<MdEmail />} type="email" autoComplete="email" placeholder="you@example.com" value={f.ownerEmail} onChange={(e) => { set("ownerEmail")(e); setEmailToken(""); setOtpSent(false); setOtp(""); }} />
            {emailToken ? (
              <p style={{ color: "#0F8A5F", fontSize: 13, fontWeight: 700 }}>Email verified</p>
            ) : (
              <div className="ah-sum">
                <button type="button" className="ah-btn" disabled={otpBusy} onClick={sendOtp} style={{ background: "#0F1F1C", color: "#fff", width: "100%" }}>{otpBusy ? "Please wait..." : otpSent ? "Resend code" : "Send verification code"}</button>
                {otpSent && (
                  <div style={{ marginTop: 10, display: "flex", gap: 8 }}>
                    <input className="ah-inp" inputMode="numeric" maxLength={6} placeholder="6 digit code" value={otp} onChange={(e) => setOtp(dg(e.target.value))} />
                    <button type="button" className="ah-btn" disabled={otpBusy || otp.length !== 6} onClick={verifyOtp} style={{ background: "#7DF9C1", color: "#0F1F1C" }}>Verify</button>
                  </div>
                )}
              </div>
            )}
            <Field label="Mobile number" icon={<MdPhone />} type="tel" placeholder="10 digit mobile" value={f.ownerPhone} onChange={num("ownerPhone")} />
            <Field label="Create a password" icon={<MdLock />} type="password" autoComplete="new-password" placeholder="At least 8 characters" value={f.password} onChange={set("password")} />
            <p className="ah-h">OPTIONAL</p>
            <Field label="Alternate mobile" icon={<MdPhone />} type="tel" placeholder="Another number we can reach" value={f.ownerAltPhone} onChange={num("ownerAltPhone")} />
            <div><label className="ah-lab">Your home address</label><textarea className="ah-inp" rows={2} placeholder="Where do you live?" value={f.ownerAddress} onChange={set("ownerAddress")} /></div>
            <FilePick label="Your photo" file={files.ownerPhoto} onPick={pick("ownerPhoto")} hint="A clear face photo helps us verify you faster." />
          </div>
        )}

        {step === 1 && (
          <div className="ah-pane space-y-4" key="s1">
            <Field label="Hostel name" icon={<MdApartment />} type="text" placeholder="e.g. Sunrise Boys Hostel" value={f.hostelName} onChange={set("hostelName")} />
            <div>
              <label className="ah-lab">Hostel type</label>
              <select className="ah-inp" value={f.type} onChange={set("type")}>
                <option value="boys">Boys</option><option value="girls">Girls</option><option value="coed">Co-ed</option>
              </select>
            </div>
            <Field label="City" icon={<MdLocationCity />} type="text" placeholder="e.g. Indore" value={f.city} onChange={set("city")} />
            <div><label className="ah-lab">State</label>
              <select className="ah-inp" value={f.state} onChange={set("state")}>
                <option value="">Select state</option>
                {["Andhra Pradesh","Arunachal Pradesh","Assam","Bihar","Chhattisgarh","Goa","Gujarat","Haryana","Himachal Pradesh","Jharkhand","Karnataka","Kerala","Madhya Pradesh","Maharashtra","Manipur","Meghalaya","Mizoram","Nagaland","Odisha","Punjab","Rajasthan","Sikkim","Tamil Nadu","Telangana","Tripura","Uttar Pradesh","Uttarakhand","West Bengal","Andaman and Nicobar Islands","Chandigarh","Dadra and Nagar Haveli and Daman and Diu","Delhi","Jammu and Kashmir","Ladakh","Lakshadweep","Puducherry"].map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div><label className="ah-lab">Full address</label><textarea className="ah-inp" rows={3} placeholder="Building, street, landmark" value={f.address} onChange={set("address")} /></div>
            <p className="ah-h">OPTIONAL</p>
            <Field label="Locality" icon={<MdPlace />} type="text" placeholder="e.g. Vijay Nagar" value={f.locality} onChange={set("locality")} />
            <div className="grid grid-cols-2 gap-3">
              
              <div className="col-span-2"><label className="ah-lab">Pincode</label><input className="ah-inp" inputMode="numeric" maxLength={6} placeholder="6 digits" value={f.pincode} onChange={num("pincode")} /></div>
            </div>
            <Field label="Google Maps link" icon={<MdLink />} type="url" placeholder="https://maps.google.com/..." value={f.mapLink} onChange={set("mapLink")} />
            <div className="grid grid-cols-2 gap-3">
              <div><label className="ah-lab">Hostel phone</label><input className="ah-inp" inputMode="numeric" maxLength={10} placeholder="10 digits" value={f.contactPhone} onChange={num("contactPhone")} /></div>
              <div><label className="ah-lab">Hostel email</label><input className="ah-inp" type="email" placeholder="hostel@example.com" value={f.contactEmail} onChange={set("contactEmail")} /></div>
            </div>
            <div><label className="ah-lab">About your hostel</label><textarea className="ah-inp" rows={3} placeholder="Rules, nearby colleges, what makes it special..." value={f.description} onChange={set("description")} /></div>
            <div>
              <label className="ah-lab">Facilities</label>
              <div className="ah-chips">
                {FACILITIES.map((n) => <button type="button" key={n} className={"ah-chip" + (facs.includes(n) ? " on" : "")} onClick={() => toggle(n)}>{n}</button>)}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="ah-lab">Rent from (per month)</label><input className="ah-inp" inputMode="numeric" placeholder="e.g. 4000" value={f.rentMin} onChange={num("rentMin")} /></div>
              <div><label className="ah-lab">Rent up to</label><input className="ah-inp" inputMode="numeric" placeholder="e.g. 9000" value={f.rentMax} onChange={num("rentMax")} /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="ah-lab">Started in (year)</label><input className="ah-inp" inputMode="numeric" maxLength={4} placeholder="e.g. 2018" value={f.foundedYear} onChange={num("foundedYear")} /></div>
              <div><label className="ah-lab">Total floors</label><input className="ah-inp" inputMode="numeric" placeholder="e.g. 4" value={f.totalFloors} onChange={num("totalFloors")} /></div>
              <div><label className="ah-lab">Approx. rooms</label><input className="ah-inp" inputMode="numeric" placeholder="e.g. 30" value={f.estimatedRooms} onChange={num("estimatedRooms")} /></div>
              <div><label className="ah-lab">Approx. beds</label><input className="ah-inp" inputMode="numeric" placeholder="e.g. 90" value={f.estimatedBeds} onChange={num("estimatedBeds")} /></div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="ah-pane space-y-4" key="s2">
            <div>
              <label className="ah-lab">ID type</label>
              <select className="ah-inp" value={f.idType} onChange={set("idType")}>
                <option value="aadhar">Aadhar (12 digits)</option><option value="pan">PAN</option>
                <option value="voter">Voter ID</option><option value="driving">Driving licence</option>
              </select>
            </div>
            <Field label="ID number" icon={<MdBadge />} type="text" placeholder="As printed on your ID" value={f.idNumber} onChange={set("idNumber")} />
            <FilePick label="Photo of your ID (required)" file={files.idImage} onPick={pick("idImage")} hint={"JPG, PNG or WebP, up to " + MAX_MB + " MB."} />
            <p className="ah-h">OPTIONAL (helps us approve faster)</p>
            <Field label="PAN number" icon={<MdBadge />} type="text" placeholder="ABCDE1234F" value={f.panNumber} onChange={set("panNumber")} />
            <Field label="GST number" icon={<MdBadge />} type="text" placeholder="15 characters, if you have one" value={f.gstNumber} onChange={set("gstNumber")} />
            <Field label="Hostel registration number" icon={<MdBadge />} type="text" placeholder="Municipal or society registration" value={f.registrationNumber} onChange={set("registrationNumber")} />
            <div>
              <label className="ah-lab">Ownership or rent proof</label>
              <select className="ah-inp" value={f.proofType} onChange={set("proofType")}>
                <option value="">Choose a document</option>
                <option value="Electricity bill">Electricity bill</option>
                <option value="Rent agreement">Rent agreement</option>
                <option value="Property tax receipt">Property tax receipt</option>
                <option value="Registration certificate">Registration certificate</option>
              </select>
            </div>
            <FilePick label="Proof photo" file={files.proofImage} onPick={pick("proofImage")} />
          </div>
        )}

        {step === 3 && (
          <div className="ah-pane space-y-4" key="s3">
            <div className="ah-sum">
              <p className="ah-h" style={{ marginTop: 0 }}>YOU</p>
              <p><b>{f.ownerName}</b> | {f.ownerEmail} | {dg(f.ownerPhone)}</p>
              {f.ownerAltPhone && <p>Alternate: {dg(f.ownerAltPhone)}</p>}
            </div>
            <div className="ah-sum">
              <p className="ah-h" style={{ marginTop: 0 }}>HOSTEL</p>
              <p><b>{f.hostelName}</b> ({f.type === "coed" ? "Co-ed" : f.type === "boys" ? "Boys" : "Girls"})</p>
              <p>{f.address}, {f.locality ? f.locality + ", " : ""}{f.city}{f.pincode ? " - " + f.pincode : ""}</p>
              {facs.length > 0 && <p>Facilities: {facs.join(", ")}</p>}
              {(f.rentMin || f.rentMax) && <p>Rent: {f.rentMin || "?"} to {f.rentMax || "?"} per month</p>}
            </div>
            <div className="ah-sum">
              <p className="ah-h" style={{ marginTop: 0 }}>VERIFICATION</p>
              <p>{ID_LABEL[f.idType]}: <b>{f.idNumber.toUpperCase()}</b></p>
              <p>ID photo: {files.idImage ? files.idImage.name : "missing"}</p>
              {files.proofImage && <p>Proof: {files.proofImage.name}</p>}
            </div>
            <label style={{ display: "flex", gap: 10, alignItems: "flex-start", fontSize: 13, color: "#33413c", cursor: "pointer" }}>
              <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} style={{ marginTop: 3, width: 18, height: 18 }} />
              <span>I confirm that all the details and documents are true and belong to me, and I agree to HostelCloud's terms for hostel owners.</span>
            </label>
          </div>
        )}

        <div style={{ display: "flex", gap: 10, paddingTop: 6 }}>
          {step > 0 && (
            <button type="button" className="ah-btn" onClick={back} style={{ background: "#fff", color: "#0F1F1C", border: "1.5px solid #dfe5dc" }}><MdArrowBack /> Back</button>
          )}
          {step < 3 ? (
            <button type="submit" className="ah-btn" style={{ flex: 1, background: "#0F1F1C", color: "#fff" }}>Next <MdArrowForward /></button>
          ) : (
            <button type="submit" className="ah-btn" disabled={loading || !agree} style={{ flex: 1, background: "#7DF9C1", color: "#0F1F1C" }}>
              {loading ? <span className="w-5 h-5 border-2 border-[#0F1F1C]/30 border-t-[#0F1F1C] rounded-full animate-spin" /> : "Submit application"}
            </button>
          )}
        </div>
      </form>
    </AuthShell>
  );
}

