import { useState } from "react";
import { MdMarkEmailRead, MdSend, MdLogout } from "react-icons/md";
import { useAuth } from "../../context/AuthContext";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

const EmailGate = () => {
  const { user, token, updateUser, logout } = useAuth();
  const [sent, setSent] = useState(false);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const call = async (path, body) => {
    const res = await fetch(`${API}/api/auth/${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Something went wrong");
    return data;
  };

  const send = async () => {
    setBusy(true); setErr(""); setMsg("");
    try {
      const d = await call("send-otp", { type: "email" });
      setSent(true);
      setMsg(d.message);
    } catch (e) { setErr(e.message); }
    setBusy(false);
  };

  const verify = async () => {
    setBusy(true); setErr("");
    try {
      await call("verify-otp", { type: "email", code });
      updateUser({ emailVerified: true, isVerified: true });
    } catch (e) { setErr(e.message); }
    setBusy(false);
  };

  return (
    <div className="min-h-screen bg-[#0F1F1C] flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-8 text-center hc-pop-in">
        <div className="w-16 h-16 rounded-2xl bg-[#7DF9C1] text-[#0F1F1C] flex items-center justify-center text-4xl mx-auto mb-4 hc-float">
          <MdMarkEmailRead />
        </div>
        <h2 className="text-2xl font-extrabold text-[#0F1F1C]">Verify your email</h2>
        <p className="text-sm text-gray-500 mt-2">
          To use HostelCloud, confirm that this email is yours: <span className="font-bold text-[#0F1F1C]">{user?.email}</span>
        </p>

        {err && <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl px-4 py-3 mt-4">{err}</div>}
        {msg && !err && <div className="bg-[#7DF9C1]/30 text-[#0F5C3F] text-sm font-semibold rounded-xl px-4 py-3 mt-4">{msg}</div>}

        <button onClick={send} disabled={busy} className="btn-primary w-full mt-5 flex items-center justify-center gap-2">
          <MdSend /> {sent ? "Resend code" : "Send code to my email"}
        </button>

        {sent && (
          <div className="flex gap-2 mt-4">
            <input
              className="input-field text-center tracking-[0.4em] font-bold"
              inputMode="numeric"
              maxLength={6}
              placeholder="------"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
            />
            <button onClick={verify} disabled={busy || code.length !== 6} className="btn-accent text-sm px-6 py-2 disabled:opacity-60">Verify</button>
          </div>
        )}

        <button onClick={logout} className="mt-6 inline-flex items-center gap-1.5 text-sm text-gray-400 hover:text-gray-600">
          <MdLogout /> Log out
        </button>
      </div>
    </div>
  );
};

export default EmailGate;
