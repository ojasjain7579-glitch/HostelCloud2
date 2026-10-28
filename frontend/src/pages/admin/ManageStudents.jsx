import { useState, useEffect, useMemo } from "react";
import Layout from "../../components/common/Layout";
import { useAuth } from "../../context/AuthContext";
import { HcCss, Hero, Toast, B, call, INK } from "../../components/hc/HcKit";
import { Search, Chips, DataTable, Panel, Err, Modal, csv, useHostels } from "../../components/hc/AdminKit";
import { MdPeople, MdApartment, MdGppBad, MdVerified, MdPersonRemove, MdDownload } from "react-icons/md";

export default function ManageStudents() {
  const { token } = useAuth();
  const api = useMemo(() => call(token), [token]);
  const { hostels, loading: hl } = useHostels(token);
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [hf, setHf] = useState("all");
  const [kf, setKf] = useState("all");
  const [del, setDel] = useState(null);
  const [err, setErr] = useState("");
  const [toast, setToast] = useState("");
  const say = (m) => { setToast(m); setTimeout(() => setToast(""), 2400); };

  const load = async () => {
    const out = [];
    for (const h of hostels) {
      const r = await api("/api/rooms/students-full?hostel=" + h._id);
      if (r.ok && Array.isArray(r.data)) r.data.forEach((room) => (room.students || []).forEach((s) => out.push({ ...s, roomNumber: room.roomNumber, hostelId: h._id, hostelName: h.name })));
      else if (!r.ok) setErr(r.data.message || "Could not load some students");
    }
    setRows(out); setLoading(false);
  };
  useEffect(() => { if (!hl) load(); }, [hl, hostels.length]);

  const remove = async () => { const r = await api("/api/rooms/remove-student/" + del._id, "DELETE"); say(r.ok ? "Student removed" : r.data.message || "Failed"); setDel(null); load(); };
  const list = rows.filter((s) => (hf === "all" || s.hostelId === hf) && (kf === "all" || (kf === "missing" ? !s.hasAadhar : s.hasAadhar)) && (!q.trim() || (s.name + " " + s.email + " " + s.roomNumber + " " + (s.college || "") + " " + (s.phone || "")).toLowerCase().includes(q.trim().toLowerCase())));
  const cols = [
    { h: "Student", r: (s) => <><p className="font-extrabold">{s.name}</p><p className="text-xs" style={{ color: "#6B7B73" }}>{s.email}</p></> },
    { h: "Hostel", r: (s) => <span className="font-bold">{s.hostelName}</span> },
    { h: "Room", r: (s) => <b>{s.roomNumber}</b> },
    { h: "Mobile", r: (s) => <>{s.phone || "-"}<span className="block text-xs" style={{ color: "#6B7B73" }}>Parents {s.parentPhone || "-"}</span></> },
    { h: "College", r: (s) => s.college || <span style={{ color: "#B8C4BD" }}>-</span> },
    { h: "Aadhar", r: (s) => <span className="text-xs font-extrabold px-2.5 py-1 rounded-full" style={s.hasAadhar ? { background: "#DDF7EC", color: "#0B8A63" } : { background: "#FFE5DC", color: "#D9421A" }}>{s.hasAadhar ? "Uploaded" : "Missing"}</span> },
    { h: "Action", r: (s) => <B c="#FF9A7A" onClick={() => setDel(s)}><MdPersonRemove /> Remove</B> },
  ];

  return (
    <Layout title="Students">
      <HcCss />
      <div className="hk space-y-6">
        <Hero kicker="Admin panel" title="Students" sub="Every student with an allotted room, across all hostels." tiles={[["Students", rows.length, <MdPeople />, "#7DF9C1"], ["Hostels", hostels.length, <MdApartment />, "#FFC93C"], ["Aadhar missing", rows.filter((s) => !s.hasAadhar).length, <MdGppBad />, "#FF8A5C"], ["Aadhar uploaded", rows.filter((s) => s.hasAadhar).length, <MdVerified />, "#6CC4FF"]]}>
          <B c="#fff" disabled={!list.length} onClick={() => csv("students.csv", ["Name", "Email", "Hostel", "Room", "Mobile", "Parents mobile", "College"], list.map((s) => [s.name, s.email, s.hostelName, s.roomNumber, s.phone, s.parentPhone, s.college]))}><MdDownload /> Export CSV</B>
        </Hero>
        <Err>{err}</Err>
        <Panel title="All students" sub="Students without a room are not listed here.">
          <div className="flex items-center gap-2 flex-wrap mb-3">
            <Search value={q} onChange={setQ} placeholder="Search name, email, room, college" />
            <select className="hk-inp" style={{ width: "auto" }} value={hf} onChange={(e) => setHf(e.target.value)}><option value="all">All hostels</option>{hostels.map((h) => <option key={h._id} value={h._id}>{h.name}</option>)}</select>
            <Chips items={[["all", "All"], ["missing", "Aadhar missing"], ["ok", "Aadhar uploaded"]]} value={kf} onChange={setKf} />
          </div>
          {loading ? <p className="text-center py-10" style={{ color: "#6B7B73" }}>Loading students...</p> : <DataTable cols={cols} rows={list} per={12} empty="No students match your filters." />}
        </Panel>
      </div>
      {del && (
        <Modal title="Delete student account" onClose={() => setDel(null)}>
          <p className="text-sm">Remove <b>{del.name}</b> from Room <b>{del.roomNumber}</b> ({del.hostelName})? This frees the bed and permanently deletes the account.</p>
          <div className="flex gap-3 pt-5"><B c="#fff" full onClick={() => setDel(null)}>Cancel</B><B c="#FF6A3D" full onClick={remove}>Delete permanently</B></div>
        </Modal>
      )}
      <Toast msg={toast} />
    </Layout>
  );
}
