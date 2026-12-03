import { useState } from "react";
import { Link } from "react-router-dom";
import Layout from "../../components/common/Layout";
import { useAuth } from "../../context/AuthContext";
import { PremCss, Hero, useApi } from "../../components/ui/Premium";

const FACILITIES = ["WiFi", "Mess / Food", "Laundry", "CCTV", "Parking", "Study Room", "AC Rooms", "Power Backup", "Hot Water", "RO Water", "Gym", "Housekeeping", "Lift", "Common TV"];
const EMPTY = { hostelName: "", type: "coed", city: "", locality: "", state: "", pincode: "", address: "", mapLink: "", contactPhone: "", contactEmail: "", description: "", rentMin: "", rentMax: "", foundedYear: "", totalFloors: "", estimatedRooms: "", estimatedBeds: "", registrationNumber: "", proofType: "" };
const NUM = ["pincode", "contactPhone", "rentMin", "rentMax", "foundedYear", "totalFloors", "estimatedRooms", "estimatedBeds"];

export default function AddHostel() {
  const { token } = useAuth();
  const api = useApi(token);
  const [f, setF] = useState(EMPTY);
  const [facs, setFacs] = useState([]);
  const [proof, setProof] = useState(null);
  const [agree, setAgree] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [done, setDone] = useState(false);

  const set = (k) => (e) => setF({ ...f, [k]: NUM.includes(k) ? e.target.value.replace(/\D/g, "") : e.target.value });
  const tog = (n) => setFacs((l) => (l.includes(n) ? l.filter((x) => x !== n) : [...l, n]));

  const submit = async () => {
    setErr("");
    if (!f.hostelName.trim() || !f.city.trim() || !f.address.trim()) return setErr("Hostel name, city and full address are required");
    if (!agree) return setErr("Please confirm the details and accept the terms");
    const fd = new FormData();
    Object.keys(f).forEach((k) => fd.append(k, f[k]));
    fd.append("facilities", facs.join(","));
    fd.append("agreedToTerms", "true");
    if (proof) fd.append("proofImage", proof);
    setBusy(true);
    const r = await api("/api/hostel-admin/apply-additional", "POST", fd);
    setBusy(false);
    if (r.ok) setDone(true); else setErr(r.data.message || "Could not submit");
  };

  const inp = (k, label, ph) => <div><label className="pm-lab">{label}</label><input className="pm-inp" placeholder={ph || ""} value={f[k]} onChange={set(k)} /></div>;

  return (
    <Layout title="Add another hostel">
      <PremCss />
      <div className="pm-wrap space-y-6">
        <Hero kicker="Hostel Admin" title="Add another hostel" sub="Your identity and KYC are reused from your first application. We only need the new hostel details. It goes live after Super Admin approval." />
        {done ? (
          <div className="pm-card" style={{ textAlign: "center", padding: 36, animation: "none" }}>
            <div style={{ fontSize: 56 }}>{"\u{1F389}"}</div>
            <p style={{ fontWeight: 800, fontSize: 18, marginTop: 8 }}>Application sent</p>
            <p style={{ fontSize: 14, color: "#4a5a52", marginTop: 6 }}>You will find the new hostel under My Hostel once it is approved.</p>
            <Link to="/hosteladmin/my-hostel" className="pm-btn" style={{ background: "#0F1F1C", color: "#fff", marginTop: 16 }}>Back to My Hostel</Link>
          </div>
        ) : (
          <div className="pm-card" style={{ animation: "none" }}>
            {err && <div className="pm-err" style={{ marginBottom: 12 }}>{err}</div>}
            <div style={{ display: "grid", gap: 12, gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))" }}>
              {inp("hostelName", "Hostel name *", "e.g. Sunrise Girls Hostel")}
              <div><label className="pm-lab">Type</label><select className="pm-inp" value={f.type} onChange={set("type")}><option value="boys">Boys</option><option value="girls">Girls</option><option value="coed">Co-ed</option></select></div>
              {inp("city", "City *")}{inp("locality", "Locality")}{inp("state", "State")}{inp("pincode", "Pincode", "6 digits")}
              {inp("mapLink", "Google Maps link", "https://...")}{inp("contactPhone", "Hostel phone", "10 digits")}{inp("contactEmail", "Hostel email")}
              {inp("rentMin", "Rent from (per month)")}{inp("rentMax", "Rent up to")}{inp("foundedYear", "Started in (year)")}
              {inp("totalFloors", "Total floors")}{inp("estimatedRooms", "Approx. rooms")}{inp("estimatedBeds", "Approx. beds")}
              {inp("registrationNumber", "Registration number")}
            </div>
            <div style={{ marginTop: 12 }}><label className="pm-lab">Full address *</label><textarea className="pm-inp" rows={3} value={f.address} onChange={set("address")} /></div>
            <div style={{ marginTop: 12 }}><label className="pm-lab">About the hostel</label><textarea className="pm-inp" rows={3} value={f.description} onChange={set("description")} /></div>
            <label className="pm-lab" style={{ marginTop: 12 }}>Facilities</label>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>{FACILITIES.map((n) => <button type="button" key={n} className={"pm-chip" + (facs.includes(n) ? " on" : "")} onClick={() => tog(n)}>{n}</button>)}</div>
            <div style={{ display: "grid", gap: 12, gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))", marginTop: 12 }}>
              <div><label className="pm-lab">Ownership or rent proof</label>
                <select className="pm-inp" value={f.proofType} onChange={set("proofType")}><option value="">Choose a document</option><option>Electricity bill</option><option>Rent agreement</option><option>Property tax receipt</option><option>Registration certificate</option></select></div>
              <div><label className="pm-lab">Proof photo (JPG, PNG, WebP, up to 3 MB)</label><input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setProof((e.target.files && e.target.files[0]) || null)} /></div>
            </div>
            <label style={{ display: "flex", gap: 10, alignItems: "flex-start", fontSize: 13, marginTop: 16, cursor: "pointer" }}>
              <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} style={{ marginTop: 3, width: 18, height: 18 }} />
              <span>I confirm that all the details are true, and I agree to HostelCloud terms for hostel owners.</span>
            </label>
            <button className="pm-btn" disabled={busy || !agree} onClick={submit} style={{ background: "#7DF9C1", color: "#0F1F1C", marginTop: 16 }}>{busy ? "Submitting..." : "Submit application"}</button>
          </div>
        )}
      </div>
    </Layout>
  );
}
