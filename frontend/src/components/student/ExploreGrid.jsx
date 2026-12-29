import { Link } from "react-router-dom";
import IconTile from "../ui/IconTile";
import { MdSearch, MdMeetingRoom, MdPayment, MdReport, MdGroups, MdRestaurant, MdExitToApp, MdPhotoLibrary, MdCampaign, MdPerson, MdArrowForward } from "react-icons/md";

const TILES = [
  ["Browse rooms", "Walk the hostel floor by floor and ask for a room", "/student/rooms", MdSearch, "blue", 2],
  ["Pay rent", "Bills, secure checkout and receipts in one place", "/student/rent-payment", MdPayment, "amber", 2],
  ["My room", "Your bed, roommates and facilities", "/student/my-room", MdMeetingRoom, "green", 1],
  ["Mess", "Today's menu and the week ahead", "/student/mess", MdRestaurant, "violet", 1],
  ["Complaints", "Raise it and follow it till it is solved", "/student/complaint", MdReport, "rose", 1],
  ["Visitors", "Tell the warden who is coming", "/student/my-visitors", MdGroups, "teal", 1],
  ["Leave", "Ask for leave and get a gate pass", "/student/leave", MdExitToApp, "slate", 1],
  ["Moments", "Photos from your hostel", "/student/moments", MdPhotoLibrary, "rose", 1],
  ["Notice board", "What the hostel wants you to know", "/student/notice-board", MdCampaign, "amber", 1],
  ["Profile", "Your details and your photo", "/student/profile", MdPerson, "blue", 1],
];
const BG = { blue: "#DBEAFE,#F4F8FF", amber: "#FEF3C7,#FFFCF2", green: "#DCFCE7,#F5FEF8", violet: "#EDE9FE,#F8F6FF", rose: "#FFE4E6,#FFF6F7", teal: "#CCFBF1,#F3FEFC", slate: "#E2E8F0,#F8FAFC" };

const CSS = `
.eg{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}
@media (max-width:1000px){.eg{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:560px){.eg{grid-template-columns:minmax(0,1fr)}}
.eg-t{position:relative;overflow:hidden;display:flex;flex-direction:column;justify-content:space-between;gap:16px;min-height:150px;border-radius:22px;padding:18px;color:var(--ink);border:1px solid var(--line);background:linear-gradient(145deg,var(--g));box-shadow:var(--sh);animation:hz-up .5s backwards;animation-delay:calc(var(--i,0)*45ms);transition:transform .22s,box-shadow .22s}
.eg-t.w2{grid-column:span 2}
@media (max-width:560px){.eg-t.w2{grid-column:auto}}
.eg-t:hover{transform:translateY(-6px);box-shadow:0 26px 34px -24px rgba(15,42,74,.6)}
.eg-w{position:absolute;right:-14px;bottom:-18px;font-size:112px;opacity:.1;color:var(--ink);transition:transform .35s;pointer-events:none}
.eg-t:hover .eg-w{transform:rotate(-8deg) scale(1.1)}
.eg-t b{display:block;font:800 17px 'Sora',sans-serif;letter-spacing:-.025em}
.eg-t p{margin:4px 0 0;font-size:13px;color:var(--mute);line-height:1.45;max-width:260px}
.eg-a{position:absolute;right:16px;top:16px;width:32px;height:32px;border-radius:50%;background:#fff;display:flex;align-items:center;justify-content:center;font-size:17px;border:1px solid var(--line);transition:transform .2s,background .2s}
.eg-t:hover .eg-a{transform:translateX(3px);background:var(--dk);color:#fff;border-color:var(--dk)}
@media (prefers-reduced-motion:reduce){.eg-t{animation:none}}
`;

export default function ExploreGrid() {
  return (
    <div>
      <style>{CSS}</style>
      <p className="hz-h" style={{ marginBottom: 12 }}>Explore your hostel</p>
      <div className="eg">
        {TILES.map((t, i) => {
          const Ic = t[3];
          return (
            <Link key={t[0]} to={t[2]} className={"eg-t" + (t[5] === 2 ? " w2" : "")} style={{ "--g": BG[t[4]], "--i": i }}>
              <span className="eg-w"><Ic /></span>
              <span className="eg-a"><MdArrowForward /></span>
              <IconTile icon={<Ic />} tone={t[4] === "green" ? "" : t[4]} size={48} />
              <div><b>{t[0]}</b><p>{t[1]}</p></div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
