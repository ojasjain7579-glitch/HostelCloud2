import { useAuth } from "../../context/AuthContext";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  MdClose, MdHome, MdDashboard, MdMeetingRoom, MdBookOnline, MdPayment, MdReport, MdCampaign, MdPerson, MdLogout,
  MdPeople, MdAssignment, MdAssessment, MdReceiptLong, MdGroups, MdCelebration, MdApartment, MdInsights,
  MdRestaurant as SbMess, MdExitToApp as SbLeave, MdQuestionAnswer,
} from "react-icons/md";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

// Each role has blocks. Each block has a small label and its menu items.
const menuConfig = {
  student: [
    { title: "Home", items: [{ label: "Dashboard", icon: <MdDashboard />, link: "/student/dashboard" }] },
    { title: "My stay", items: [
      { label: "Browse Rooms", icon: <MdMeetingRoom />, link: "/student/rooms" },
      { label: "My Bookings", icon: <MdBookOnline />, link: "/student/my-bookings" },
      { label: "My Room", icon: <MdHome />, link: "/student/my-room" },
      { label: "Room Offers", icon: <MdMeetingRoom />, link: "/student/room-offers" },
      { label: "Rent Payment", icon: <MdPayment />, link: "/student/rent-payment" },
    ] },
    { title: "Hostel life", items: [
      { label: "Complaints", icon: <MdReport />, link: "/student/complaint" },
      { label: "Visitors", icon: <MdGroups />, link: "/student/my-visitors" },
      { label: "Mess", icon: <SbMess />, link: "/student/mess" },
      { label: "Leave", icon: <SbLeave />, link: "/student/leave" },
      { label: "Moments", icon: <MdCelebration />, link: "/student/moments" },
      { label: "Notice Board", icon: <MdCampaign />, link: "/student/notice-board" },
    ] },
    { title: "Account", items: [{ label: "Profile", icon: <MdPerson />, link: "/student/profile" }] },
  ],
  warden: [
    { title: "Home", items: [{ label: "Dashboard", icon: <MdDashboard />, link: "/warden/dashboard" }] },
    { title: "Rooms", items: [
      { label: "Manage Rooms", icon: <MdMeetingRoom />, link: "/warden/manage-rooms" },
      { label: "Booking Requests", icon: <MdBookOnline />, link: "/warden/booking-requests" },
      { label: "Room Allotment", icon: <MdAssignment />, link: "/warden/room-allotment" },
    ] },
    { title: "Money and people", items: [
      { label: "Rent Tracker", icon: <MdReceiptLong />, link: "/warden/rent-tracker" },
      { label: "Students", icon: <MdPeople />, link: "/warden/students" },
      { label: "Visitors", icon: <MdGroups />, link: "/warden/visitors" },
    ] },
    { title: "Hostel life", items: [
      { label: "Complaints", icon: <MdReport />, link: "/warden/complaints" },
      { label: "Notice Board", icon: <MdCampaign />, link: "/warden/notice-board" },
      { label: "Mess", icon: <SbMess />, link: "/warden/mess" },
      { label: "Leave and Gate", icon: <SbLeave />, link: "/warden/leave" },
      { label: "Moments", icon: <MdCelebration />, link: "/warden/moments" },
    ] },
  ],
  hosteladmin: [
    { title: "Overview", items: [{ label: "Dashboard", icon: <MdDashboard />, link: "/hosteladmin/dashboard" }] },
    { title: "My hostel", items: [
      { label: "My Hostel", icon: <MdApartment />, link: "/hosteladmin/my-hostel" },
      { label: "Wardens", icon: <MdPeople />, link: "/hosteladmin/wardens" },
      { label: "Announcements", icon: <MdCampaign />, link: "/hosteladmin/announcements" },
      { label: "My Applications", icon: <MdAssignment />, link: "/hosteladmin/applications" },
      { label: "Enquiries", icon: <MdQuestionAnswer />, link: "/hosteladmin/enquiries" },
    ] },
    { title: "Insights", items: [
      { label: "Rent", icon: <MdReceiptLong />, link: "/hosteladmin/rent" },
      { label: "Complaints", icon: <MdReport />, link: "/hosteladmin/complaints" },
      { label: "Students", icon: <MdGroups />, link: "/hosteladmin/students" },
    ] },
  ],
  admin: [
    { title: "Overview", items: [
      { label: "Dashboard", icon: <MdDashboard />, link: "/admin/dashboard" },
      { label: "Platform Overview", icon: <MdInsights />, link: "/admin/overview" },
    ] },
    { title: "Hostels", items: [
      { label: "Applications", icon: <MdAssignment />, link: "/admin/hostel-requests" },
      { label: "Hostels", icon: <MdApartment />, link: "/admin/hostels" },
      { label: "Wardens", icon: <MdPeople />, link: "/admin/wardens" },
      { label: "Rooms", icon: <MdMeetingRoom />, link: "/admin/rooms" },
    ] },
    { title: "Money and care", items: [
      { label: "Payments", icon: <MdReceiptLong />, link: "/admin/payments" },
      { label: "Complaints", icon: <MdReport />, link: "/admin/complaints" },
      { label: "Reports", icon: <MdAssessment />, link: "/admin/reports" },
      { label: "Announcements", icon: <MdCampaign />, link: "/admin/announcements" },
    ] },
  ],
};

