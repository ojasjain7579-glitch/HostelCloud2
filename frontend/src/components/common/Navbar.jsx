import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  MdMenu, MdNotifications, MdPerson, MdMeetingRoom, MdCurrencyRupee,
  MdReport, MdCampaign, MdPeople, MdCheckCircle, MdClose,
} from "react-icons/md";
import { useAuth } from "../../context/AuthContext";

const typeIcons = {
  room: <MdMeetingRoom className="text-[#0E9F6E]" />,
  payment: <MdCurrencyRupee className="text-[#0E9F6E]" />,
  complaint: <MdReport className="text-[#FFC93C]" />,
  notice: <MdCampaign className="text-[#FF6A3D]" />,
  visitor: <MdPeople className="text-[#FF6A3D]" />,
  general: <MdNotifications className="text-gray-600" />,
};

function Navbar({ title, onMenuClick }) {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const dropdownRef = useRef(null);

  useEffect(() => {
    if (token) fetchNotifications();
    const interval = setInterval(() => {
      if (token) fetchNotifications();
    }, 15000);
    return () => clearInterval(interval);
  }, [token]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const fetchNotifications = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/notifications", {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      const data = await res.json();
      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount || 0);
    } catch (err) {
      // silent fail
    }
  };

  const handleBellClick = () => {
    setOpen(!open);
  };

  const handleMarkAllRead = async () => {
    try {
      await fetch("http://localhost:5000/api/notifications/read-all", {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` },
      });
      setUnreadCount(0);
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch (err) {
      // silent fail
    }
  };

  const handleNotificationClick = async (n) => {
    if (!n.isRead) {
      try {
        await fetch(`http://localhost:5000/api/notifications/${n._id}/read`, {
          method: "PUT",
          headers: { Authorization: `Bearer ${token}` },
        });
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
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  return (
    <header className="sticky top-0 z-20 bg-white/90 backdrop-blur-sm border-b border-gray-100 px-4 lg:px-8 py-4 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="lg:hidden text-gray-500 hover:text-gray-700 text-2xl"
        >
          <MdMenu />
        </button>
        <h1 className="text-lg lg:text-xl font-display text-[#0F1F1C]">{title}</h1>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={handleBellClick}
            className="relative text-gray-400 hover:text-[#0E9F6E] transition-colors"
          >
            <MdNotifications className="text-2xl" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 bg-[#FF6A3D] rounded-full text-white text-[10px] font-bold flex items-center justify-center animate-pulse">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </button>

          {open && (
            <div className="hc-pop-in absolute right-0 mt-3 w-80 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden z-50">
              <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
                <p className="font-bold text-gray-800 text-sm">Notifications</p>
                {unreadCount > 0 && (
                  <button onClick={handleMarkAllRead} className="text-xs text-[#0E9F6E] font-semibold hover:underline">
                    Mark all read
                  </button>
                )}
              </div>

              <div className="max-h-96 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="text-center py-10 text-gray-400 text-sm">
                    <MdNotifications className="text-3xl mx-auto mb-2 opacity-30" />
                    No notifications yet
                  </div>
                ) : (
                  notifications.map((n) => (
                    <button
                      key={n._id}
                      onClick={() => handleNotificationClick(n)}
                      className={`w-full text-left px-4 py-3 border-b border-gray-50 hover:bg-gray-50 transition-colors flex items-start gap-3 ${
                        !n.isRead ? "bg-[#7DF9C1]/10" : ""
                      }`}
                    >
                      <div className="w-8 h-8 bg-gray-50 rounded-lg flex items-center justify-center text-base flex-shrink-0">
                        {typeIcons[n.type] || typeIcons.general}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm ${!n.isRead ? "font-bold text-gray-800" : "font-medium text-gray-600"}`}>
                          {n.title}
                        </p>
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
          <div className="w-9 h-9 bg-[#7DF9C1] text-[#0F1F1C] rounded-full flex items-center justify-center font-bold text-sm">
            {user?.photo ? <img src={`http://localhost:5000/uploads/profiles/${user.photo}`} alt="" className="w-full h-full object-cover rounded-full" /> : user?.name ? user.name.charAt(0).toUpperCase() : <MdPerson />}
          </div>
          <div className="hidden sm:block">
            <p className="text-sm font-semibold text-gray-800 leading-tight">{user?.name || "Guest"}</p>
            <p className="text-xs text-gray-400 capitalize">{user?.role || ""}</p>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Navbar;

