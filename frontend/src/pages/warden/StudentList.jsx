import { useState, useEffect, useMemo } from "react";
import Layout from "../../components/common/Layout";
import { useAuth } from "../../context/AuthContext";
import {
  MdSearch, MdPhone, MdEdit, MdPersonRemove, MdClose, MdCheck, MdVisibility, MdVisibilityOff, MdImage, MdPeople, MdMeetingRoom,
  MdSchool, MdFamilyRestroom, MdContentCopy, MdDownload, MdBadge, MdVerified, MdChat, MdZoomIn, MdZoomOut, MdRotateRight,
  MdCloudUpload, MdGppGood, MdGppBad,
} from "react-icons/md";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";
const INK = "#0F1F1C";
const COLORS = ["#12B886", "#F59F00", "#FF6A3D", "#228BE6", "#7950F2", "#E64980"];
const mask = (a) => { const d = String(a || "").replace(/\D/g, ""); return d.length === 12 ? "XXXX XXXX " + d.slice(8) : "Not added"; };
const full = (a) => { const d = String(a || "").replace(/\D/g, ""); return d.length === 12 ? d.replace(/(\d{4})(?=\d)/g, "$1 ") : "Not added"; };
const hue = (id) => COLORS[String(id).split("").reduce((s, c) => s + c.charCodeAt(0), 0) % COLORS.length];
const pctOf = (s) => [s.phone, s.parentPhone, s.college, s.aadharNumber, s.hasAadhar].filter(Boolean).length * 20;
const HEAD = { fontFamily: "'Sora','Plus Jakarta Sans',sans-serif", letterSpacing: "-0.03em" };

function Num({ to }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    let raf; const t0 = performance.now();
    const tick = (t) => { const p = Math.min(1, (t - t0) / 900); setV(Math.round((Number(to) || 0) * (1 - Math.pow(1 - p, 3)))); if (p < 1) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to]);
  return <span>{v}</span>;
}

function Ring({ pct, color, children }) {
  const [go, setGo] = useState(false);
  useEffect(() => { const t = setTimeout(() => setGo(true), 200); return () => clearTimeout(t); }, []);
  const R = 30, CI = 2 * Math.PI * R;
  return (
    <div className="relative flex-shrink-0" style={{ width: 72, height: 72 }}>
      <svg width="72" height="72" viewBox="0 0 72 72" className="absolute inset-0">
        <circle cx="36" cy="36" r={R} fill="none" stroke="#E6ECE7" strokeWidth="5" />
        <circle cx="36" cy="36" r={R} fill="none" stroke={color} strokeWidth="5" strokeLinecap="round" transform="rotate(-90 36 36)" strokeDasharray={(go ? (pct / 100) * CI : 0) + " " + CI} style={{ transition: "stroke-dasharray 1.3s cubic-bezier(.2,.8,.2,1)" }} />
      </svg>
      <div className="absolute rounded-full flex items-center justify-center font-extrabold text-xl text-white" style={{ inset: 9, background: color, ...HEAD }}>{children}</div>
    </div>
  );
}

