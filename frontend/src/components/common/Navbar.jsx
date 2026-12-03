import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  MdMenu, MdNotifications, MdPerson, MdMeetingRoom, MdCurrencyRupee,
  MdReport, MdCampaign, MdPeople, MdApartment,
} from "react-icons/md";
import { useAuth } from "../../context/AuthContext";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";
const ROLE_LABEL = { student: "Student", warden: "Warden", hosteladmin: "Hostel Admin", admin: "Super Admin" };

const typeIcons = {
  room: <MdMeetingRoom className="text-[#0E9F6E]" />,
  payment: <MdCurrencyRupee className="text-[#0E9F6E]" />,
  complaint: <MdReport className="text-[#FFC93C]" />,
  notice: <MdCampaign className="text-[#FF6A3D]" />,
  visitor: <MdPeople className="text-[#FF6A3D]" />,
  general: <MdNotifications className="text-gray-600" />,
};

function Navbar({ title, onMenuClick, dark }) {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const dropdownRef = useRef(null);

  useEffect(() => {
    if (token) fetchNotifications();
    const interval = setInterval(() => { if (token) fetchNotifications(); }, 15000);
    return () => clearInterval(interval);
  }, [token]);

  useEffect(() => {
    const handleClickOutside = (e) => { if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const fetchNotifications = async () => {
    try {
      const res = await fetch(`${API}/api/notifications`, { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
      const data = await res.json();
      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount || 0);
    } catch (err) {}
  };

  const handleMarkAllRead = async () => {
    try {
      await fetch(`${API}/api/notifications/read-all`, { method: "PUT", headers: { Authorization: `Bearer ${token}` } });
      setUnreadCount(0);
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch (err) {}
  };

  const handleNotificationClick = async (n) => {
    if (!n.isRead) {
      try {
        await fetch(`${API}/api/notifications/${n._id}/read`, { method: "PUT", headers: { Authorization: `Bearer ${token}` } });
        setNotifications((prev) => prev.map((x) => (x._id === n._id ? { ...x, isRead: true } : x)));
        setUnreadCount((prev) => Math.max(0, prev - 1));
      } catch (err) {}
    }
    setOpen(false);
    if (n.link) navigate(n.link);
  };

  const timeAgo = (date) => {
    const seconds = Math.floor((new Date() - new Date(date)) / 1000);
    if (seconds < 60) return "Just now";
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  };

  return (
    <header className={`sticky top-0 z-20 backdrop-blur-xl border-b px-4 lg:px-8 py-3.5 flex items-center justify-between ${dark ? "bg-[#07100e]/85 border-white/10" : "bg-white/75 border-gray-200/60"}`}>
      <div className="flex items-center gap-3 min-w-0">
        <button onClick={onMenuClick} className="lg:hidden text-gray-600 hover:text-gray-900 text-2xl" aria-label="Open menu"><MdMenu /></button>
        <div className="min-w-0">
          <h1 className={`text-lg lg:text-xl font-extrabold tracking-tight truncate ${dark ? "text-white" : "text-[#0F1F1C]"}`}>{title}</h1>
          {user?.hostelName && user.role !== "admin" && (
            <p className="hidden sm:flex items-center gap-1 text-xs font-semibold text-[#0F8A5F]"><MdApartment /> {user.hostelName}</p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative" ref={dropdownRef}>
          <button onClick={() => setOpen(!open)} className={`relative w-10 h-10 rounded-full border flex items-center justify-center hover:text-[#0E9F6E] hover:shadow-md transition-all ${dark ? "bg-white/5 border-white/10 text-white/70" : "bg-white border-gray-200 text-gray-500"}`} aria-label="Notifications">
            <MdNotifications className="text-xl" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 bg-[#FF6A3D] rounded-full text-white text-[10px] font-bold flex items-center justify-center animate-pulse">{unreadCount > 9 ? "9+" : unreadCount}</span>
            )}
          </button>

          {open && (
            <div className="hc-pop-in absolute right-0 mt-3 w-80 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden z-50">
              <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
                <p className="font-bold text-gray-800 text-sm">Notifications</p>
                {unreadCount > 0 && <button onClick={handleMarkAllRead} className="text-xs text-[#0E9F6E] font-semibold hover:underline">Mark all read</button>}
              </div>
              <div className="max-h-96 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="text-center py-10 text-gray-400 text-sm"><MdNotifications className="text-3xl mx-auto mb-2 opacity-30" />No notifications yet</div>
                ) : (
                  notifications.map((n) => (
                    <button key={n._id} onClick={() => handleNotificationClick(n)} className={`w-full text-left px-4 py-3 border-b border-gray-50 hover:bg-gray-50 transition-colors flex items-start gap-3 ${!n.isRead ? "bg-[#7DF9C1]/10" : ""}`}>
                      <div className="w-8 h-8 bg-gray-50 rounded-lg flex items-center justify-center text-base flex-shrink-0">{typeIcons[n.type] || typeIcons.general}</div>
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm ${!n.isRead ? "font-bold text-gray-800" : "font-medium text-gray-600"}`}>{n.title}</p>
                        <p className="text-xs text-gray-400 mt-0.5 line-clamp-2">{n.message}</p>
                        <p className="text-[10px] text-gray-300 mt-1">{timeAgo(n.createdAt)}</p>
                      </div>
                      {!n.isRead && <div className="w-2 h-2 bg-[#0E9F6E] rounded-full flex-shrink-0 mt-1.5" />}
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 bg-[#7DF9C1] text-[#0F1F1C] rounded-full flex items-center justify-center font-bold text-sm ring-2 ring-white shadow">
            {user?.photo ? <img src={`${API}/uploads/profiles/${user.photo}`} alt="" className="w-full h-full object-cover rounded-full" /> : user?.name ? user.name.charAt(0).toUpperCase() : <MdPerson />}
          </div>
          <div className="hidden sm:block">
            <p className={`text-sm font-bold leading-tight ${dark ? "text-white" : "text-gray-800"}`}>{user?.name || "Guest"}</p>
            <p className={`text-xs ${dark ? "text-white/50" : "text-gray-400"}`}>{ROLE_LABEL[user?.role] || ""}</p>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
