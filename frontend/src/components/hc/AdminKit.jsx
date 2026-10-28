import { useState, useEffect } from "react";
import { MdSearch, MdClose } from "react-icons/md";
import { INK, Pager, call } from "./HcKit";

export const csv = (name, head, rows) => {
  const esc = (v) => '"' + String(v == null ? "" : v).replace(/"/g, '""') + '"';
  const blob = new Blob([[head.map(esc).join(",")].concat(rows.map((r) => r.map(esc).join(","))).join("\n")], { type: "text/csv" });
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 500);
};

export function Search({ value, onChange, placeholder = "Search" }) {
  return (
    <div className="relative flex-1 min-w-[200px]">
      <MdSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-lg" style={{ color: "#6B7B73" }} />
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="hk-inp" style={{ paddingLeft: 40 }} />
    </div>
  );
}

export function Chips({ items, value, onChange }) {
  return (
    <>
      {items.map(([k, l]) => (
        <button key={k} onClick={() => onChange(k)} className="hk-btn px-4 py-2 rounded-full text-sm font-bold" style={value === k ? { background: INK, color: "#7DF9C1" } : { background: "#fff", border: "1.5px solid #D9E2DB" }}>{l}</button>
      ))}
    </>
  );
}

export function Modal({ title, onClose, children, wide }) {
  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="hk-in bg-white w-full max-h-[92vh] overflow-y-auto" style={{ maxWidth: wide ? 640 : 440, border: "3px solid " + INK, borderRadius: 24, boxShadow: "7px 7px 0 " + INK }} onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4" style={{ borderBottom: "2px solid " + INK }}>
          <h3 className="font-extrabold text-lg" style={{ fontFamily: "'Sora',sans-serif" }}>{title}</h3>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-[#F0F3EF]"><MdClose className="text-xl" /></button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

export function Panel({ title, sub, right, children, className = "" }) {
  return (
    <div className={"hk-card p-5 " + className}>
      {(title || right) && (
        <div className="flex items-start justify-between gap-3 mb-3">
          <div><h3 className="font-extrabold text-xl" style={{ fontFamily: "'Sora',sans-serif", letterSpacing: "-0.03em" }}>{title}</h3>{sub && <p className="text-xs" style={{ color: "#6B7B73" }}>{sub}</p>}</div>
          {right}
        </div>
      )}
      {children}
    </div>
  );
}

export function Err({ children }) {
  if (!children) return null;
  return <div className="rounded-xl px-4 py-3 text-sm font-bold bg-white" style={{ border: "2px solid #FF6A3D", color: "#D9421A" }}>{children}</div>;
}

export function DataTable({ cols, rows, per = 12, empty = "Nothing to show", min = 860 }) {
  const [page, setPage] = useState(1);
  useEffect(() => { setPage(1); }, [rows.length]);
  const pages = Math.max(1, Math.ceil(rows.length / per));
  const cur = Math.min(page, pages);
  const view = rows.slice((cur - 1) * per, cur * per);
  if (!rows.length) return <p className="text-center py-12 text-sm" style={{ color: "#6B7B73" }}>{empty}</p>;
  return (
    <div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm" style={{ minWidth: min }}>
          <thead><tr className="text-left text-[11px] uppercase tracking-wider" style={{ background: "#EAF3EE", color: "#4B635B" }}>{cols.map((c) => <th key={c.h} className="px-4 py-3 font-extrabold">{c.h}</th>)}</tr></thead>
          <tbody>{view.map((r, i) => <tr key={r._id || i} className="hover:bg-[#F3FAF6]" style={{ borderTop: "1px solid #E3E9E4" }}>{cols.map((c) => <td key={c.h} className="px-4 py-3 align-top">{c.r(r)}</td>)}</tr>)}</tbody>
        </table>
      </div>
      <div className="pt-3"><Pager page={cur} pages={pages} setPage={setPage} /></div>
      <p className="text-center text-xs pb-1" style={{ color: "#6B7B73" }}>{rows.length} record(s)</p>
    </div>
  );
}

export function useHostels(token) {
  const [hostels, setHostels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const reload = async () => {
    const r = await call(token)("/api/admin/hostels");
    if (r.ok && Array.isArray(r.data)) { setHostels(r.data); setError(""); } else setError(r.data.message || "Could not load hostels");
    setLoading(false);
  };
  useEffect(() => { reload(); }, [token]);
  return { hostels, loading, error, reload };
}