const IB = ({ onClick, href, title, children, color = INK }) => {
  const cls = "sx-ib w-8 h-8 rounded-lg flex items-center justify-center text-base";
  const st = { color, background: "#fff", border: "1.5px solid #D9E2DB" };
  return href
    ? <a href={href} title={title} target={href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className={cls} style={st}>{children}</a>
    : <button type="button" onClick={onClick} title={title} className={cls} style={st}>{children}</button>;
};

function Tile({ icon, label, color, children, actions, wide }) {
  return (
    <div className={"flex items-center gap-2.5 rounded-xl px-3 py-2.5 " + (wide ? "col-span-2" : "")} style={{ background: "#F6F8F5", border: "1px solid #E3E9E4" }}>
      <span className="w-9 h-9 rounded-lg flex items-center justify-center text-lg flex-shrink-0" style={{ background: color + "1F", color }}>{icon}</span>
      <div className="min-w-0 flex-1">
        <p className="text-[10px] font-bold tracking-widest uppercase" style={{ color: "#6B7B73" }}>{label}</p>
        <div className="text-sm font-bold break-words" style={{ color: INK }}>{children}</div>
      </div>
      {actions && <div className="flex gap-1 flex-shrink-0">{actions}</div>}
    </div>
  );
}

const NA = <span style={{ color: "#A3B0A9", fontWeight: 600 }}>Not added</span>;

function StudentList() {
  const { token } = useAuth();
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("all");
  const [roomF, setRoomF] = useState("all");
  const [sort, setSort] = useState("room");
  const [shown, setShown] = useState({});
  const [edit, setEdit] = useState(null);
  const [file, setFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [confirm, setConfirm] = useState(null);
  const [removing, setRemoving] = useState(false);
  const [doc, setDoc] = useState(null);
  const auth = { Authorization: "Bearer " + token };

  useEffect(() => { load(); }, []);
  useEffect(() => () => { if (doc && doc.url) URL.revokeObjectURL(doc.url); }, [doc && doc.url]);

  const say = (m) => { setToast(m); setTimeout(() => setToast(""), 2200); };
  const copy = (txt, what) => { try { navigator.clipboard.writeText(String(txt)); say(what + " copied"); } catch (e) { say("Could not copy"); } };

  const load = async () => {
    setLoading(true); setError("");
    try {
      const res = await fetch(API + "/api/rooms/students-full", { headers: auth, cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to load students");
      setRooms(Array.isArray(data) ? data : []);
    } catch (err) { setError(err.message || "Could not load students."); }
    setLoading(false);
  };

  const openAadhar = async (s) => {
    setDoc({ id: s._id, name: s.name, url: "", loading: true, err: "", z: 1, rot: 0, student: s });
    try {
      const res = await fetch(API + "/api/rooms/aadhar-file/" + s._id, { headers: auth });
      if (!res.ok) { const j = await res.json().catch(() => ({})); throw new Error(j.message || "Could not load the Aadhar image (error " + res.status + ")"); }
      const blob = await res.blob();
      if (!blob.type.startsWith("image/")) throw new Error("The server did not return an image.");
      setDoc({ id: s._id, name: s.name, url: URL.createObjectURL(blob), loading: false, err: "", z: 1, rot: 0, student: s });
    } catch (err) { setDoc({ id: s._id, name: s.name, url: "", loading: false, err: err.message, z: 1, rot: 0, student: s }); }
  };

  const remove = async () => {
    setRemoving(true);
    try {
      const res = await fetch(API + "/api/rooms/remove-student/" + confirm.id, { method: "DELETE", headers: auth });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Could not remove student");
      setConfirm(null); say(data.message); load();
    } catch (err) { setError(err.message); setConfirm(null); }
    setRemoving(false);
  };

  const save = async () => {
    setError("");
    const num = (edit.aadharNumber || "").replace(/\s+/g, "");
    if (num && !/^\d{12}$/.test(num)) return setError("Aadhar number must be exactly 12 digits");
    if (edit.parentPhone && !/^\d{10}$/.test(edit.parentPhone)) return setError("Parents mobile must be exactly 10 digits");
    setSaving(true);
    try {
      const fd = new FormData();
      if (num) fd.append("aadharNumber", num);
      fd.append("parentPhone", edit.parentPhone); fd.append("college", edit.college); fd.append("course", edit.course);
      if (file) fd.append("aadharImage", file);
      const res = await fetch(API + "/api/rooms/kyc-update/" + edit.id, { method: "POST", headers: auth, body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Could not save");
      setEdit(null); setFile(null); say("Details saved"); load();
    } catch (err) { setError(err.message); }
    setSaving(false);
  };

  const rows = useMemo(() => {
    const out = [];
    rooms.forEach((r) => (r.students || []).forEach((s) => out.push({ ...s, roomNumber: r.roomNumber, roomType: r.type })));
    return out;
  }, [rooms]);
  const complete = rows.filter((s) => pctOf(s) === 100).length;
  const kycMissing = rows.filter((s) => !s.hasAadhar).length;
  const roomList = Array.from(new Set(rows.map((s) => s.roomNumber))).sort();

  const list = rows
    .filter((s) => (filter === "all" || (filter === "kyc" ? !s.hasAadhar : filter === "missing" ? pctOf(s) < 100 : pctOf(s) === 100)) && (roomF === "all" || s.roomNumber === roomF) && (!q.trim() || (s.name + " " + s.email + " " + s.roomNumber + " " + (s.college || "") + " " + (s.phone || "")).toLowerCase().includes(q.trim().toLowerCase())))
    .sort((a, b) => (sort === "name" ? String(a.name).localeCompare(String(b.name)) : sort === "missing" ? pctOf(a) - pctOf(b) : String(a.roomNumber).localeCompare(String(b.roomNumber), undefined, { numeric: true })));

  const exportCsv = () => {
    const esc = (v) => '"' + String(v == null ? "" : v).replace(/"/g, '""') + '"';
    const head = ["Name", "Email", "Room", "Student mobile", "Parents mobile", "College / coaching", "Course", "Aadhar (masked)", "Aadhar photo"];
    const body = list.map((s) => [s.name, s.email, s.roomNumber, s.phone, s.parentPhone, s.college, s.course, mask(s.aadharNumber), s.hasAadhar ? "Uploaded" : "Missing"].map(esc).join(","));
    const blob = new Blob([[head.map(esc).join(",")].concat(body).join("\n")], { type: "text/csv" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "students.csv"; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 500);
    say("Exported " + list.length + " students");
  };

  const spot = (e) => {
    const el = e.currentTarget, r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    el.style.setProperty("--mx", x * 100 + "%"); el.style.setProperty("--my", y * 100 + "%");
    el.style.transform = "perspective(1000px) rotateY(" + (x - 0.5) * 4 + "deg) rotateX(" + (0.5 - y) * 4 + "deg) translateY(-5px)";
  };
  const unspot = (e) => { e.currentTarget.style.transform = "none"; };
  const openEdit = (s) => { setFile(null); setEdit({ id: s._id, name: s.name, aadharNumber: "", parentPhone: s.parentPhone || "", college: s.college || "", course: s.course || "" }); };

  const tiles = [["Students", rows.length, <MdPeople />, "#7DF9C1"], ["Rooms in use", rooms.length, <MdMeetingRoom />, "#FFC93C"], ["Aadhar missing", kycMissing, <MdGppBad />, "#FF8A5C"], ["Complete profiles", complete, <MdVerified />, "#6CC4FF"]];
  const modal = { background: "#fff", color: INK, border: "3px solid " + INK, borderRadius: 24, boxShadow: "7px 7px 0 " + INK };

  return (
    <Layout title="Students">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
        .sx{font-family:'Plus Jakarta Sans',system-ui,sans-serif;color:${INK}}
        @keyframes sxIn{from{opacity:0;transform:translateY(26px) scale(.96)}to{opacity:1;transform:none}}
        @keyframes sxAur{0%,100%{transform:translate(0,0) scale(1)}50%{transform:translate(36px,-24px) scale(1.15)}}
        @keyframes sxGrad{0%{background-position:0% 50%}100%{background-position:200% 50%}}
        @keyframes sxShim{from{background-position:-300px 0}to{background-position:300px 0}}
        @keyframes sxToast{from{opacity:0;transform:translate(-50%,16px)}to{opacity:1;transform:translate(-50%,0)}}
        @keyframes sxPop{from{opacity:0;transform:scale(.92) translateY(14px)}to{opacity:1;transform:none}}
        @keyframes sxPulse{0%,100%{box-shadow:0 0 0 0 rgba(18,184,134,.5)}50%{box-shadow:0 0 0 7px rgba(18,184,134,0)}}
        .sx-in{animation:sxIn .6s cubic-bezier(.2,.8,.2,1) both}
        .sx-pop{animation:sxPop .3s cubic-bezier(.2,.8,.2,1) both}
        .sx-aur{animation:sxAur 12s ease-in-out infinite}
        .sx-title{background:linear-gradient(90deg,#7DF9C1,#FFC93C,#FF8A5C,#7DF9C1);background-size:200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:sxGrad 6s linear infinite}
        .sx-skel{background:linear-gradient(90deg,#E9EEEA 0,#F5F8F5 150px,#E9EEEA 300px);background-size:600px 100%;animation:sxShim 1.4s linear infinite}
        .sx-ok{animation:sxPulse 2s ease-out infinite}
        .sx-card{position:relative;overflow:hidden;background:#fff;border:2px solid ${INK};border-radius:24px;box-shadow:5px 5px 0 ${INK};transition:transform .2s ease-out,box-shadow .25s}
        .sx-card::before{content:"";position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .3s;background:radial-gradient(380px circle at var(--mx,50%) var(--my,50%),var(--c2),transparent 60%)}
        .sx-card:hover::before{opacity:1}
        .sx-card:hover{box-shadow:8px 8px 0 var(--c)}
        .sx-card>*{position:relative}
        .sx-ib{transition:transform .15s,background .15s}.sx-ib:hover{transform:translateY(-2px);background:#EAF7F1!important}
        .sx-btn{transition:transform .15s,box-shadow .15s}.sx-btn:hover{transform:translateY(-2px)}.sx-btn:active{transform:scale(.96)}
        .sx-chip{transition:transform .15s}.sx-chip:hover{transform:translateY(-2px)}
        @media (prefers-reduced-motion: reduce){.sx-in,.sx-pop,.sx-aur,.sx-title,.sx-skel,.sx-ok{animation:none}.sx-card,.sx-ib,.sx-btn,.sx-chip{transition:none}}
      `}</style>

      <div className="sx space-y-6">
        <div className="relative overflow-hidden rounded-3xl p-6 md:p-8 text-white" style={{ background: "linear-gradient(135deg,#0F1F1C 0%,#16302B 60%,#1B3D35 100%)", border: "3px solid " + INK, boxShadow: "6px 6px 0 #7DF9C1" }}>
          <span className="sx-aur absolute -top-24 -right-16 w-80 h-80 rounded-full" style={{ background: "radial-gradient(circle,rgba(125,249,193,.35),transparent 65%)" }} />
          <span className="sx-aur absolute -bottom-28 left-1/3 w-72 h-72 rounded-full" style={{ background: "radial-gradient(circle,rgba(255,201,60,.22),transparent 65%)", animationDelay: "-5s" }} />
          <div className="relative flex items-end justify-between flex-wrap gap-4">
            <div>
              <p className="text-xs font-bold tracking-[0.2em] uppercase" style={{ color: "#7DF9C1" }}>Warden panel</p>
              <h2 className="sx-title text-4xl md:text-5xl font-extrabold mt-1" style={HEAD}>Students</h2>
              <p className="text-sm mt-1" style={{ color: "#B9CBC3" }}>Contacts, parents and KYC documents. Visible only to you.</p>
            </div>
            <button onClick={exportCsv} disabled={!list.length} className="sx-btn flex items-center gap-2 font-extrabold text-sm px-5 py-3 rounded-full disabled:opacity-40" style={{ background: "#FFC93C", color: INK, border: "2px solid #fff", boxShadow: "3px 3px 0 #7DF9C1" }}><MdDownload /> Export CSV</button>
          </div>
          <div className="relative mt-6 grid grid-cols-2 lg:grid-cols-4 gap-4">
            {tiles.map(([l, v, ic, c], i) => (
              <div key={l} className="sx-in rounded-2xl p-4 flex items-center gap-3" style={{ background: "rgba(255,255,255,.08)", border: "1px solid rgba(255,255,255,.18)", animationDelay: i * 80 + "ms" }}>
                <span className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl" style={{ background: c, color: INK }}>{ic}</span>
                <div><p className="text-3xl font-extrabold leading-none" style={HEAD}><Num to={v} /></p><p className="text-xs font-semibold mt-1" style={{ color: "#B9CBC3" }}>{l}</p></div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-3 flex-wrap rounded-2xl p-3 bg-white" style={{ border: "2px solid " + INK, boxShadow: "4px 4px 0 " + INK }}>
          <div className="relative flex-1 min-w-[220px]">
            <MdSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-lg" style={{ color: "#6B7B73" }} />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, email, room, mobile or college" className="w-full rounded-xl pl-10 pr-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#7DF9C1]" style={{ background: "#F6F8F5", border: "1.5px solid #D9E2DB" }} />
          </div>
          {[["all", "All"], ["kyc", "Aadhar missing"], ["missing", "Incomplete"], ["complete", "Complete"]].map(([k, l]) => (
            <button key={k} onClick={() => setFilter(k)} className="sx-chip px-4 py-2 rounded-full text-sm font-bold" style={filter === k ? { background: INK, color: "#7DF9C1", border: "1.5px solid " + INK } : { background: "#fff", color: INK, border: "1.5px solid #D9E2DB" }}>{l}</button>
          ))}
          <select value={roomF} onChange={(e) => setRoomF(e.target.value)} className="rounded-full px-4 py-2 text-sm font-bold outline-none bg-white" style={{ border: "1.5px solid #D9E2DB" }}>
            <option value="all">All rooms</option>
            {roomList.map((r) => <option key={r} value={r}>Room {r}</option>)}
          </select>
          <select value={sort} onChange={(e) => setSort(e.target.value)} className="rounded-full px-4 py-2 text-sm font-bold outline-none bg-white" style={{ border: "1.5px solid #D9E2DB" }}>
            <option value="room">Sort: Room</option>
            <option value="name">Sort: Name</option>
            <option value="missing">Sort: Least complete</option>
          </select>
        </div>

        {error && <div className="rounded-xl px-4 py-3 text-sm font-bold bg-white" style={{ border: "2px solid #FF6A3D", color: "#D9421A" }}>{error}</div>}

        {loading ? (
          <div className="grid lg:grid-cols-2 2xl:grid-cols-3 gap-5">
            {[0, 1, 2].map((i) => <div key={i} className="sx-skel rounded-3xl" style={{ height: 380, border: "2px solid #DDE5DF" }} />)}
          </div>
        ) : list.length === 0 ? (
          <div className="text-center py-16 rounded-3xl bg-white" style={{ border: "2px solid " + INK, boxShadow: "5px 5px 0 " + INK }}>
            <MdPeople className="text-5xl mx-auto mb-2 opacity-30" />
            <p className="font-bold">{rows.length ? "No students match your filters." : "No students allotted yet."}</p>
            <p className="text-sm" style={{ color: "#6B7B73" }}>{rows.length ? "Try clearing the search or filters." : "Approve a room request to see students here."}</p>
          </div>
        ) : (
          <div className="grid lg:grid-cols-2 2xl:grid-cols-3 gap-6">
            {list.map((s, i) => {
              const c = hue(s._id), pct = pctOf(s);
              return (
                <div key={s._id} onMouseMove={spot} onMouseLeave={unspot} className="sx-in sx-card" style={{ "--c": c, "--c2": c + "26", animationDelay: Math.min(i, 12) * 60 + "ms" }}>
                  <div className="h-2" style={{ background: "linear-gradient(90deg," + c + ",#FFC93C)" }} />
                  <div className="p-5">
                    <div className="flex items-center gap-4">
                      <Ring pct={pct} color={c}>{s.name && s.name.charAt(0).toUpperCase()}</Ring>
                      <div className="min-w-0 flex-1">
                        <p className="text-lg font-extrabold truncate" style={HEAD}>{s.name}</p>
                        <p className="text-xs truncate" style={{ color: "#6B7B73" }}>{s.email}</p>
                      </div>
                      <span className="text-xs font-extrabold px-3 py-1.5 rounded-full text-white flex-shrink-0" style={{ background: INK }}>Room {s.roomNumber}</span>
                    </div>

                    <div className="flex flex-wrap gap-1.5 mt-3">
                      <span className="text-[11px] font-bold px-2.5 py-1 rounded-full capitalize" style={{ background: "#F0F3EF", border: "1px solid #DDE5DF" }}>{s.roomType}</span>
                      <span className={(s.hasAadhar ? "sx-ok " : "") + "text-[11px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1"} style={s.hasAadhar ? { background: "#DDF7EC", color: "#0B8A63" } : { background: "#FFE5DC", color: "#D9421A" }}>{s.hasAadhar ? <MdGppGood /> : <MdGppBad />} {s.hasAadhar ? "Aadhar uploaded" : "Aadhar missing"}</span>
                      <span className="text-[11px] font-bold px-2.5 py-1 rounded-full" style={{ background: pct === 100 ? "#DDF7EC" : "#FFF3CC", color: pct === 100 ? "#0B8A63" : "#946200" }}>{pct}% complete</span>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-2.5">
                      <Tile wide icon={<MdPhone />} label="Student mobile" color="#12B886" actions={s.phone ? [<IB key="c" href={"tel:" + s.phone} title="Call" color="#12B886"><MdPhone /></IB>, <IB key="x" onClick={() => copy(s.phone, "Mobile")} title="Copy"><MdContentCopy /></IB>] : null}><span style={{ whiteSpace: "nowrap", letterSpacing: ".02em" }}>{s.phone || NA}</span></Tile>
                      <Tile wide icon={<MdFamilyRestroom />} label="Parents mobile" color="#F59F00" actions={s.parentPhone ? [<IB key="c" href={"tel:" + s.parentPhone} title="Call parents" color="#F59F00"><MdPhone /></IB>, <IB key="w" href={"https://wa.me/91" + s.parentPhone} title="WhatsApp parents" color="#12B886"><MdChat /></IB>] : null}><span style={{ whiteSpace: "nowrap", letterSpacing: ".02em" }}>{s.parentPhone || NA}</span></Tile>
                      <Tile wide icon={<MdSchool />} label="College / coaching" color="#E64980">{s.college ? s.college + (s.course ? " (" + s.course + ")" : "") : NA}</Tile>
                      <Tile wide icon={<MdBadge />} label="Aadhar number" color="#228BE6" actions={s.aadharNumber ? [<IB key="e" onClick={() => setShown({ ...shown, [s._id]: !shown[s._id] })} title={shown[s._id] ? "Hide" : "Show"}>{shown[s._id] ? <MdVisibilityOff /> : <MdVisibility />}</IB>, shown[s._id] ? <IB key="x" onClick={() => copy(String(s.aadharNumber).replace(/\D/g, ""), "Aadhar number")} title="Copy"><MdContentCopy /></IB> : null] : null}>
                        <span className="font-mono tracking-wide">{shown[s._id] ? full(s.aadharNumber) : mask(s.aadharNumber)}</span>
                      </Tile>
                    </div>

                    <div className="mt-4 grid grid-cols-3 gap-2">
                      <button onClick={() => openAadhar(s)} className="sx-btn flex items-center justify-center gap-1.5 text-xs font-extrabold py-2.5 rounded-full" style={{ background: "#FFC93C", border: "2px solid " + INK, boxShadow: "2px 2px 0 " + INK }}><MdImage /> Aadhar</button>
                      <button onClick={() => openEdit(s)} className="sx-btn flex items-center justify-center gap-1.5 text-xs font-extrabold py-2.5 rounded-full" style={{ background: "#7DF9C1", border: "2px solid " + INK, boxShadow: "2px 2px 0 " + INK }}><MdEdit /> Update</button>
                      <button onClick={() => setConfirm({ id: s._id, name: s.name, roomNumber: s.roomNumber })} className="sx-btn flex items-center justify-center gap-1.5 text-xs font-extrabold py-2.5 rounded-full text-white" style={{ background: "#FF6A3D", border: "2px solid " + INK, boxShadow: "2px 2px 0 " + INK }}><MdPersonRemove /> Remove</button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {toast && <div className="fixed bottom-6 left-1/2 z-[80] px-5 py-3 rounded-full font-bold text-sm" style={{ background: INK, color: "#7DF9C1", animation: "sxToast .3s ease both", boxShadow: "0 10px 30px rgba(0,0,0,.3)" }}><MdCheck className="inline mr-1" />{toast}</div>}

      {doc && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4" onClick={() => setDoc(null)}>
          <div className="sx-pop sx w-full max-w-2xl p-5" style={modal} onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-3 gap-2">
              <h3 className="font-extrabold text-lg" style={HEAD}>Aadhar card: {doc.name}</h3>
              <div className="flex items-center gap-1.5">
                {doc.url && <>
                  <IB onClick={() => setDoc({ ...doc, z: Math.max(0.5, doc.z - 0.25) })} title="Zoom out"><MdZoomOut /></IB>
                  <IB onClick={() => setDoc({ ...doc, z: Math.min(3, doc.z + 0.25) })} title="Zoom in"><MdZoomIn /></IB>
                  <IB onClick={() => setDoc({ ...doc, rot: (doc.rot + 90) % 360 })} title="Rotate"><MdRotateRight /></IB>
                </>}
                <IB onClick={() => setDoc(null)} title="Close"><MdClose /></IB>
              </div>
            </div>
            {doc.loading && <p className="text-center py-14 font-bold" style={{ color: "#6B7B73" }}>Loading image...</p>}
            {doc.err && (
              <div className="text-center py-8 px-2">
                <p className="font-bold" style={{ color: "#D9421A" }}>{doc.err}</p>
                {doc.student && <button onClick={() => { const s = doc.student; setDoc(null); openEdit(s); }} className="sx-btn mt-4 inline-flex items-center gap-2 font-extrabold text-sm px-5 py-2.5 rounded-full" style={{ background: "#7DF9C1", border: "2px solid " + INK, boxShadow: "3px 3px 0 " + INK }}><MdCloudUpload /> Upload Aadhar now</button>}
              </div>
            )}
            {doc.url && <div className="overflow-auto rounded-xl" style={{ maxHeight: "68vh", background: "#F0F3EF", border: "2px solid " + INK }}><img src={doc.url} alt="Aadhar card" className="mx-auto transition-transform duration-300" style={{ transform: "scale(" + doc.z + ") rotate(" + doc.rot + "deg)", maxHeight: "64vh", objectFit: "contain" }} /></div>}
            <p className="text-[11px] mt-3" style={{ color: "#6B7B73" }}>Private document. Do not share it.</p>
          </div>
        </div>
      )}

      {edit && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="sx-pop sx w-full max-w-md max-h-[92vh] overflow-y-auto" style={modal}>
            <div className="flex items-center justify-between px-6 py-4" style={{ borderBottom: "3px solid " + INK }}><h2 className="font-extrabold text-lg" style={HEAD}>Update: {edit.name}</h2><button onClick={() => setEdit(null)} className="p-1.5 rounded-lg hover:bg-[#F0F3EF]"><MdClose className="text-xl" /></button></div>
            <div className="p-6 space-y-4">
              <div><label className="block text-sm font-bold mb-1.5">Aadhar number (blank = keep)</label><input className="input-field text-sm" inputMode="numeric" maxLength={14} value={edit.aadharNumber} onChange={(e) => setEdit({ ...edit, aadharNumber: e.target.value.replace(/[^\d\s]/g, "") })} placeholder="1234 5678 9012" /></div>
              <div><label className="block text-sm font-bold mb-1.5">Aadhar photo (JPG/PNG/WebP, max 2 MB)</label><input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setFile(e.target.files && e.target.files[0])} className="text-sm file:mr-3 file:py-2 file:px-4 file:rounded-full file:border-2 file:border-[#0F1F1C] file:bg-[#7DF9C1] file:font-bold" /></div>
              <div><label className="block text-sm font-bold mb-1.5">Parents / guardian mobile (10 digits)</label><input className="input-field text-sm" inputMode="numeric" maxLength={10} value={edit.parentPhone} onChange={(e) => setEdit({ ...edit, parentPhone: e.target.value.replace(/\D/g, "") })} /></div>
              <div><label className="block text-sm font-bold mb-1.5">College / coaching</label><input className="input-field text-sm" value={edit.college} onChange={(e) => setEdit({ ...edit, college: e.target.value })} /></div>
              <div><label className="block text-sm font-bold mb-1.5">Course / class (optional)</label><input className="input-field text-sm" value={edit.course} onChange={(e) => setEdit({ ...edit, course: e.target.value })} /></div>
              <button onClick={save} disabled={saving} className="sx-btn w-full font-extrabold py-3 rounded-full flex items-center justify-center gap-2 disabled:opacity-60" style={{ background: "#7DF9C1", border: "3px solid " + INK, boxShadow: "3px 3px 0 " + INK }}>{saving ? "Saving..." : <><MdCheck /> Save details</>}</button>
            </div>
          </div>
        </div>
      )}

      {confirm && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="sx-pop sx w-full max-w-sm" style={modal}>
            <div className="flex items-center justify-between px-6 py-4" style={{ borderBottom: "3px solid " + INK }}><h2 className="font-extrabold text-lg" style={HEAD}>Delete student account</h2><button onClick={() => setConfirm(null)} className="p-1.5 rounded-lg hover:bg-[#F0F3EF]"><MdClose className="text-xl" /></button></div>
            <div className="p-6">
              <p className="text-sm">Remove <b>{confirm.name}</b> from Room <b>{confirm.roomNumber}</b>? This frees the bed and permanently deletes the student account.</p>
              <div className="flex gap-3 pt-5">
                <button onClick={() => setConfirm(null)} className="sx-btn flex-1 py-2.5 font-bold rounded-full text-sm bg-white" style={{ border: "2px solid " + INK }}>Cancel</button>
                <button onClick={remove} disabled={removing} className="sx-btn flex-1 py-2.5 font-extrabold rounded-full text-sm text-white disabled:opacity-60" style={{ background: "#FF6A3D", border: "2px solid " + INK }}>{removing ? "Deleting..." : "Delete permanently"}</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}

export default StudentList;
