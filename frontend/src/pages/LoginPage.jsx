import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import AuthShell, { Field } from "../components/auth/AuthShell";
import GoogleButton from "../components/common/GoogleButton";
import {
  MdEmail, MdLock, MdVisibility, MdVisibilityOff, MdArrowForward,
  MdSchool, MdSupervisorAccount, MdApartment, MdAdminPanelSettings, MdErrorOutline, MdInfoOutline,
} from "react-icons/md";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

const ROLES = [
  { key: "student", label: "Student", icon: <MdSchool /> },
  { key: "warden", label: "Warden", icon: <MdSupervisorAccount /> },
  { key: "hosteladmin", label: "Hostel Admin", icon: <MdApartment /> },
  { key: "admin", label: "Super Admin", icon: <MdAdminPanelSettings /> },
];

const HINT = {
  warden: "Your Hostel Admin creates your warden account.",
  admin: "For the HostelCloud platform owner only.",
};

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const loc = useLocation();
  const expired = new URLSearchParams(loc.search).get("expired") === "1";
  const [role, setRole] = useState("student");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [shake, setShake] = useState(0);

  const roleIndex = ROLES.findIndex((r) => r.key === role);
  const fail = (msg) => { setError(msg); setShake((n) => n + 1); };

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (!identifier.trim() || !password) return fail("Please enter your email or mobile number and password");
    setLoading(true);
    try {
      const res = await fetch(`${API}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: identifier.trim(), password, role }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Login failed");
      login(data.user, data.token);
      navigate(data.user.role === "hosteladmin" ? "/hosteladmin/dashboard" : `/${data.user.role}/dashboard`);
    } catch (err) {
      fail(err.message || "Server error. Please try again.");
    }
    setLoading(false);
  };

  const footer =
    role === "student" ? (
      <div className="grid gap-3">
        <p>New to HostelCloud?</p>
        <Link to="/register" className="hcA-cta main">Create your free account</Link>
      </div>
    ) : role === "hosteladmin" ? (
      <div className="grid gap-3">
        <p>Do not have a Hostel Admin account yet?</p>
        <div className="grid grid-cols-2 gap-3">
          <Link to="/list-your-hostel" className="hcA-cta main">{"\u{1F3E2}"} List your hostel</Link>
          <Link to="/application-status" className="hcA-cta">{"\u{1F4C4}"} Track application</Link>
        </div>
        <p className="text-xs">Already approved? Log in above with the email and password from your application.</p>
      </div>
    ) : (
      <span className="inline-flex items-center gap-1.5"><MdInfoOutline /> {HINT[role]}</span>
    );

  return (
    <AuthShell title="Welcome back" subtitle="Sign in to manage your room, rent and requests." footer={footer}>
      {expired && (
        <div className="flex items-start gap-2 bg-amber-50 border border-amber-200 text-amber-800 text-sm rounded-2xl px-4 py-3 mb-4">
          <MdInfoOutline className="text-lg mt-0.5 flex-shrink-0" /> <span>Your session ended. Please log in again.</span>
        </div>
      )}

      <div className="relative grid grid-cols-4 bg-gray-200/70 rounded-2xl p-1 mb-6">
        <div
          className="absolute top-1 bottom-1 left-1 bg-white rounded-xl shadow transition-transform duration-300 ease-out"
          style={{ width: "calc((100% - 0.5rem) / 4)", transform: `translateX(${roleIndex * 100}%)` }}
        />
        {ROLES.map((r) => (
          <button
            key={r.key}
            type="button"
            onClick={() => { setRole(r.key); setError(""); }}
            className={`relative z-10 flex flex-col items-center justify-center gap-1 py-2.5 text-[12px] font-bold rounded-xl transition-colors ${role === r.key ? "text-[#0F1F1C]" : "text-gray-500 hover:text-gray-700"}`}
          >
            <span className="text-lg">{r.icon}</span>
            <span className="leading-tight text-center whitespace-nowrap">{r.label}</span>
          </button>
        ))}
      </div>

      <form onSubmit={submit} className="space-y-4">
        {error && (
          <div key={shake} className="hcA-shake flex items-start gap-2 bg-red-50 border border-red-200 text-red-600 text-sm rounded-2xl px-4 py-3">
            <MdErrorOutline className="text-lg mt-0.5 flex-shrink-0" /> <span>{error}</span>
          </div>
        )}
        <Field label="Email or mobile number" icon={<MdEmail />} type="text" autoComplete="username" placeholder="you@example.com or 10 digit mobile" value={identifier} onChange={(e) => setIdentifier(e.target.value)} />
        <Field
          label="Password" icon={<MdLock />} type={show ? "text" : "password"} autoComplete="current-password" placeholder="Enter your password"
          value={password} onChange={(e) => setPassword(e.target.value)}
          right={<button type="button" onClick={() => setShow((s) => !s)} className="p-1.5 text-gray-400 hover:text-[#0F1F1C] text-xl" aria-label="Show or hide password">{show ? <MdVisibilityOff /> : <MdVisibility />}</button>}
        />
        <button
          type="submit"
          disabled={loading}
          className="hcA-btn w-full bg-[#0F3D2E] hover:bg-[#145440] text-white font-bold py-4 rounded-full flex items-center justify-center gap-2 shadow-lg shadow-[#0F3D2E]/25 transition-all hover:-translate-y-0.5 disabled:opacity-60 disabled:hover:translate-y-0"
        >
          {loading ? <span className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" /> : <>Sign in as {ROLES[roleIndex].label} <MdArrowForward className="text-lg" /></>}
        </button>
      </form>
      <div className="text-center mt-4"><Link to="/forgot-password" className="text-sm font-bold text-[#0F8A5F] hover:underline">Forgot password?</Link></div>

      {role === "student" && (
        <div className="mt-5">
          <div className="flex items-center gap-3 mb-4">
            <div className="flex-1 h-px bg-gray-200" /><span className="text-xs font-bold text-gray-400 tracking-widest">OR</span><div className="flex-1 h-px bg-gray-200" />
          </div>
          <GoogleButton />
        </div>
      )}
    </AuthShell>
  );
};

export default LoginPage;
