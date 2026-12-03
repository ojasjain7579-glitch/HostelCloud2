import { Component, useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
const HA_BLOCKED = ["/warden/manage-rooms", "/warden/booking-requests", "/warden/room-allotment", "/warden/visitors", "/warden/moments", "/warden/leave", "/warden/mess", "/warden/dashboard"];
import { useAuth } from "../../context/AuthContext";
import EmailGate from "./EmailGate";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

// If a page crashes, show a message instead of a blank white screen
class Boundary extends Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(err) {
    console.error("Page crashed:", err);
  }
  render() {
    if (this.state.failed) {
      return (
        <div className="min-h-screen bg-[#F5F7F2] flex items-center justify-center p-6">
          <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-8 max-w-sm text-center">
            <p className="text-2xl font-extrabold text-[#0F1F1C]">Something went wrong</p>
            <p className="text-sm text-gray-500 mt-2">This page could not load. Please reload and try again.</p>
            <button onClick={() => window.location.reload()} className="mt-5 bg-[#0F1F1C] text-white font-bold px-6 py-3 rounded-full">
              Reload page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const Loader = () => (
  <div className="min-h-screen bg-[#F5F7F2] flex items-center justify-center">
    <div className="w-10 h-10 border-4 border-[#7DF9C1]/40 border-t-[#0F1F1C] rounded-full animate-spin" />
  </div>
);

function ProtectedRoute({ role, children }) {
  const loc = useLocation();
  const { user, token, loading, updateUser } = useAuth();
  const needsCheck = !!user && user.role === "student" && user.isVerified !== true;
  const [checked, setChecked] = useState(false);

  // Ask the server for the real verified status before showing the gate
  useEffect(() => {
    if (!needsCheck || checked) return;
    fetch(`${API}/api/auth/me`, { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((fresh) => { if (fresh) updateUser(fresh); })
      .catch(() => {})
      .finally(() => setChecked(true));
  }, [needsCheck, checked, token]);

  if (loading) return <Loader />;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === "hosteladmin" && HA_BLOCKED.some((p) => loc.pathname.startsWith(p))) return <Navigate to="/hosteladmin/dashboard" replace />;
  const home = user.role;
  const allowed = !role || user.role === role || (user.role === "hosteladmin" && role === "warden");
  if (!allowed) return <Navigate to={`/${home}/dashboard`} replace />;

  if (needsCheck) {
    if (!checked) return <Loader />;
    return <EmailGate />;
  }

  return <Boundary>{children}</Boundary>;
}

export default ProtectedRoute;