const ROLE_LABEL = { student: "Student", warden: "Warden", hosteladmin: "Hostel Admin", admin: "Super Admin" };

const CSS = `
.sb4{background:#F7F9F4;border-right:1px solid #E3E9DF;color:#14201C;font-family:'Manrope','Segoe UI',system-ui,sans-serif}
.sb4-brand{display:flex;align-items:center;gap:11px;padding:20px 20px 0}
.sb4-name{font:800 21px 'Sora','Manrope',sans-serif;letter-spacing:-.03em;color:#14201C}
.sb4-name span{color:#0B7A55}
.sb4-tag{padding:0 20px;margin-top:7px;font-size:11px;font-weight:700;letter-spacing:.18em;text-transform:uppercase;color:#7A8F85}
.sb4-me{margin:14px 12px 10px;padding:11px 12px;border-radius:16px;background:#fff;border:1px solid #E3E9DF}
.sb4-row{display:flex;gap:11px;align-items:center}
.sb4-av{width:38px;height:38px;border-radius:12px;background:#0F3D2E;color:#7DF9C1;display:flex;align-items:center;justify-content:center;font:800 16px 'Sora',sans-serif;flex:none;overflow:hidden}
.sb4-av img{width:100%;height:100%;object-fit:cover}
.sb4-nm{font:800 14px 'Sora','Manrope',sans-serif;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sb4-rl{display:inline-block;margin-top:2px;font-size:11px;font-weight:800;padding:1px 8px;border-radius:99px;background:#DDF5EA;color:#0B6B4B}
.sb4-ho{margin-top:9px;padding-top:8px;border-top:1px dashed #DDE5DA;display:flex;gap:6px;align-items:center;font-size:12.5px;font-weight:600;color:#3d5046;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.sb4-ho svg{color:#0B7A55;flex:none;font-size:15px}
.sb4-nav{flex:1;overflow-y:auto;padding:2px 12px 8px;scrollbar-width:thin;scrollbar-color:#cfd8cc transparent}
.sb4-blk{background:#fff;border:1px solid #E3E9DF;border-radius:18px;padding:6px 6px 6px;margin-top:10px}
.sb4-blk:first-child{margin-top:4px}
.sb4-lb{padding:6px 10px 4px;font-size:10.5px;font-weight:800;letter-spacing:.15em;text-transform:uppercase;color:#8DA096}
.sb4-it{position:relative;display:flex;align-items:center;gap:10px;height:38px;padding:0 10px 0 8px;margin-top:2px;border-radius:12px;color:#3b4f45;font-weight:700;font-size:14px;text-decoration:none;transition:background .15s,color .15s}
.sb4-ic{width:26px;height:26px;border-radius:8px;display:flex;align-items:center;justify-content:center;flex:none;color:#7A8F85;font-size:17px;transition:background .15s,color .15s}
.sb4-it:hover{background:#F1F6EE;color:#0F1F1C}
.sb4-it:hover .sb4-ic{color:#0B7A55}
.sb4-it.on{background:#E1F5EA;color:#0A4F38;box-shadow:inset 0 0 0 1px #B7E6CF}
.sb4-it.on::before{content:"";position:absolute;left:-7px;top:9px;bottom:9px;width:4px;border-radius:0 4px 4px 0;background:#0F3D2E}
.sb4-it.on .sb4-ic{background:#0F3D2E;color:#7DF9C1;font-size:15px}
.sb4-bot{padding:12px 14px 14px;border-top:1px solid #E3E9DF}
.sb4-out{width:100%;height:40px;display:flex;align-items:center;justify-content:center;gap:8px;border-radius:12px;border:1.5px solid #E3E9DF;background:#fff;color:#33463d;font:700 14px 'Manrope',sans-serif;cursor:pointer;transition:background .15s,border-color .15s,color .15s}
.sb4-out svg{font-size:18px}
.sb4-out:hover{background:#FFF0EB;border-color:#F4C8BA;color:#B5381C}
.sb4-by{margin-top:9px;text-align:center;font-size:11.5px;color:#8DA096;font-weight:600}
`;

