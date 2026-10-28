import { useState, useEffect } from "react";
import Layout from "../../components/common/Layout";
import RoomCard from "../../components/rooms/RoomCard";
import RoomsHero from "../../components/rooms/RoomsHero";
import { useAuth } from "../../context/AuthContext";
import { MdMeetingRoom, MdCheckCircle, MdClose, MdInfo, MdSend } from "react-icons/md";

const INK = "#0F1F1C";
const RS = "\u20B9";
const H = { fontFamily: "'Bricolage Grotesque', sans-serif", letterSpacing: "-0.02em" };
const HAND = { fontFamily: "'Caveat', cursive" };
const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

const RoomsPage = () => {
  const { token, user } = useAuth();
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filterType, setFilterType] = useState("all");

  const [selectedRoom, setSelectedRoom] = useState(null);
  const [requestMessage, setRequestMessage] = useState("");
  const [submitLoading, setSubmitLoading] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [reason, setReason] = useState("");
  const [aadharNumber, setAadharNumber] = useState("");
  const [aadharFile, setAadharFile] = useState(null);
  const [aadharPreview, setAadharPreview] = useState("");
  const [parentPhone, setParentPhone] = useState("");
  const [college, setCollege] = useState("");
  const [course, setCourse] = useState("");

  useEffect(() => { fetchRooms(); }, []);

  const fetchRooms = async () => {
    setLoading(true);
    try {
      const res = await fetch(API + "/api/rooms", { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }, cache: "no-store" });
      const data = await res.json();
      setRooms(res.ok && Array.isArray(data) ? data : []);
    } catch (err) {
      setError("Could not load rooms. Please make sure the backend server is running.");
    } finally {
      setLoading(false);
    }
  };

  const filteredRooms = filterType === "all" ? rooms : rooms.filter((r) => r.type === filterType);
  const freeBeds = rooms.reduce((s, r) => s + Math.max(0, (r.capacity || 0) - (r.occupied || 0)), 0);

  const handleRequestClick = (room) => {
    if (!user?.isVerified) return;
    setSelectedRoom(room);
    setRequestMessage("");
    setSubmitError("");
    setSubmitSuccess(false);
    setReason("");
    setAadharNumber("");
    setAadharFile(null);
    setAadharPreview("");
    setParentPhone(""); setCollege(""); setCourse("");
  };

  const handleAadharFile = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setSubmitError("Only JPG, PNG or WebP images are allowed");
      e.target.value = "";
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setSubmitError("Image must be 2 MB or smaller");
      e.target.value = "";
      return;
    }
    setSubmitError("");
    setAadharFile(file);
    setAadharPreview(URL.createObjectURL(file));
  };

  const handleSendRequest = async () => {
    setSubmitError("");
    const cleanAadhar = aadharNumber.replace(/\s+/g, "");
    if (!reason.trim()) { setSubmitError("Please give a reason for your request"); return; }
    if (!/^\d{12}$/.test(cleanAadhar)) { setSubmitError("Aadhar number must be exactly 12 digits"); return; }
    if (!aadharFile) { setSubmitError("Please upload an image of your Aadhar card"); return; }
    if (!/^\d{10}$/.test(parentPhone)) { setSubmitError("Parents mobile number must be exactly 10 digits"); return; }
    if (!college.trim()) { setSubmitError("Please enter your college or coaching name"); return; }

    setSubmitLoading(true);
    try {
      const formData = new FormData();
      formData.append("roomId", selectedRoom._id);
      formData.append("message", requestMessage);
      formData.append("reason", reason.trim());
      formData.append("aadharNumber", cleanAadhar);
      formData.append("aadharImage", aadharFile);
      formData.append("parentPhone", parentPhone);
      formData.append("college", college.trim());
      formData.append("course", course.trim());

      const res = await fetch(API + "/api/room-requests", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      const data = await res.json();

      if (!res.ok) {
        setSubmitError(data.message || "Could not send request");
        setSubmitLoading(false);
        return;
      }
      setSubmitSuccess(true);
      setSubmitLoading(false);
      setTimeout(() => { setSelectedRoom(null); }, 1800);
    } catch (err) {
      setSubmitError("Server error. Please try again.");
      setSubmitLoading(false);
    }
  };

  return (
    <Layout title="Browse Rooms">
      {!user?.isVerified && (
        <div className="bg-[#FFC93C] rounded-2xl px-5 py-4 mb-5 text-sm" style={{ border: "3px solid " + INK, boxShadow: "4px 4px 0 " + INK }}>
          <span className="font-extrabold">Verify your profile first.</span> You can browse rooms, but you can send a room request only after your email and mobile number are verified. Open <a href="/student/profile" className="font-extrabold underline">My Profile</a> to continue.
        </div>
      )}
      <div className="space-y-6">
        <RoomsHero rooms={rooms} label="Browse rooms" />
        <div className="flex items-end justify-between flex-wrap gap-4">
          <div>
            <p className="text-3xl text-[#FF6A3D]" style={HAND}>find your spot</p>
            <h2 className="text-3xl font-extrabold" style={H}>Browse rooms</h2>
            <p className="text-sm text-[#0F1F1C]/60 mt-1">{rooms.length} rooms {"\u00B7"} {freeBeds} beds free right now</p>
          </div>
          <div className="flex gap-2 flex-wrap">
            {["all", "single", "double", "triple", "four"].map((type) => (
              <button key={type} onClick={() => setFilterType(type)}
                className={"px-4 py-2 rounded-full text-sm font-extrabold capitalize transition-all " + (filterType === type ? "bg-[#0F1F1C] text-[#7DF9C1]" : "bg-white text-[#0F1F1C] hover:-translate-y-0.5")}
                style={{ border: "2px solid " + INK, boxShadow: filterType === type ? "3px 3px 0 #7DF9C1" : "none" }}>
                {type === "all" ? "All rooms" : type + " sharing"}
              </button>
            ))}
          </div>
        </div>

        {error && <div className="bg-white text-[#FF6A3D] font-bold text-sm rounded-2xl px-4 py-3" style={{ border: "3px solid " + INK }}>{error}</div>}

        {loading ? (
          <div className="text-center py-20 text-[#0F1F1C]/50">
            <div className="w-10 h-10 border-4 border-[#7DF9C1] border-t-[#0F1F1C] rounded-full animate-spin mx-auto mb-4" />Loading rooms...
          </div>
        ) : filteredRooms.length === 0 ? (
          <div className="bg-white rounded-3xl text-center py-20" style={{ border: "3px solid " + INK, boxShadow: "4px 4px 0 " + INK }}>
            <MdMeetingRoom className="text-5xl mx-auto mb-3 opacity-30" />No rooms found for this filter.
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredRooms.map((room, i) => (
              <RoomCard key={room._id} room={room} index={i}>
                <button onClick={() => handleRequestClick(room)} disabled={room.status === "full"}
                  className="w-full bg-[#FFC93C] text-[#0F1F1C] font-extrabold py-3 rounded-full flex items-center justify-center gap-2 transition-transform hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0"
                  style={{ border: "3px solid " + INK, boxShadow: "3px 3px 0 " + INK }}>
                  {room.status === "full" ? "Room full" : <>Request this room <MdSend className="text-sm" /></>}
                </button>
              </RoomCard>
            ))}
          </div>
        )}
      </div>

      {selectedRoom && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-md max-h-[90vh] overflow-y-auto" style={{ border: "3px solid " + INK, boxShadow: "6px 6px 0 " + INK }}>
            <div className="flex items-center justify-between px-6 py-4" style={{ borderBottom: "3px solid " + INK }}>
              <h2 className="font-extrabold text-xl" style={H}>Request Room {selectedRoom.roomNumber}</h2>
              <button onClick={() => setSelectedRoom(null)} className="p-1.5 hover:bg-[#F5F7F2] rounded-lg"><MdClose className="text-xl" /></button>
            </div>
            <div className="p-6">
              {submitSuccess ? (
                <div className="text-center py-6">
                  <MdCheckCircle className="text-6xl bg-[#7DF9C1] rounded-full mx-auto mb-3" />
                  <p className="font-extrabold text-lg" style={H}>Request sent!</p>
                  <p className="text-sm text-[#0F1F1C]/60 mt-1">Warden will review your request soon.</p>
                </div>
              ) : (
                <>
                  <div className="bg-[#7DF9C1] rounded-xl p-4 mb-4 text-sm font-bold flex items-start gap-2" style={{ border: "2px solid " + INK }}>
                    <MdInfo className="mt-0.5 flex-shrink-0" />
                    <span>Floor {selectedRoom.floor} {"\u00B7"} <span className="capitalize">{selectedRoom.type} sharing</span> {"\u00B7"} {RS}{Number(selectedRoom.rent || 0).toLocaleString("en-IN")}/month</span>
                  </div>
                  {submitError && <div className="text-[#FF6A3D] font-bold text-sm rounded-xl px-4 py-3 mb-4" style={{ border: "2px solid #FF6A3D" }}>{submitError}</div>}

                  <label className="block text-sm font-extrabold mb-1.5">Reason for requesting this room *</label>
                  <textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={2} placeholder="e.g. Joining college this semester" className="input-field text-sm resize-none mb-4" />

                  <label className="block text-sm font-extrabold mb-1.5">Aadhar number (12 digits) *</label>
                  <input type="text" inputMode="numeric" maxLength={14} value={aadharNumber} onChange={(e) => setAadharNumber(e.target.value.replace(/[^\d\s]/g, ""))} placeholder="1234 5678 9012" className="input-field text-sm mb-4" />

                  <label className="block text-sm font-extrabold mb-1.5">Aadhar card image * <span className="font-normal text-[#0F1F1C]/50">(JPG/PNG/WebP, max 2 MB)</span></label>
                  <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleAadharFile}
                    className="block w-full text-sm mb-3 file:mr-3 file:py-2 file:px-4 file:rounded-full file:border-2 file:border-[#0F1F1C] file:bg-[#7DF9C1] file:font-bold" />
                  {aadharPreview && <img src={aadharPreview} alt="Aadhar preview" className="w-full max-h-40 object-contain rounded-xl mb-4" style={{ border: "2px solid " + INK }} />}
                  <p className="text-xs text-[#0F1F1C]/50 mb-4">Only the warden can view your Aadhar details.</p>

                  <label className="block text-sm font-extrabold mb-1.5">Parents / guardian mobile (10 digits) *</label>
                  <input type="text" inputMode="numeric" maxLength={10} value={parentPhone} onChange={(e) => setParentPhone(e.target.value.replace(/\D/g, ""))} placeholder="Parents contact number" className="input-field text-sm mb-4" />
                  <label className="block text-sm font-extrabold mb-1.5">College / coaching name *</label>
                  <input type="text" value={college} onChange={(e) => setCollege(e.target.value)} placeholder="Where do you study? e.g. IET DAVV, Allen Kota classes" className="input-field text-sm mb-4" />
                  <label className="block text-sm font-extrabold mb-1.5">Course / class <span className="font-normal text-[#0F1F1C]/50">(optional)</span></label>
                  <input type="text" value={course} onChange={(e) => setCourse(e.target.value)} placeholder="e.g. B.Tech 2nd year, JEE coaching" className="input-field text-sm mb-4" />
                  <label className="block text-sm font-extrabold mb-1.5">Message to warden (optional)</label>
                  <textarea value={requestMessage} onChange={(e) => setRequestMessage(e.target.value)} rows={3} placeholder="Any preference or note..." className="input-field text-sm resize-none mb-4" />

                  <div className="flex gap-3">
                    <button onClick={() => setSelectedRoom(null)} className="flex-1 py-3 bg-white font-extrabold rounded-full text-sm" style={{ border: "2px solid " + INK }}>Cancel</button>
                    <button onClick={handleSendRequest} disabled={submitLoading}
                      className="flex-1 py-3 bg-[#FFC93C] font-extrabold rounded-full text-sm flex items-center justify-center gap-2 disabled:opacity-60" style={{ border: "3px solid " + INK, boxShadow: "3px 3px 0 " + INK }}>
                      {submitLoading ? <div className="w-4 h-4 border-2 border-[#0F1F1C] border-t-transparent rounded-full animate-spin" /> : "Send request"}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default RoomsPage;
