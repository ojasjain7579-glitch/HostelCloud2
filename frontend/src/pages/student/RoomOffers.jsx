import { useState, useEffect } from "react";
import Layout from "../../components/common/Layout";
import { useAuth } from "../../context/AuthContext";
import { KitCSS, PageHead, Empty, Loading, ErrorBox, INK, H, stk, API } from "../../components/student/StudentKit";
import { MdMeetingRoom, MdCheckCircle, MdCancel, MdPending, MdInfo, MdLayers } from "react-icons/md";

const BADGE = {
  accepted: { bg: "#7DF9C1", t: "Accepted", i: <MdCheckCircle /> },
  declined: { bg: "#FF9A7A", t: "Declined", i: <MdCancel /> },
  pending: { bg: "#FFC93C", t: "Pending", i: <MdPending /> },
};

function RoomOffers() {
  const { token, user, login } = useAuth();
  const [invites, setInvites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actingId, setActingId] = useState(null);

  useEffect(() => { fetchInvites(); }, []);

  const fetchInvites = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API}/api/room-invites/my`, { headers: { Authorization: `Bearer ${token}` } });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to load offers");
      setInvites(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Could not load offers.");
    } finally {
      setLoading(false);
    }
  };

  const respond = async (id, status) => {
    setActingId(id);
    setError("");
    try {
      const res = await fetch(`${API}/api/room-invites/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Could not respond to offer");
      if (status === "accepted" && data.roomNumber && login && user) login({ ...user, roomNumber: data.roomNumber }, token);
      fetchInvites();
    } catch (err) {
      setError(err.message || "Could not respond to offer.");
    } finally {
      setActingId(null);
    }
  };

  const pending = invites.filter((i) => i.status === "pending").length;

  return (
    <Layout title="Room Offers">
      <KitCSS />
      <div className="space-y-6">
        <PageHead hand="a room just for you" title="Room offers" sub={pending ? pending + " offer" + (pending > 1 ? "s" : "") + " waiting for your answer" : "Rooms your warden has offered you."} />
        {error && <ErrorBox>{error}</ErrorBox>}
        {loading ? <Loading text="Loading offers..." /> : invites.length === 0 ? (
          <Empty icon={<MdMeetingRoom />} title="No offers yet" text="If your warden offers you a room, it will show up here." />
        ) : (
          <div className="grid lg:grid-cols-2 gap-5">
            {invites.map((inv, i) => {
              const b = BADGE[inv.status] || BADGE.pending;
              return (
                <div key={inv._id} className="sk-in sk-lift bg-white rounded-3xl overflow-hidden" style={{ ...stk(5), animationDelay: i * 70 + "ms" }}>
                  <div className="p-5 flex items-start justify-between gap-3" style={{ background: inv.status === "pending" ? "#FFF6D6" : "#fff", borderBottom: "3px solid " + INK }}>
                    <div className="flex items-center gap-3">
                      <span className="w-12 h-12 bg-[#0F1F1C] text-[#7DF9C1] rounded-2xl flex items-center justify-center text-2xl"><MdMeetingRoom /></span>
                      <div>
                        <p className="text-2xl font-extrabold leading-none" style={H}>Room {inv.room && inv.room.roomNumber}</p>
                        <p className="text-xs font-bold text-[#0F1F1C]/60 mt-1 capitalize flex items-center gap-1">{inv.room && inv.room.type} <MdLayers /> Floor {inv.room && inv.room.floor}</p>
                      </div>
                    </div>
                    <span className="flex items-center gap-1 text-xs font-extrabold px-3 py-1 rounded-full" style={{ background: b.bg, border: "2px solid " + INK }}>{b.i} {b.t}</span>
                  </div>
                  <div className="p-5">
                    <p className="text-3xl font-extrabold" style={H}>{"\u20B9"}{Number(inv.room && inv.room.rent || 0).toLocaleString("en-IN")}<span className="text-sm font-bold text-[#0F1F1C]/50">/month</span></p>
                    {inv.wardenNote && (
                      <div className="mt-3 bg-[#F5F7F2] rounded-xl px-3 py-2 flex items-start gap-2" style={{ border: "2px dashed " + INK }}>
                        <MdInfo className="mt-0.5 flex-shrink-0 text-[#FF6A3D]" />
                        <span className="text-xs"><b>Warden note:</b> {inv.wardenNote}</span>
                      </div>
                    )}
                    {inv.status === "pending" && (
                      <div className="flex gap-3 pt-4">
                        <button onClick={() => respond(inv._id, "declined")} disabled={actingId === inv._id} className="flex-1 py-3 bg-white font-extrabold rounded-full text-sm disabled:opacity-60" style={{ border: "2px solid " + INK }}>Decline</button>
                        <button onClick={() => respond(inv._id, "accepted")} disabled={actingId === inv._id} className="flex-1 py-3 bg-[#7DF9C1] font-extrabold rounded-full text-sm disabled:opacity-60" style={stk(3)}>{actingId === inv._id ? "..." : "Accept offer"}</button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Layout>
  );
}

export default RoomOffers;
