import { useState, useEffect } from "react";
import Layout from "../../components/common/Layout";
import { useAuth } from "../../context/AuthContext";
import { MdCelebration, MdAdd, MdDelete, MdClose, MdCloudUpload, MdPerson, MdPhotoLibrary } from "react-icons/md";

const categoryTone = {
  festival: "bg-[#FFC93C] text-[#0F1F1C] border-[#FFC93C]",
  trip: "bg-[#7DF9C1] text-[#0F1F1C] border-[#7DF9C1]",
  party: "bg-[#FF6A3D] text-white border-[#FF6A3D]",
  other: "bg-white text-[#0F1F1C] border-gray-300",
};

function usePhotoSrc(momentId, index, token) {
  const [src, setSrc] = useState("");
  useEffect(() => {
    let revoked = false;
    let objectUrl = "";
    (async () => {
      try {
        const res = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/moments/${momentId}/image/${index}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const blob = await res.blob();
        objectUrl = URL.createObjectURL(blob);
        if (!revoked) setSrc(objectUrl);
      } catch (err) {}
    })();
    return () => {
      revoked = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [momentId, index, token]);
  return src;
}

function Polaroid({ momentId, index, token, rotate, z, offset }) {
  const src = usePhotoSrc(momentId, index, token);
  return (
    <div
      className="absolute bg-white p-2 pb-5 rounded-sm shadow-xl w-28 md:w-32"
      style={{ transform: `rotate(${rotate}deg) translateX(${offset}px)`, zIndex: z, top: 10 }}
    >
      <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-[#FFC93C] shadow" />
      {src ? (
        <img src={src} alt="" className="w-full h-24 md:h-28 object-cover" />
      ) : (
        <div className="w-full h-24 md:h-28 bg-gray-100 animate-pulse" />
      )}
    </div>
  );
}

function MomentCard({ moment, token, i, onDelete }) {
  const count = moment.images.length;
  return (
    <div className="hc-tilt-card bg-white/0 pt-16 pb-5 px-4 relative" style={{ animationDelay: `${i * 70}ms` }}>
      <button
        onClick={() => onDelete(moment)}
        className="absolute top-2 right-2 z-10 text-gray-300 hover:text-red-500 p-1.5 rounded-lg hover:bg-red-50 bg-white/80"
      >
        <MdDelete />
      </button>
      <div className="relative h-36 flex items-center justify-center">
        {count > 2 && <Polaroid momentId={moment._id} index={2} token={token} rotate={10} z={1} offset={18} />}
        {count > 1 && <Polaroid momentId={moment._id} index={1} token={token} rotate={-8} z={2} offset={-14} />}
        <Polaroid momentId={moment._id} index={0} token={token} rotate={2} z={3} offset={2} />
      </div>
      <div className="text-center mt-4">
        <h3 className="font-accent italic text-2xl text-[#0F1F1C]">{moment.title}</h3>
        <span className={`inline-block mt-2 text-[11px] font-display px-3 py-1 rounded-full border-2 border-dashed capitalize ${categoryTone[moment.category]}`}>
          {moment.category}
        </span>
        <p className="text-xs text-gray-400 mt-2 flex items-center justify-center gap-1">
          <MdPerson /> {moment.postedBy?.name} &middot; <MdPhotoLibrary className="text-xs" /> {count}
        </p>
      </div>
    </div>
  );
}

function MomentsWarden() {
  const { token } = useAuth();
  const [moments, setMoments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("festival");
  const [files, setFiles] = useState([]);
  const [posting, setPosting] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    fetchMoments();
  }, []);

  const fetchMoments = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/moments`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setMoments(data);
    } catch (err) {
      setError("Could not load moments.");
    } finally {
      setLoading(false);
    }
  };

  const handleFiles = (e) => {
    const picked = Array.from(e.target.files || []).slice(0, 6);
    setFiles(picked);
  };

  const handlePost = async (e) => {
    e.preventDefault();
    if (files.length === 0) {
      setError("Please choose at least one photo");
      return;
    }
    setPosting(true);
    setError("");
    try {
      const formData = new FormData();
      formData.append("title", title);
      formData.append("category", category);
      files.forEach((f) => formData.append("images", f));

      const res = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/moments`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Could not post moment");
      setModalOpen(false);
      setTitle("");
      setCategory("festival");
      setFiles([]);
      fetchMoments();
    } catch (err) {
      setError(err.message || "Could not post moment.");
    } finally {
      setPosting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/moments/${deleteTarget._id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      setDeleteTarget(null);
      fetchMoments();
    } catch (err) {
      setError("Could not delete moment.");
      setDeleteTarget(null);
    }
  };

  return (
    <Layout title="Moments">
      <div className="space-y-0 -m-4 lg:-m-8">
        <div className="bg-[#15131F] rounded-2xl p-8 relative overflow-hidden mb-8 mx-4 lg:mx-8 mt-4 lg:mt-8">
          <div className="absolute -top-16 -right-16 w-56 h-56 rounded-full bg-[#A78BFA]/15 blur-3xl hc-float" />
          <div className="absolute bottom-0 left-10 w-40 h-40 rounded-full bg-[#FFC93C]/15 blur-3xl hc-float" style={{ animationDelay: "0.6s" }} />
          <div className="relative flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 bg-white/10 text-[#7DF9C1] text-xs font-semibold px-3 py-1 rounded-full">
                <MdCelebration className="text-sm" /> share the vibe
              </span>
              <h1 className="font-display text-4xl md:text-6xl text-white mt-4">
                Hostel <span className="hc-gradient-text">Moments</span>
              </h1>
              <p className="text-white/60 mt-2 max-w-md text-sm">
                Give your hostel main-character energy. Post the festivals, trips and parties that make students never want to check out.
              </p>
            </div>
            <button
              onClick={() => setModalOpen(true)}
              className="group relative inline-flex items-center gap-2 bg-[#7DF9C1] text-[#0F1F1C] font-bold px-6 py-3 rounded-full hover:scale-105 transition-all shadow-lg overflow-hidden"
            >
              <span className="absolute inset-0 bg-white/40 -translate-x-full group-hover:translate-x-full transition-transform duration-700 skew-x-12" />
              <MdAdd className="relative z-10" /> <span className="relative z-10">New Moment</span>
            </button>
          </div>
        </div>

        <div className="px-4 lg:px-8 pb-6">
          {error && <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl px-4 py-3 mb-4">{error}</div>}

          {loading ? (
            <div className="text-center py-20 text-gray-400">
              <div className="w-10 h-10 border-4 border-[#7DF9C1]/50 border-t-[#0E9F6E] rounded-full animate-spin mx-auto mb-4" />
              Loading moments...
            </div>
          ) : moments.length === 0 ? (
            <div className="card text-center py-20">
              <MdCelebration className="text-6xl text-gray-200 mx-auto mb-4" />
              <p className="font-bold text-gray-700 text-lg mb-1">No Moments Yet</p>
              <p className="text-gray-400 text-sm">Click "New Moment" to share the first one.</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {moments.map((m, i) => (
                <MomentCard key={m._id} moment={m} token={token} i={i} onDelete={setDeleteTarget} />
              ))}
            </div>
          )}
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="hc-pop-in bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h2 className="font-bold text-gray-800">New Moment</h2>
              <button onClick={() => setModalOpen(false)} className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg">
                <MdClose className="text-xl" />
              </button>
            </div>
            <form onSubmit={handlePost} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Diwali Night 2026"
                  className="input-field text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Category</label>
                <select value={category} onChange={(e) => setCategory(e.target.value)} className="input-field text-sm">
                  <option value="festival">Festival</option>
                  <option value="trip">Trip</option>
                  <option value="party">Party</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Photos <span className="font-normal text-gray-400">(up to 6, JPG/PNG/WebP, max 5 MB each)</span>
                </label>
                <label className="flex items-center justify-center gap-2 border-2 border-dashed border-gray-300 rounded-xl py-6 cursor-pointer hover:border-[#7DF9C1] hover:bg-[#7DF9C1]/5 transition-colors">
                  <MdCloudUpload className="text-2xl text-gray-400" />
                  <span className="text-sm text-gray-500">{files.length > 0 ? `${files.length} photo(s) selected` : "Click to choose photos"}</span>
                  <input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={handleFiles} className="hidden" />
                </label>
              </div>
              <button type="submit" disabled={posting} className="btn-primary text-sm w-full disabled:opacity-60">
                {posting ? "Posting..." : "Post Moment"}
              </button>
            </form>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h2 className="font-bold text-gray-800">Delete Moment</h2>
              <button onClick={() => setDeleteTarget(null)} className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg">
                <MdClose className="text-xl" />
              </button>
            </div>
            <div className="p-6">
              <p className="text-sm text-gray-600">
                Delete <span className="font-semibold text-gray-800">{deleteTarget.title}</span> and its photos?
              </p>
              <div className="flex gap-3 pt-5">
                <button onClick={() => setDeleteTarget(null)} className="flex-1 py-2.5 border border-gray-300 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 text-sm">
                  Cancel
                </button>
                <button onClick={handleDelete} className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-xl text-sm">
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}

export default MomentsWarden;

