import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Layout from "../../components/common/Layout";
import { useAuth } from "../../context/AuthContext";
import { KitCSS, PageHead, Empty, Loading, ErrorBox, Reveal, INK, H, HAND, stk, API } from "../../components/student/StudentKit";
import {
  MdMeetingRoom, MdLocationOn, MdCurrencyRupee, MdPeople, MdWifi, MdCheckCircle, MdInfo, MdAcUnit, MdBathtub,
  MdLocalLaundryService, MdKitchen, MdTv, MdChair, MdBolt, MdSecurity, MdCleaningServices, MdRestaurant, MdClose,
  MdPhotoLibrary, MdEventAvailable, MdArrowForward, MdStar, MdApartment,
} from "react-icons/md";

const facilityIcon = (name) => {
  const n = (name || "").toLowerCase();
  if (n.includes("wifi") || n.includes("internet")) return <MdWifi />;
  if (/\bac\b|air|cool/.test(n)) return <MdAcUnit />;
  if (n.includes("bath") || n.includes("toilet") || n.includes("wash")) return <MdBathtub />;
  if (n.includes("laundry")) return <MdLocalLaundryService />;
  if (n.includes("fridge") || n.includes("kitchen")) return <MdKitchen />;
  if (n.includes("tv")) return <MdTv />;
  if (/table|chair|desk|cupboard|bed|furniture/.test(n)) return <MdChair />;
  if (/power|electric|backup/.test(n)) return <MdBolt />;
  if (/secur|cctv|lock/.test(n)) return <MdSecurity />;
  if (n.includes("clean")) return <MdCleaningServices />;
  if (/food|mess|meal/.test(n)) return <MdRestaurant />;
  return <MdStar />;
};