const CSS2 = `
.sb4-it{height:42px;padding:0 10px 0 7px;margin-top:4px;gap:11px;border:1px solid transparent;border-radius:14px;transition:background .15s,border-color .15s,transform .15s,box-shadow .15s}
.sb4-ic{width:30px;height:30px;border-radius:10px;font-size:17px;background:var(--t,#E3F6EC);color:var(--c,#0B7A55)}
.sb4-blk:nth-child(4n+2) .sb4-ic{--t:#E3F0FF;--c:#1D6FD1}
.sb4-blk:nth-child(4n+3) .sb4-ic{--t:#EFE9FF;--c:#6A45D6}
.sb4-blk:nth-child(4n+4) .sb4-ic{--t:#FFF0D6;--c:#B26B00}
.sb4-it::after{content:"";margin-left:auto;width:7px;height:7px;border-right:2px solid #9DB0A5;border-top:2px solid #9DB0A5;transform:rotate(45deg) translate(-3px,3px);opacity:0;transition:opacity .15s,transform .15s}
.sb4-it:hover{background:#fff;border-color:#DCE5D8;transform:translateX(3px);box-shadow:0 8px 16px -12px rgba(20,32,28,.5);color:#0F1F1C}
.sb4-it:hover::after{opacity:1;transform:rotate(45deg) translate(0,0)}
.sb4-it:hover .sb4-ic{color:var(--c,#0B7A55)}
.sb4-it.on{background:linear-gradient(135deg,#0F3D2E,#17604A);border-color:transparent;color:#fff;box-shadow:0 14px 24px -14px rgba(15,61,46,.85);transform:none}
.sb4-it.on::before{display:none}
.sb4-it.on .sb4-ic{background:#7DF9C1;color:#0F3D2E}
.sb4-it.on::after{opacity:1;border-color:#7DF9C1;transform:rotate(45deg) translate(0,0)}
`;

function Sidebar({ open, setOpen }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const role = user?.role || "student";
  const blocks = menuConfig[role] || menuConfig.student;

  const handleLogout = () => { logout(); navigate("/login"); };

  return (
    <>
      {open && <div className="fixed inset-0 bg-black/30 z-30 lg:hidden" onClick={() => setOpen(false)} />}
      <aside className={`sb4 fixed lg:sticky top-0 left-0 h-screen w-72 flex flex-col z-40 transition-transform duration-300 ${open ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}>
        <style>{CSS}</style><style>{CSS2}</style>

        <div className="sb4-brand">
          <svg width="38" height="38" viewBox="0 0 44 44" fill="none" aria-hidden="true">
            <rect width="44" height="44" rx="13" fill="#0F3D2E" />
            <path d="M11 21.5 22 12l11 9.5V32a1 1 0 0 1-1 1H12a1 1 0 0 1-1-1V21.5Z" fill="#7DF9C1" />
            <circle cx="22" cy="23" r="3.2" fill="#0F3D2E" />
            <rect x="21" y="25" width="2" height="5" rx="1" fill="#0F3D2E" />
          </svg>
          <span className="sb4-name">Hostel<span>Cloud</span></span>
          <button onClick={() => setOpen(false)} className="ml-auto lg:hidden text-gray-400 hover:text-gray-700" aria-label="Close menu"><MdClose /></button>
        </div>
        <p className="sb4-tag">Hostel life, organised</p>

        <div className="sb4-me">
          <div className="sb4-row">
            <div className="sb4-av">
              {user?.photo ? <img src={`${API}/uploads/profiles/${user.photo}`} alt="" /> : (user?.name ? user.name.charAt(0).toUpperCase() : "?")}
            </div>
            <div style={{ minWidth: 0 }}>
              <p className="sb4-nm">{user?.name || "Guest"}</p>
              <span className="sb4-rl">{ROLE_LABEL[role] || role}</span>
            </div>
          </div>
          <p className="sb4-ho"><MdApartment /> {user?.hostelName || (role === "admin" ? "All hostels" : "HostelCloud")}</p>
        </div>

        <nav className="sb4-nav">
          {blocks.map((b) => (
            <div className="sb4-blk" key={b.title}>
              <p className="sb4-lb">{b.title}</p>
              {b.items.map((item) => {
                const active = location.pathname === item.link;
                return (
                  <Link key={item.link} to={item.link} onClick={() => setOpen(false)} className={"sb4-it" + (active ? " on" : "")}>
                    <span className="sb4-ic">{item.icon}</span>
                    {item.label}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="sb4-bot">
          <button className="sb4-out" onClick={handleLogout}><MdLogout /> Logout</button>
          <p className="sb4-by">HostelCloud | Verified hostel platform</p>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;

