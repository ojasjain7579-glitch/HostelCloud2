import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";

export const API = import.meta.env.VITE_API_URL || "http://localhost:5000";
export const money = (n) => "\u20B9" + Number(n || 0).toLocaleString("en-IN");
export const hostelName = (h) => (h && typeof h === "object" && h.name) || "Unassigned";
export const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "-";

export function useAdminGet(path) {
  const { token } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError("");
    fetch(`${API}${path}`, { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" })
      .then(async (r) => {
        const d = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(d.message || "Could not load data");
        return d;
      })
      .then((d) => { if (alive) setData(d); })
      .catch((e) => { if (alive) setError(e.message || "Could not load data"); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [path, token, tick]);

  return { data, loading, error, reload: () => setTick((n) => n + 1) };
}

export function HostelSelect({ value, onChange }) {
  const [hostels, setHostels] = useState([]);
  useEffect(() => {
    fetch(`${API}/api/hostels`)
      .then((r) => (r.ok ? r.json() : []))
      .then((d) => setHostels(Array.isArray(d) ? d : []))
      .catch(() => {});
  }, []);
  return (
    <div className="w-full sm:w-56">
      <select value={value} onChange={(e) => onChange(e.target.value)} className="input-field text-sm">
        <option value="">All hostels</option>
        {hostels.map((h) => (
          <option key={h._id} value={h._id}>{h.name}</option>
        ))}
      </select>
    </div>
  );
}

export const Loading = ({ text = "Loading..." }) => (
  <div className="text-center py-16 text-gray-400">
    <div className="w-10 h-10 border-4 border-[#7DF9C1]/40 border-t-[#0F1F1C] rounded-full animate-spin mx-auto mb-3" />
    {text}
  </div>
);

export const ErrorBox = ({ msg }) =>
  msg ? <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl px-4 py-3">{msg}</div> : null;

export const Empty = ({ icon, title, text }) => (
  <div className="card text-center py-14">
    <div className="text-6xl text-gray-200 mx-auto mb-3 hc-float flex justify-center">{icon}</div>
    <p className="font-bold text-[#0F1F1C] text-lg mb-1">{title}</p>
    <p className="text-gray-400 text-sm">{text}</p>
  </div>
);

const TONES = {
  mint: "bg-[#7DF9C1] text-[#0F1F1C]",
  dark: "bg-[#0F1F1C] text-white",
  yellow: "bg-[#FFC93C] text-[#0F1F1C]",
  coral: "bg-[#FF6A3D] text-white",
  white: "bg-white text-[#0F1F1C]",
};
export const Stat = ({ label, value, tone = "white", icon, i = 0 }) => (
  <div
    style={{ animationDelay: `${i * 60}ms` }}
    className={`hc-pop-in stat-pop rounded-2xl p-4 border border-black/5 ${TONES[tone] || TONES.white}`}
  >
    <div className="flex items-center gap-1.5 opacity-80 text-xs font-semibold">{icon}{label}</div>
    <p className="text-2xl md:text-3xl font-extrabold mt-1 break-words">{value}</p>
  </div>
);

const CHIP = {
  mint: "bg-[#7DF9C1]/40 text-[#0F5C3F]",
  yellow: "bg-[#FFC93C]/20 text-[#8a6400]",
  coral: "bg-[#FF6A3D]/15 text-[#C2410C]",
  gray: "bg-gray-100 text-gray-600",
  dark: "bg-[#0F1F1C] text-[#7DF9C1]",
};
export const Chip = ({ tone = "gray", children }) => (
  <span className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full ${CHIP[tone] || CHIP.gray}`}>
    {children}
  </span>
);

export const AdminBanner = ({ icon, title, sub, tag, right }) => (
  <div className="rounded-2xl p-6 relative overflow-hidden hc-pop-in" style={{ background: "radial-gradient(420px 200px at 92% 0%,rgba(255,122,69,.32),transparent 65%),linear-gradient(135deg,#0E1B2C,#16283F)", boxShadow: "0 24px 50px -30px rgba(14,27,44,.8)" }}>
    <div className="absolute -right-6 -top-6 w-32 h-32 rounded-full bg-[#FF7A45]/15" />
    <div className="absolute right-28 -bottom-10 w-24 h-24 rounded-full bg-[#FFB020]/15 hc-float" />
    <div className="flex items-center justify-between gap-4 flex-wrap relative">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#FF7A45] to-[#FFB020] text-[#2B1300] flex items-center justify-center text-2xl hc-float">{icon}</div>
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-white text-xl font-bold">{title}</h2>
            {tag && (
              <span className="text-[10px] font-extrabold bg-[#FFC93C] text-[#0F1F1C] px-2.5 py-1 rounded-full -rotate-2 uppercase tracking-wide">
                {tag}
              </span>
            )}
          </div>
          <p className="text-white/50 text-sm">{sub}</p>
        </div>
      </div>
      {right}
    </div>
  </div>
);

export const Pills = ({ options, value, onChange }) => (
  <div className="flex flex-wrap gap-2">
    {options.map((o) => (
      <button
        key={o}
        onClick={() => onChange(o)}
        className={`px-4 py-1.5 rounded-full text-sm font-semibold capitalize transition-all ${
          value === o ? "bg-[#0F1F1C] text-white scale-105" : "bg-white border border-gray-200 text-gray-600 hover:bg-[#7DF9C1]/20"
        }`}
      >
        {o}
      </button>
    ))}
  </div>
);
