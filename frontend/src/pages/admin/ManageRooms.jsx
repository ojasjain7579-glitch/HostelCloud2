import { useState, useEffect, useMemo } from "react";
import Layout from "../../components/common/Layout";
import { useAuth } from "../../context/AuthContext";
import { HcCss, Hero, call, inr, RS, INK } from "../../components/hc/HcKit";
import { Search, Chips, DataTable, Panel, Err, csv, useHostels } from "../../components/hc/AdminKit";
import { MdMeetingRoom, MdBed, MdApartment, MdCurrencyRupee, MdDownload } from "react-icons/md";
import { B } from "../../components/hc/HcKit";

export default function ManageRooms() {
  const { token } = useAuth();
  const api = useMemo(() => call(token), [token]);
  const { hostels, loading: hl } = useHostels(token);
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [hf, setHf] = useState("all");
  const [tf, setTf] = useState("all");
  const [err, setErr] = useState("");

  useEffect(() => {
    if (hl) return;
    (async () => {
      const out = [];
      for (const h of hostels) {
        const r = await api("/api/rooms?hostel=" + h._id);
        if (r.ok && Array.isArray(r.data)) r.data.forEach((x) => out.push({ ...x, hostelId: h._id, hostelName: h.name }));
        else setErr(r.data.message || "Could not load some rooms");
      }
      setRows(out); setLoading(false);
    })();
  }, [hl, hostels.length]);

  const cap = rows.reduce((s, r) => s + (r.capacity || 0), 0), occ = rows.reduce((s, r) => s + (r.occupied || 0), 0);
  const avg = rows.length ? Math.round(rows.reduce((s, r) => s + (Number(r.rent) || 0), 0) / rows.length) : 0;
  const list = rows.filter((r) => (hf === "all" || r.hostelId === hf) && (tf === "all" || r.type === tf) && (!q.trim() || (r.roomNumber + " " + r.hostelName).toLowerCase().includes(q.trim().toLowerCase())));
  const cols = [
    { h: "Room", r: (r) => <b>Room {r.roomNumber}</b> },
    { h: "Hostel", r: (r) => r.hostelName },
    { h: "Floor", r: (r) => r.floor },
    { h: "Type", r: (r) => <span className="capitalize">{r.type}</span> },
    { h: "Occupancy", r: (r) => { const p = r.capacity ? Math.round((r.occupied / r.capacity) * 100) : 0; return <div style={{ minWidth: 120 }}><span className="text-xs font-bold">{r.occupied}/{r.capacity} beds</span><div className="h-2 rounded-full mt-1 overflow-hidden" style={{ background: "#EEF2EF" }}><div className="h-full rounded-full" style={{ width: p + "%", background: p >= 100 ? "#FF6A3D" : "#12B886" }} /></div></div>; } },
    { h: "Rent", r: (r) => <b>{RS}{inr(r.rent)}</b> },
    { h: "Facilities", r: (r) => <span className="text-xs" style={{ color: "#6B7B73" }}>{(r.facilities || []).length} listed</span> },
  ];

  return (
    <Layout title="Rooms">
      <HcCss />
      <div className="hk space-y-6">
        <Hero kicker="Admin panel" title="Rooms" sub="All rooms across every hostel. Wardens manage their own rooms." tiles={[["Rooms", rows.length, <MdMeetingRoom />, "#7DF9C1"], ["Free beds", Math.max(0, cap - occ), <MdBed />, "#FFC93C"], ["Hostels", hostels.length, <MdApartment />, "#FF8A5C"], ["Average rent", avg, <MdCurrencyRupee />, "#6CC4FF", RS]]}>
          <B c="#fff" disabled={!list.length} onClick={() => csv("rooms.csv", ["Hostel", "Room", "Floor", "Type", "Occupied", "Capacity", "Rent"], list.map((r) => [r.hostelName, r.roomNumber, r.floor, r.type, r.occupied, r.capacity, r.rent]))}><MdDownload /> Export CSV</B>
        </Hero>
        <Err>{err}</Err>
        <Panel title="All rooms">
          <div className="flex items-center gap-2 flex-wrap mb-3">
            <Search value={q} onChange={setQ} placeholder="Search room or hostel" />
            <select className="hk-inp" style={{ width: "auto" }} value={hf} onChange={(e) => setHf(e.target.value)}><option value="all">All hostels</option>{hostels.map((h) => <option key={h._id} value={h._id}>{h.name}</option>)}</select>
            <Chips items={[["all", "All"], ["single", "Single"], ["double", "Double"], ["triple", "Triple"], ["four", "Four"]]} value={tf} onChange={setTf} />
          </div>
          {loading ? <p className="text-center py-10" style={{ color: "#6B7B73" }}>Loading rooms...</p> : <DataTable cols={cols} rows={list} per={12} empty="No rooms match your filters." />}
        </Panel>
      </div>
    </Layout>
  );
}