const MyRoom = () => {
  const { token, user } = useAuth();
  const [myRequest, setMyRequest] = useState(null);
  const [roomDetails, setRoomDetails] = useState(null);
  const [hostelName, setHostelName] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeImg, setActiveImg] = useState(0);
  const [lightbox, setLightbox] = useState(false);

  useEffect(() => { fetchMyRoom(); }, []);

  const fetchMyRoom = async () => {
    setLoading(true);
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const me = await (await fetch(`${API}/api/auth/me`, { headers, cache: "no-store" })).json();
      const reqs = await (await fetch(`${API}/api/room-requests/my`, { headers, cache: "no-store" })).json();
      const approved = Array.isArray(reqs) ? reqs.find((r) => r.status === "approved") : null;
      if (me && me.hostelName) setHostelName(me.hostelName);
      if (me && me.roomNumber) {
        const rooms = await (await fetch(`${API}/api/rooms`, { headers })).json();
        const found = Array.isArray(rooms) ? rooms.find((r) => r.roomNumber === me.roomNumber) : null;
        if (found) {
          const roomData = await (await fetch(`${API}/api/rooms/${found._id}`, { headers })).json();
          setRoomDetails(roomData);
          setMyRequest(approved || { updatedAt: me.allottedAt || me.updatedAt || me.createdAt || new Date(), wardenNote: "" });
        }
      }
    } catch (err) {
      setError("Could not load room details.");
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Layout title="My Room"><Loading text="Loading your room details..." /></Layout>;

  if (!myRequest || !roomDetails) {
    return (
      <Layout title="My Room">
        <KitCSS />
        <Empty icon={<MdMeetingRoom />} title="No room allotted yet" text="Browse available rooms and send a request to get started.">
          <Link to="/student/rooms" className="inline-flex items-center gap-2 bg-[#FFC93C] font-extrabold px-6 py-3 rounded-full" style={stk(3)}>Browse rooms <MdArrowForward /></Link>
        </Empty>
      </Layout>
    );
  }

  const images = roomDetails.images || [];
  const imgUrl = (name) => `${API}/uploads/rooms/${name}`;
  const myId = user && (user.id || user._id);
  const roommates = (roomDetails.students || []).filter((s) => String(s._id) !== String(myId));
  const beds = Array.from({ length: roomDetails.capacity }, (_, i) => i < roomDetails.occupied);

  return (
    <Layout title="My Room">
      <KitCSS />
      <div className="space-y-6">
        <div className="sk-in relative overflow-hidden rounded-3xl text-white p-8 md:p-10" style={{ background: "linear-gradient(115deg,#0F1F1C,#16302B 60%,#1F4A3E)", border: "3px solid " + INK, boxShadow: "6px 6px 0 #7DF9C1" }}>
          <div className="sk-shine pointer-events-none absolute inset-y-0 left-0 w-1/5 bg-white/10" />
          <div className="absolute inset-0 opacity-25" style={{ backgroundImage: "radial-gradient(rgba(125,249,193,.35) 1px, transparent 1px)", backgroundSize: "22px 22px" }} />
          <MdMeetingRoom className="sk-float absolute -right-6 -bottom-8 text-[190px] text-white/5" />
          <div className="relative">
            <span className="inline-flex items-center gap-1.5 bg-[#7DF9C1] text-[#0F1F1C] text-xs font-extrabold px-3 py-1.5 rounded-full"><MdCheckCircle /> Currently allotted</span>
            {hostelName && <p className="mt-4 text-2xl text-[#7DF9C1] flex items-center gap-2" style={HAND}><MdApartment /> {hostelName}</p>}
            <h2 className="text-6xl md:text-8xl font-extrabold leading-none mt-1" style={H}>Room <span className="text-[#FFC93C]">{roomDetails.roomNumber}</span></h2>
            <p className="text-white/70 flex items-center gap-1.5 mt-4"><MdLocationOn className="text-[#FFC93C]" /> Floor {roomDetails.floor} {"\u00B7"} <span className="capitalize">{roomDetails.type} sharing</span></p>
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          {[
            { bg: "#7DF9C1", ic: <MdCurrencyRupee />, l: "Monthly rent", v: "\u20B9" + Number(roomDetails.rent || 0).toLocaleString("en-IN") },
            { bg: "#FFC93C", ic: <MdEventAvailable />, l: "Allotted since", v: new Date(myRequest.updatedAt || Date.now()).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) },
            { bg: "#FF9A7A", ic: <MdPeople />, l: "Occupancy", v: roomDetails.occupied + " / " + roomDetails.capacity + " beds", beds: true },
          ].map((t, i) => (
            <Reveal key={t.l} delay={i * 80}>
              <div className="sk-lift h-full rounded-2xl p-5" style={{ ...stk(4), background: t.bg }}>
                <span className="w-11 h-11 rounded-xl bg-[#0F1F1C] text-[#7DF9C1] flex items-center justify-center text-xl">{t.ic}</span>
                <p className="mt-3 text-xs font-bold opacity-60">{t.l}</p>
                <p className="text-2xl md:text-3xl font-extrabold" style={H}>{t.v}</p>
                {t.beds && <div className="flex gap-1.5 mt-3">{beds.map((f, k) => <span key={k} className="h-2.5 flex-1 rounded-full" style={{ background: f ? INK : "#fff", border: "2px solid " + INK }} />)}</div>}
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal>
          <div className="bg-white rounded-3xl p-5" style={stk(5)}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-extrabold text-xl flex items-center gap-2" style={H}><MdPhotoLibrary /> Room photos</h3>
              {images.length > 0 && <span className="text-xs font-bold text-[#0F1F1C]/50">{images.length} photo{images.length > 1 ? "s" : ""}</span>}
            </div>
            {images.length === 0 ? (
              <div className="rounded-2xl bg-[#F5F7F2] py-14 text-center" style={{ border: "2px dashed " + INK }}>
                <MdPhotoLibrary className="text-5xl text-[#0F1F1C]/30 mx-auto mb-2" />
                <p className="text-sm font-bold">No photos added yet</p>
                <p className="text-xs text-[#0F1F1C]/50">The warden will upload photos of your room soon.</p>
              </div>
            ) : (
              <div>
                <button onClick={() => setLightbox(true)} className="block w-full rounded-2xl overflow-hidden aspect-[16/9] bg-[#16302B]" style={{ border: "3px solid " + INK }}>
                  <img src={imgUrl(images[activeImg] || images[0])} alt="Room" className="w-full h-full object-cover hover:scale-[1.04] transition-transform duration-500" />
                </button>
                {images.length > 1 && (
                  <div className="flex gap-2 mt-3 overflow-x-auto pb-1">
                    {images.map((name, i) => (
                      <button key={name} onClick={() => setActiveImg(i)} className={"flex-shrink-0 w-24 h-16 rounded-xl overflow-hidden transition-all " + (i === activeImg ? "scale-105" : "opacity-60 hover:opacity-100")} style={{ border: "3px solid " + (i === activeImg ? INK : "transparent") }}>
                        <img src={imgUrl(name)} alt="" className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </Reveal>

        {roomDetails.facilities && roomDetails.facilities.length > 0 && (
          <Reveal>
            <div className="bg-white rounded-3xl p-5" style={stk(5)}>
              <h3 className="font-extrabold text-xl mb-4" style={H}>What's included</h3>
              <div className="flex flex-wrap gap-2.5">
                {roomDetails.facilities.map((f) => (
                  <span key={f} className="sk-lift flex items-center gap-2 text-sm font-bold px-4 py-2 rounded-full bg-[#7DF9C1]/50" style={{ border: "2px solid " + INK }}><span className="text-base">{facilityIcon(f)}</span>{f}</span>
                ))}
              </div>
            </div>
          </Reveal>
        )}

        {roommates.length > 0 && (
          <Reveal>
            <div className="bg-white rounded-3xl p-5" style={stk(5)}>
              <h3 className="font-extrabold text-xl mb-4" style={H}>Roommates</h3>
              <div className="grid sm:grid-cols-2 gap-3">
                {roommates.map((s) => (
                  <div key={s._id} className="flex items-center gap-3 bg-[#F5F7F2] rounded-2xl p-3" style={{ border: "2px solid " + INK }}>
                    <div className="w-11 h-11 bg-[#0F1F1C] text-[#7DF9C1] rounded-full flex items-center justify-center font-extrabold">{s.name && s.name.charAt(0)}</div>
                    <div className="min-w-0"><p className="font-extrabold text-sm truncate">{s.name}</p><p className="text-xs text-[#0F1F1C]/50 truncate">{s.email}</p></div>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        )}

        {myRequest.wardenNote && (
          <div className="bg-[#FFC93C] rounded-2xl px-5 py-4 flex items-start gap-3" style={stk(4)}>
            <MdInfo className="text-xl mt-0.5 flex-shrink-0" />
            <div><p className="text-sm font-extrabold mb-0.5">Note from warden</p><p className="text-sm">{myRequest.wardenNote}</p></div>
          </div>
        )}
        {error && <ErrorBox>{error}</ErrorBox>}
      </div>

      {lightbox && images.length > 0 && (
        <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4" onClick={() => setLightbox(false)}>
          <button className="absolute top-5 right-5 text-white/80 hover:text-white text-3xl" onClick={() => setLightbox(false)}><MdClose /></button>
          <img src={imgUrl(images[activeImg] || images[0])} alt="Room" className="max-w-full max-h-[90vh] object-contain rounded-xl" onClick={(e) => e.stopPropagation()} />
        </div>
      )}
    </Layout>
  );
};

export default MyRoom;
