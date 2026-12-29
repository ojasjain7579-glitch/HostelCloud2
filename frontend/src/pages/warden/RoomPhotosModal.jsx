import { useState } from "react";
import { MdClose, MdDelete, MdAddPhotoAlternate } from "react-icons/md";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

const RoomPhotosModal = ({ room, token, onClose, onChanged }) => {
  const [images, setImages] = useState(room.images || []);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const upload = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (files.length === 0) return;
    setError("");
    setBusy(true);
    try {
      const fd = new FormData();
      files.forEach((f) => fd.append("images", f));
      const res = await fetch(`${API}/api/rooms/${room._id}/images`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Upload failed");
      setImages(data.images || []);
      onChanged();
    } catch (err) {
      setError(err.message || "Upload failed");
    }
    setBusy(false);
  };

  const remove = async (name) => {
    setError("");
    setBusy(true);
    try {
      const res = await fetch(`${API}/api/rooms/${room._id}/images/${encodeURIComponent(name)}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Could not delete photo");
      setImages(data.images || []);
      onChanged();
    } catch (err) {
      setError(err.message || "Could not delete photo");
    }
    setBusy(false);
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="font-bold text-[#0F1F1C]">Room {room.roomNumber} photos</h2>
          <button onClick={onClose} className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg">
            <MdClose className="text-xl" />
          </button>
        </div>
        <div className="p-6">
          {error && <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl px-4 py-3 mb-4">{error}</div>}

          <label className={`flex items-center justify-center gap-2 border-2 border-dashed border-[#7DF9C1] bg-[#7DF9C1]/10 rounded-2xl py-6 cursor-pointer font-bold text-[#0F1F1C] text-sm ${busy ? "opacity-60 pointer-events-none" : ""}`}>
            <MdAddPhotoAlternate className="text-2xl" />
            {busy ? "Please wait..." : "Add photos (JPG/PNG/WebP, max 5 MB each, up to 6 at a time)"}
            <input type="file" accept="image/jpeg,image/png,image/webp" multiple className="hidden" onChange={upload} />
          </label>

          {images.length === 0 ? (
            <p className="text-center text-gray-400 text-sm py-10">No photos yet. Upload real photos of this room.</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-5">
              {images.map((name) => (
                <div key={name} className="relative group rounded-xl overflow-hidden border border-gray-200 aspect-[4/3] bg-gray-50">
                  <img src={`${API}/uploads/rooms/${name}`} alt="Room" className="w-full h-full object-cover" />
                  <button
                    onClick={() => remove(name)}
                    disabled={busy}
                    className="absolute top-2 right-2 bg-white/90 hover:bg-red-600 hover:text-white text-red-600 p-1.5 rounded-lg shadow transition-colors"
                    title="Delete photo"
                  >
                    <MdDelete />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RoomPhotosModal;
