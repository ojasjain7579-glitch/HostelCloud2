import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useApi, API } from "../ui/Premium";
import { AuthImg } from "../ui/Desk";
import { ago } from "../ui/Hz";
import { MdArrowForward } from "react-icons/md";

const CSS = `
.ms2-r{display:flex;gap:14px;overflow-x:auto;padding:4px 2px 10px;scroll-snap-type:x proximity}
.ms2-c{position:relative;flex:none;width:230px;height:170px;border-radius:20px;overflow:hidden;background:var(--soft);scroll-snap-align:start;color:#fff;box-shadow:var(--sh);animation:hz-up .5s backwards;animation-delay:calc(var(--i,0)*60ms);transition:transform .22s}
.ms2-c:hover{transform:translateY(-5px)}
.ms2-c img,.ms2-c .dk-ph{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.ms2-c::after{content:"";position:absolute;inset:0;background:linear-gradient(0deg,rgba(5,10,20,.78),transparent 58%)}
.ms2-t{position:absolute;left:14px;right:14px;bottom:12px;z-index:2}
.ms2-t b{display:block;font:800 15px 'Sora',sans-serif;letter-spacing:-.02em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ms2-t small{font-size:12px;opacity:.8}
`;

export default function HostelMomentsStrip() {
  const { token } = useAuth();
  const api = useApi(token);
  const [list, setList] = useState(null);
  useEffect(() => { api("/api/moments").then((r) => setList(r.ok && Array.isArray(r.data) ? r.data.filter((m) => (m.images || []).length).slice(0, 8) : [])); }, [api]);
  if (!list || list.length === 0) return null;
  return (
    <div>
      <style>{CSS}</style>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
        <p className="hz-h">From your hostel</p>
        <Link to="/student/moments" className="hz-more" style={{ marginTop: 0 }}>All moments <MdArrowForward /></Link>
      </div>
      <div className="ms2-r">
        {list.map((m, i) => (
          <Link key={m._id} to="/student/moments" className="ms2-c" style={{ "--i": i }}>
            <AuthImg src={API + "/api/moments/" + m._id + "/image/0"} alt={m.title} />
            <div className="ms2-t"><b>{m.title}</b><small>{ago(m.createdAt)}</small></div>
          </Link>
        ))}
      </div>
    </div>
  );
}
