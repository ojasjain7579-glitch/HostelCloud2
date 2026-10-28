import { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import AuthShell, { Field } from "../components/auth/AuthShell";
import GoogleButton from "../components/common/GoogleButton";
import {
  MdPerson, MdEmail, MdPhone, MdLock, MdVisibility, MdVisibilityOff,
  MdArrowForward, MdErrorOutline, MdCheckCircle, MdApartment,
} from "react-icons/md";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

const strength = (p) => {
  let s = 0;
  if (p.length >= 6) s++;
  if (p.length >= 10) s++;
  if (/[A-Z]/.test(p) && /[a-z]/.test(p)) s++;
  if (/\d/.test(p) && /[^A-Za-z0-9]/.test(p)) s++;
  return s;
};
const STRENGTH_LABEL = ["Too short", "Weak", "Okay", "Good", "Strong"];
const STRENGTH_COLOR = ["bg-gray-200", "bg-[#FF6A3D]", "bg-[#FFC93C]", "bg-[#7DF9C1]", "bg-[#0F8A5F]"];

const RegisterPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", confirm: "" });
  const [searchParams] = useSearchParams();
  const [hostels, setHostels] = useState([]);
  const [hostelId, setHostelId] = useState(searchParams.get("hostel") || "");
  useEffect(() => {
    fetch(`${API}/api/hostels`).then((r) => (r.ok ? r.json() : [])).then((d) => setHostels(Array.isArray(d) ? d : [])).catch(() => {});
  }, []);
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [shake, setShake] = useState(0);
  const [step, setStep] = useState(1);
  const [code, setCode] = useState("");
  const [info, setInfo] = useState("");

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const score = form.password ? strength(form.password) : 0;
  const matches = form.confirm && form.password === form.confirm;

  const fail = (msg) => {
    setError(msg);
    setShake((n) => n + 1);
  };

  const verifyCode = async (e) => {
    e && e.preventDefault();
    setError("");
    if (code.length !== 6) return fail("Enter the 6 digit code from your email");
    setLoading(true);
    try {
      const res = await fetch(`${API}/api/auth/register-verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: form.email.trim(), code }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Verification failed");
      login(data.user, data.token);
      navigate("/student/dashboard");
    } catch (err) {
      fail(err.message || "Server error. Please try again.");
    }
    setLoading(false);
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    const phone = form.phone.replace(/\D/g, "");
    if (!hostelId) return fail("Please choose your hostel");
    if (!form.name.trim()) return fail("Please enter your full name");
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) return fail("Please enter a valid email address");
    if (!/^\d{10}$/.test(phone)) return fail("Mobile number must be exactly 10 digits");
    if (form.password.length < 6) return fail("Password must be at least 6 characters");
    if (form.password !== form.confirm) return fail("Passwords do not match");

    setLoading(true);
    try {
      const res = await fetch(`${API}/api/auth/register-start`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: form.name.trim(), email: form.email.trim(), phone, password: form.password, hostelId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Could not create account");
      setInfo(data.message || "Code sent to your email"); setStep(2);
      
    } catch (err) {
      fail(err.message || "Server error. Please try again.");
    }
    setLoading(false);
  };

  if (step === 2) {
    return (
      <AuthShell
        title="Verify your email"
        subtitle="Your account is created only after you confirm this email."
        footer={<button type="button" onClick={() => { setStep(1); setCode(""); setError(""); }} className="font-bold text-[#0F8A5F] hover:underline">Wrong email? Go back</button>}
      >
        <form onSubmit={verifyCode} className="space-y-4">
          <div className="flex items-start gap-2 bg-[#7DF9C1]/30 text-[#0F5C3F] text-sm font-semibold rounded-2xl px-4 py-3">
            <MdEmail className="text-xl mt-0.5 flex-shrink-0" /> <span>{info || "Check your email for the code."}</span>
          </div>
          {error && (
            <div key={shake} className="hcA-shake flex items-start gap-2 bg-red-50 border border-red-200 text-red-600 text-sm rounded-2xl px-4 py-3">
              <MdErrorOutline className="text-lg mt-0.5 flex-shrink-0" /> <span>{error}</span>
            </div>
          )}
          <Field label="6 digit code" icon={<MdCheckCircle />} type="text" inputMode="numeric" maxLength={6} placeholder="------" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} />
          <button type="submit" disabled={loading || code.length !== 6} className="hcA-btn w-full bg-[#0F1F1C] hover:bg-[#16302B] text-white font-bold py-4 rounded-full flex items-center justify-center gap-2 shadow-lg shadow-[#0F1F1C]/20 transition-all hover:-translate-y-0.5 disabled:opacity-60 disabled:hover:translate-y-0">
            {loading ? <span className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" /> : <>Verify and create account <MdArrowForward className="text-lg" /></>}
          </button>
          <button type="button" onClick={() => submit({ preventDefault() {} })} disabled={loading} className="w-full text-sm font-bold text-gray-500 hover:text-[#0F1F1C]">
            Did not get the code? Send again
          </button>
        </form>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title="Create your account"
      subtitle="Join HostelCloud in under a minute and book your room."
      footer={<>Already have an account? <Link to="/login" className="font-bold text-[#0F8A5F] hover:underline">Sign in</Link></>}
    >
      <div className="mb-5">
        <label className="block text-sm font-bold text-[#0F1F1C] mb-1.5">Your hostel</label>
        <div className="relative">
          <MdApartment className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-xl pointer-events-none" />
          <select
            value={hostelId}
            onChange={(e) => setHostelId(e.target.value)}
            className="w-full bg-white border-2 border-gray-200 rounded-2xl pl-12 pr-4 py-3.5 font-semibold text-[#0F1F1C] focus:outline-none focus:border-[#0F1F1C]"
          >
            <option value="">Choose your hostel</option>
            {hostels.map((h) => (
              <option key={h._id} value={h._id}>{h.name}{h.city ? ` (${h.city})` : ""}</option>
            ))}
          </select>
        </div>
      </div>

      <GoogleButton hostelId={hostelId} />

      <div className="flex items-center gap-3 my-6">
        <div className="flex-1 h-px bg-gray-200" />
        <span className="text-xs font-bold text-gray-400 tracking-widest">OR USE EMAIL</span>
        <div className="flex-1 h-px bg-gray-200" />
      </div>

      <form onSubmit={submit} className="space-y-4">
        {error && (
          <div key={shake} className="hcA-shake flex items-start gap-2 bg-red-50 border border-red-200 text-red-600 text-sm rounded-2xl px-4 py-3">
            <MdErrorOutline className="text-lg mt-0.5 flex-shrink-0" /> <span>{error}</span>
          </div>
        )}

        <Field label="Full name" icon={<MdPerson />} type="text" autoComplete="name" placeholder="Your full name" value={form.name} onChange={set("name")} />
        <Field label="Email" icon={<MdEmail />} type="email" autoComplete="email" placeholder="you@example.com" value={form.email} onChange={set("email")} />
        <Field
          label="Mobile number"
          icon={<MdPhone />}
          type="tel"
          inputMode="numeric"
          maxLength={10}
          autoComplete="tel"
          placeholder="10 digit mobile number"
          value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/\D/g, "") })}
        />

        <div>
          <Field
            label="Password"
            icon={<MdLock />}
            type={show ? "text" : "password"}
            autoComplete="new-password"
            placeholder="At least 6 characters"
            value={form.password}
            onChange={set("password")}
            right={
              <button type="button" onClick={() => setShow((s) => !s)} className="p-1.5 text-gray-400 hover:text-[#0F1F1C] text-xl" aria-label="Show or hide password">
                {show ? <MdVisibilityOff /> : <MdVisibility />}
              </button>
            }
          />
          {form.password && (
            <div className="mt-2">
              <div className="flex gap-1.5">
                {[1, 2, 3, 4].map((n) => (
                  <span key={n} className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${score >= n ? STRENGTH_COLOR[score] : "bg-gray-200"}`} />
                ))}
              </div>
              <p className="text-xs text-gray-400 mt-1">Password strength: <span className="font-bold text-[#0F1F1C]">{STRENGTH_LABEL[score]}</span></p>
            </div>
          )}
        </div>

        <Field
          label="Confirm password"
          icon={<MdLock />}
          type={show ? "text" : "password"}
          autoComplete="new-password"
          placeholder="Type your password again"
          value={form.confirm}
          onChange={set("confirm")}
          right={matches ? <MdCheckCircle className="text-[#0F8A5F] text-xl mr-1.5" /> : null}
        />

        <button
          type="submit"
          disabled={loading}
          className="hcA-btn w-full bg-[#0F1F1C] hover:bg-[#16302B] text-white font-bold py-4 rounded-full flex items-center justify-center gap-2 shadow-lg shadow-[#0F1F1C]/20 transition-all hover:-translate-y-0.5 disabled:opacity-60 disabled:hover:translate-y-0"
        >
          {loading ? (
            <span className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
          ) : (
            <>Create account <MdArrowForward className="text-lg" /></>
          )}
        </button>
      </form>
    </AuthShell>
  );
};

export default RegisterPage;

