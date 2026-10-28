import { useState } from "react";
import { Link } from "react-router-dom";
import AuthShell, { Field } from "../components/auth/AuthShell";
import {
  MdEmail, MdLock, MdPin, MdVisibility, MdVisibilityOff, MdArrowForward,
  MdErrorOutline, MdCheckCircle, MdMarkEmailRead,
} from "react-icons/md";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

const ForgotPassword = () => {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [shake, setShake] = useState(0);

  const fail = (m) => { setError(m); setShake((n) => n + 1); };

  const post = async (path, body) => {
    const res = await fetch(`${API}/api/auth/${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Something went wrong");
    return data;
  };

  const sendCode = async (e) => {
    e && e.preventDefault();
    setError(""); setInfo("");
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return fail("Please enter a valid email address");
    setLoading(true);
    try {
      const d = await post("forgot-password", { email: email.trim() });
      setInfo(d.message);
      setStep(2);
    } catch (err) { fail(err.message); }
    setLoading(false);
  };

  const reset = async (e) => {
    e.preventDefault();
    setError(""); setInfo("");
    if (code.length !== 6) return fail("Enter the 6 digit code from your email");
    if (pw.length < 6) return fail("Password must be at least 6 characters");
    if (pw !== pw2) return fail("Passwords do not match");
    setLoading(true);
    try {
      await post("reset-password", { email: email.trim(), code, newPassword: pw });
      setStep(3);
    } catch (err) { fail(err.message); }
    setLoading(false);
  };

  const eye = (
    <button type="button" onClick={() => setShow((s) => !s)} className="p-1.5 text-gray-400 hover:text-[#0F1F1C] text-xl" aria-label="Show or hide password">
      {show ? <MdVisibilityOff /> : <MdVisibility />}
    </button>
  );

  return (
    <AuthShell
      title={step === 3 ? "All set!" : "Forgot password?"}
      subtitle={step === 3 ? "Your password has been changed." : "No stress. We will email you a code to set a new one."}
      footer={<>Remembered it? <Link to="/login" className="font-bold text-[#0F8A5F] hover:underline">Back to login</Link></>}
    >
      {error && (
        <div key={shake} className="hcA-shake flex items-start gap-2 bg-red-50 border border-red-200 text-red-600 text-sm rounded-2xl px-4 py-3 mb-4">
          <MdErrorOutline className="text-lg mt-0.5 flex-shrink-0" /> <span>{error}</span>
        </div>
      )}

      {step === 1 && (
        <form onSubmit={sendCode} className="space-y-4">
          <Field label="Your registered email" icon={<MdEmail />} type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
          <button type="submit" disabled={loading} className="hcA-btn w-full bg-[#0F1F1C] hover:bg-[#16302B] text-white font-bold py-4 rounded-full flex items-center justify-center gap-2 shadow-lg shadow-[#0F1F1C]/20 transition-all hover:-translate-y-0.5 disabled:opacity-60">
            {loading ? <span className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" /> : <>Send reset code <MdArrowForward className="text-lg" /></>}
          </button>
        </form>
      )}

      {step === 2 && (
        <form onSubmit={reset} className="space-y-4">
          <div className="flex items-start gap-2 bg-[#7DF9C1]/30 text-[#0F5C3F] text-sm font-semibold rounded-2xl px-4 py-3">
            <MdMarkEmailRead className="text-xl mt-0.5 flex-shrink-0" /> <span>{info || "Check your email for the code."}</span>
          </div>
          <Field label="6 digit code" icon={<MdPin />} type="text" inputMode="numeric" maxLength={6} placeholder="------" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} />
          <Field label="New password" icon={<MdLock />} type={show ? "text" : "password"} autoComplete="new-password" placeholder="At least 6 characters" value={pw} onChange={(e) => setPw(e.target.value)} right={eye} />
          <Field label="Confirm new password" icon={<MdLock />} type={show ? "text" : "password"} autoComplete="new-password" placeholder="Type it again" value={pw2} onChange={(e) => setPw2(e.target.value)} />
          <button type="submit" disabled={loading} className="hcA-btn w-full bg-[#0F1F1C] hover:bg-[#16302B] text-white font-bold py-4 rounded-full flex items-center justify-center gap-2 shadow-lg shadow-[#0F1F1C]/20 transition-all hover:-translate-y-0.5 disabled:opacity-60">
            {loading ? <span className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" /> : <>Change password <MdArrowForward className="text-lg" /></>}
          </button>
          <button type="button" onClick={() => sendCode()} disabled={loading} className="w-full text-sm font-bold text-gray-500 hover:text-[#0F1F1C]">
            Did not get the code? Send again
          </button>
        </form>
      )}

      {step === 3 && (
        <div className="text-center py-4">
          <div className="w-20 h-20 rounded-full bg-[#7DF9C1] text-[#0F1F1C] flex items-center justify-center text-5xl mx-auto mb-5 hcA-float">
            <MdCheckCircle />
          </div>
          <Link to="/login" className="hcA-btn inline-flex items-center gap-2 bg-[#0F1F1C] text-white font-bold px-8 py-4 rounded-full shadow-lg hover:-translate-y-0.5 transition-all">
            Go to login <MdArrowForward className="text-lg" />
          </Link>
        </div>
      )}
    </AuthShell>
  );
};

export default ForgotPassword;
