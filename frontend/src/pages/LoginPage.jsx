import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import AuthShell, { Field } from "../components/auth/AuthShell";
import GoogleButton from "../components/common/GoogleButton";
import {
  MdEmail, MdLock, MdVisibility, MdVisibilityOff, MdArrowForward,
  MdSchool, MdSupervisorAccount, MdAdminPanelSettings, MdErrorOutline, MdInfoOutline,
} from "react-icons/md";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

const ROLES = [
  { key: "student", label: "Student", icon: <MdSchool /> },
  { key: "warden", label: "Warden", icon: <MdSupervisorAccount /> },
  { key: "admin", label: "Admin", icon: <MdAdminPanelSettings /> },
];

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [role, setRole] = useState("student");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [shake, setShake] = useState(0);

  const roleIndex = ROLES.findIndex((r) => r.key === role);

  const fail = (msg) => {
    setError(msg);
    setShake((n) => n + 1);
  };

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
      navigate(`/${data.user.role}/dashboard`);
    } catch (err) {
      fail(err.message || "Server error. Please try again.");
    }
    setLoading(false);
  };

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to manage your room, rent and requests."
      footer={
        role === "student" ? (
          <>New to HostelCloud? <Link to="/register" className="font-bold text-[#0F8A5F] hover:underline">Create your free account</Link></>
        ) : (
          <span className="inline-flex items-center gap-1.5"><MdInfoOutline /> Warden and admin accounts are created by the hostel admin.</span>
        )
      }
    >
      {/* Role tabs */}
      <div className="relative grid grid-cols-3 bg-gray-200/70 rounded-2xl p-1 mb-6">
        <div
          className="absolute top-1 bottom-1 left-1 bg-white rounded-xl shadow transition-transform duration-300 ease-out"
          style={{ width: "calc((100% - 0.5rem) / 3)", transform: `translateX(${roleIndex * 100}%)` }}
        />
        {ROLES.map((r) => (
          <button
            key={r.key}
            type="button"
            onClick={() => { setRole(r.key); setError(""); }}
            className={`relative z-10 flex items-center justify-center gap-1.5 py-2.5 text-sm font-bold rounded-xl transition-colors ${
              role === r.key ? "text-[#0F1F1C]" : "text-gray-500 hover:text-gray-700"
            }`}
          >
            <span className="text-lg">{r.icon}</span> {r.label}
          </button>
        ))}
      </div>

      <form onSubmit={submit} className="space-y-4">
        {error && (
          <div key={shake} className="hcA-shake flex items-start gap-2 bg-red-50 border border-red-200 text-red-600 text-sm rounded-2xl px-4 py-3">
            <MdErrorOutline className="text-lg mt-0.5 flex-shrink-0" /> <span>{error}</span>
          </div>
        )}

        <Field
          label="Email or mobile number"
          icon={<MdEmail />}
          type="text"
          autoComplete="username"
          placeholder="you@example.com or 10 digit mobile"
          value={identifier}
          onChange={(e) => setIdentifier(e.target.value)}
        />

        <Field
          label="Password"
          icon={<MdLock />}
          type={show ? "text" : "password"}
          autoComplete="current-password"
          placeholder="Enter your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          right={
            <button type="button" onClick={() => setShow((s) => !s)} className="p-1.5 text-gray-400 hover:text-[#0F1F1C] text-xl" aria-label="Show or hide password">
              {show ? <MdVisibilityOff /> : <MdVisibility />}
            </button>
          }
        />

        <button
          type="submit"
          disabled={loading}
          className="hcA-btn w-full bg-[#0F1F1C] hover:bg-[#16302B] text-white font-bold py-4 rounded-full flex items-center justify-center gap-2 shadow-lg shadow-[#0F1F1C]/20 transition-all hover:-translate-y-0.5 disabled:opacity-60 disabled:hover:translate-y-0"
        >
          {loading ? (
            <span className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
          ) : (
            <>Sign in as {ROLES[roleIndex].label} <MdArrowForward className="text-lg" /></>
          )}
        </button>
      </form>
      <div className="text-center mt-5"><Link to="/forgot-password" className="text-sm font-bold text-[#0F8A5F] hover:underline">Forgot password?</Link></div>

      {role === "student" && (
        <div className="mt-6">
          <div className="flex items-center gap-3 mb-5">
            <div className="flex-1 h-px bg-gray-200" />
            <span className="text-xs font-bold text-gray-400 tracking-widest">OR</span>
            <div className="flex-1 h-px bg-gray-200" />
          </div>
          <GoogleButton />
        </div>
      )}
    </AuthShell>
  );
};

export default LoginPage;
