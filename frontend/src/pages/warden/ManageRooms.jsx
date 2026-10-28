import { useState, useEffect } from "react";
import Layout from "../../components/common/Layout";
import RoomCard from "../../components/rooms/RoomCard";
import RoomsHero from "../../components/rooms/RoomsHero";
import { useAuth } from "../../context/AuthContext";
import { MdMeetingRoom, MdAdd, MdEdit, MdDelete, MdClose, MdPhotoLibrary } from "react-icons/md";
import RoomPhotosModal from "./RoomPhotosModal";

const INK = "#0F1F1C";
const H = { fontFamily: "'Bricolage Grotesque', sans-serif", letterSpacing: "-0.02em" };
const HAND = { fontFamily: "'Caveat', cursive" };
const API = import.meta.env.VITE_API_URL || "http://localhost:5000";
const BASIC_FAC = ["WiFi", "Study Table", "Study Chair", "Bed with Mattress", "Cupboard", "Attached Bathroom", "Ceiling Fan", "LED Lights", "24x7 Water", "RO Drinking Water", "Geyser (Hot Water)", "Power Backup", "Laundry Access", "CCTV Corridor"];
const PREMIUM_RENT = 7000;
const emptyForm = { roomNumber: "", floor: "", type: "single", capacity: "", rent: "", facilities: "" };
const modalBox = { border: "3px solid " + INK, boxShadow: "6px 6px 0 " + INK };

