import {
  MdBookOnline, MdReport, MdMeetingRoom, MdCampaign,
  MdReceiptLong, MdAssignment, MdPeople, MdGroups,
} from "react-icons/md";

const KINDS = {
  bookings: { icon: <MdBookOnline />, title: "Booking requests", sub: "Check the KYC, then approve or reject each room request", tag: "kyc check" },
  complaints: { icon: <MdReport />, title: "Complaints desk", sub: "Move every complaint from pending to resolved", tag: "fix it fast" },
  rooms: { icon: <MdMeetingRoom />, title: "Manage rooms", sub: "Create, edit and photograph every room", tag: "your inventory" },
  notices: { icon: <MdCampaign />, title: "Notice board", sub: "Announcements every student sees instantly", tag: "loud and clear" },
  rent: { icon: <MdReceiptLong />, title: "Rent tracker", sub: "Generate fees and keep an eye on dues", tag: "cash flow" },
  allotment: { icon: <MdAssignment />, title: "Room allotment", sub: "Offer a room to a student who has none yet", tag: "matchmaker" },
  students: { icon: <MdPeople />, title: "Students", sub: "Everyone currently settled into a room", tag: "the squad" },
  visitors: { icon: <MdGroups />, title: "Visitor requests", sub: "Approve or decline visitors before they arrive", tag: "gate pass" },
};

const PageBanner = ({ kind }) => {
  const k = KINDS[kind] || KINDS.students;
  return (
    <div className="bg-[#0F1F1C] rounded-2xl p-6 relative overflow-hidden hc-pop-in">
      <div className="absolute -right-6 -top-6 w-32 h-32 rounded-full bg-[#7DF9C1]/10" />
      <div className="absolute right-28 -bottom-10 w-24 h-24 rounded-full bg-[#FFC93C]/10 hc-float" />
      <div className="flex items-center gap-4 relative">
        <div className="w-12 h-12 rounded-2xl bg-[#7DF9C1] text-[#0F1F1C] flex items-center justify-center text-2xl hc-float">
          {k.icon}
        </div>
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-white text-xl font-bold">{k.title}</h2>
            <span className="text-[10px] font-extrabold bg-[#FFC93C] text-[#0F1F1C] px-2.5 py-1 rounded-full -rotate-2 uppercase tracking-wide">{k.tag}</span>
          </div>
          <p className="text-white/50 text-sm">{k.sub}</p>
        </div>
      </div>
    </div>
  );
};

export default PageBanner;
