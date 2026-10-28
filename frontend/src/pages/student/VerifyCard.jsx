import { MdEmail, MdPhone, MdVerified, MdPending } from "react-icons/md";
import { INK, H, stk } from "../../components/student/StudentKit";

const Tile = ({ icon, label, value, ok }) => (
  <div className="flex items-center gap-3 rounded-2xl p-4 bg-[#F5F7F2]" style={{ border: "2px solid " + INK }}>
    <span className="w-11 h-11 rounded-xl bg-[#0F1F1C] text-[#7DF9C1] flex items-center justify-center text-xl flex-shrink-0">{icon}</span>
    <div className="min-w-0 flex-1">
      <p className="text-xs font-bold text-[#0F1F1C]/50">{label}</p>
      <p className="font-extrabold truncate">{value}</p>
    </div>
    <span className="flex items-center gap-1 text-[11px] font-extrabold px-2.5 py-1 rounded-full flex-shrink-0" style={{ background: ok ? "#7DF9C1" : "#FFC93C", border: "2px solid " + INK }}>
      {ok ? <MdVerified /> : <MdPending />} {ok ? "Verified" : "Pending"}
    </span>
  </div>
);

const VerifyCard = ({ me }) => (
  <div className="sk-in bg-white rounded-3xl p-5" style={stk(5)}>
    <h3 className="font-extrabold text-xl mb-4" style={H}>Verification</h3>
    <div className="grid sm:grid-cols-2 gap-3">
      <Tile icon={<MdEmail />} label="Email" value={me.email || "-"} ok={true} />
      <Tile icon={<MdPhone />} label="Mobile" value={me.phone || "Not added"} ok={!!me.phone} />
    </div>
  </div>
);

export default VerifyCard;