function ManageRoomsWarden() {
  const { token } = useAuth();
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [photoRoom, setPhotoRoom] = useState(null);

  useEffect(() => { fetchRooms(); }, []);

  const fetchRooms = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(API + "/api/rooms", { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
      const data = await res.json();
      setRooms(res.ok && Array.isArray(data) ? data : []);
    } catch (err) {
      setError("Could not load rooms.");
    } finally {
      setLoading(false);
    }
  };

  const openCreate = () => { setEditingId(null); setForm({ ...emptyForm, facilities: BASIC_FAC.join(", ") }); setModalOpen(true); };
  const openEdit = (room) => {
    setEditingId(room._id);
    setForm({ roomNumber: room.roomNumber, floor: room.floor, type: room.type, capacity: room.capacity, rent: room.rent, facilities: (room.facilities || []).join(", ") });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const payload = {
        roomNumber: form.roomNumber,
        floor: Number(form.floor),
        type: form.type,
        capacity: Number(form.capacity),
        rent: Number(form.rent),
        facilities: (() => { const l = form.facilities ? form.facilities.split(",").map((f) => f.trim()).filter(Boolean) : []; if (!editingId && Number(form.rent) >= PREMIUM_RENT) { ["AC", "Balcony"].forEach((x) => { if (!l.some((y) => y.toLowerCase() === x.toLowerCase())) l.push(x); }); } return l; })(),
      };
      const url = editingId ? `${API}/api/rooms/${editingId}` : `${API}/api/rooms`;
      const res = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Could not save room");
      setSuccessMsg(editingId ? "Room updated." : "Room created.");
      setModalOpen(false);
      fetchRooms();
      setTimeout(() => setSuccessMsg(""), 3000);
    } catch (err) {
      setError(err.message || "Could not save room.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setError("");
    try {
      const res = await fetch(`${API}/api/rooms/${deleteTarget._id}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Could not delete room");
      setSuccessMsg(data.message);
      setDeleteTarget(null);
      fetchRooms();
      setTimeout(() => setSuccessMsg(""), 3000);
    } catch (err) {
      setError(err.message || "Could not delete room.");
      setDeleteTarget(null);
    }
  };

  const total = rooms.length;
  const beds = rooms.reduce((s, r) => s + (r.capacity || 0), 0);
  const used = rooms.reduce((s, r) => s + (r.occupied || 0), 0);
  const lbl = "block text-sm font-extrabold mb-1.5";

  return (
    <Layout title="Manage Rooms">
      <div className="space-y-6">
        <RoomsHero rooms={rooms} label="Your rooms" />
        <div className="flex items-end justify-between flex-wrap gap-4">
          <div>
            <p className="text-3xl text-[#FF6A3D]" style={HAND}>your hostel</p>
            <h2 className="text-3xl font-extrabold" style={H}>Manage rooms</h2>
            <p className="text-sm text-[#0F1F1C]/60 mt-1">{total} rooms {"\u00B7"} {used}/{beds} beds occupied</p>
          </div>
          <button onClick={openCreate} className="flex items-center gap-2 bg-[#FFC93C] font-extrabold px-5 py-3 rounded-full transition-transform hover:-translate-y-0.5" style={{ border: "3px solid " + INK, boxShadow: "3px 3px 0 " + INK }}>
            <MdAdd /> Add room
          </button>
        </div>

        {error && <div className="bg-white text-[#FF6A3D] font-bold text-sm rounded-2xl px-4 py-3" style={{ border: "3px solid " + INK }}>{error}</div>}
        {successMsg && <div className="bg-[#7DF9C1] font-bold text-sm rounded-2xl px-4 py-3" style={{ border: "2px solid " + INK }}>{successMsg}</div>}

        {loading ? (
          <div className="text-center py-20 text-[#0F1F1C]/50">
            <div className="w-10 h-10 border-4 border-[#7DF9C1] border-t-[#0F1F1C] rounded-full animate-spin mx-auto mb-4" />Loading rooms...
          </div>
        ) : rooms.length === 0 ? (
          <div className="bg-white rounded-3xl text-center py-20" style={{ border: "3px solid " + INK, boxShadow: "4px 4px 0 " + INK }}>
            <MdMeetingRoom className="text-6xl opacity-20 mx-auto mb-3" />
            <p className="font-extrabold text-lg" style={H}>No rooms yet</p>
            <p className="text-[#0F1F1C]/60 text-sm">Click "Add room" to create the first one.</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-6">
            {rooms.map((room, i) => (
              <RoomCard key={room._id} room={room} index={i}>
                <div className="grid grid-cols-3 gap-2">
                  <button onClick={() => setPhotoRoom(room)} className="flex items-center justify-center gap-1 bg-[#7DF9C1] font-extrabold text-xs py-2.5 rounded-full" style={{ border: "2px solid " + INK }}><MdPhotoLibrary /> Photos {(room.images || []).length}</button>
                  <button onClick={() => openEdit(room)} className="flex items-center justify-center gap-1 bg-white font-extrabold text-xs py-2.5 rounded-full" style={{ border: "2px solid " + INK }}><MdEdit /> Edit</button>
                  <button onClick={() => setDeleteTarget(room)} disabled={room.occupied > 0} title={room.occupied > 0 ? "Cannot delete a room with students" : ""}
                    className="flex items-center justify-center gap-1 bg-[#FF9A7A] font-extrabold text-xs py-2.5 rounded-full disabled:opacity-40 disabled:cursor-not-allowed" style={{ border: "2px solid " + INK }}><MdDelete /> Delete</button>
                </div>
              </RoomCard>
            ))}
          </div>
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-lg max-h-[90vh] overflow-y-auto" style={modalBox}>
            <div className="flex items-center justify-between px-6 py-4" style={{ borderBottom: "3px solid " + INK }}>
              <h2 className="font-extrabold text-xl" style={H}>{editingId ? "Edit room" : "Add room"}</h2>
              <button onClick={() => setModalOpen(false)} className="p-1.5 hover:bg-[#F5F7F2] rounded-lg"><MdClose className="text-xl" /></button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={lbl}>Room number</label>
                  <input type="text" required disabled={!!editingId} value={form.roomNumber} onChange={(e) => setForm({ ...form, roomNumber: e.target.value })} className="input-field text-sm disabled:bg-gray-100" />
                </div>
                <div>
                  <label className={lbl}>Floor</label>
                  <input type="number" required value={form.floor} onChange={(e) => setForm({ ...form, floor: e.target.value })} className="input-field text-sm" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={lbl}>Type</label>
                  <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="input-field text-sm">
                    <option value="single">Single</option><option value="double">Double</option><option value="triple">Triple</option><option value="four">Four</option>
                  </select>
                </div>
                <div>
                  <label className={lbl}>Capacity</label>
                  <input type="number" required min="1" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} className="input-field text-sm" />
                </div>
              </div>
              <div>
                <label className={lbl}>Rent ({"\u20B9"}/month)</label>
                <input type="number" required min="0" value={form.rent} onChange={(e) => setForm({ ...form, rent: e.target.value })} className="input-field text-sm" />
              </div>
              <div>
                <label className={lbl}>Facilities (comma separated)</label>
                <input type="text" placeholder="WiFi, Attached Bathroom, AC" value={form.facilities} onChange={(e) => setForm({ ...form, facilities: e.target.value })} className="input-field text-sm" />
              </div>
              <button type="submit" disabled={saving} className="btn-primary text-sm w-full disabled:opacity-60">{saving ? "Saving..." : editingId ? "Save changes" : "Create room"}</button>
            </form>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-sm" style={modalBox}>
            <div className="flex items-center justify-between px-6 py-4" style={{ borderBottom: "3px solid " + INK }}>
              <h2 className="font-extrabold text-xl" style={H}>Delete room</h2>
              <button onClick={() => setDeleteTarget(null)} className="p-1.5 hover:bg-[#F5F7F2] rounded-lg"><MdClose className="text-xl" /></button>
            </div>
            <div className="p-6">
              <p className="text-sm">Delete Room <b>{deleteTarget.roomNumber}</b>? This cannot be undone.</p>
              <div className="flex gap-3 pt-5">
                <button onClick={() => setDeleteTarget(null)} className="flex-1 py-3 bg-white font-extrabold rounded-full text-sm" style={{ border: "2px solid " + INK }}>Cancel</button>
                <button onClick={handleDelete} className="flex-1 py-3 bg-[#FF6A3D] text-white font-extrabold rounded-full text-sm" style={{ border: "2px solid " + INK }}>Delete</button>
              </div>
            </div>
          </div>
        </div>
      )}
      {photoRoom && <RoomPhotosModal room={photoRoom} token={token} onClose={() => setPhotoRoom(null)} onChanged={fetchRooms} />}
    </Layout>
  );
}

export default ManageRoomsWarden;
