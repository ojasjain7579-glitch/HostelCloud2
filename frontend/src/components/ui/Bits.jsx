import { MdChevronLeft, MdChevronRight, MdSearch } from "react-icons/md";

export const fmtD = (d) => (d ? new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "-");

export function Seg({ value, onChange, options }) {
  return (
    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
      {options.map(([k, l]) => <button key={k} type="button" className={"pm-chip" + (value === k ? " on" : "")} onClick={() => onChange(k)}>{l}</button>)}
    </div>
  );
}

export function SearchBox({ value, onChange, placeholder }) {
  return (
    <div style={{ position: "relative", flex: 1, minWidth: 220 }}>
      <MdSearch style={{ position: "absolute", left: 14, top: 14, fontSize: 20, color: "#8EA69C" }} />
      <input className="pm-inp" style={{ paddingLeft: 42 }} placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

export function Pager({ page, pages, setPage }) {
  if (pages <= 1) return null;
  return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 14, marginTop: 14 }}>
      <button type="button" className="pm-btn" disabled={page <= 1} onClick={() => setPage(page - 1)} style={{ background: "transparent", border: "1.5px solid var(--cx-line,#dfe5dc)", color: "var(--cx-ink,#0F1F1C)" }}><MdChevronLeft /> Prev</button>
      <b style={{ fontSize: 14, color: "var(--cx-ink,#0F1F1C)" }}>Page {page} of {pages}</b>
      <button type="button" className="pm-btn" disabled={page >= pages} onClick={() => setPage(page + 1)} style={{ background: "transparent", border: "1.5px solid var(--cx-line,#dfe5dc)", color: "var(--cx-ink,#0F1F1C)" }}>Next <MdChevronRight /></button>
    </div>
  );
}

export function Badge({ color, children }) {
  return <span className="pm-badge" style={{ background: color + "22", color }}>{children}</span>;
}

export function downloadCsv(name, head, rows) {
  const text = [head].concat(rows).map((r) => r.map((v) => '"' + String(v == null ? "" : v).replace(/"/g, '""') + '"').join(",")).join("\n");
  const url = URL.createObjectURL(new Blob([text], { type: "text/csv" }));
  const a = document.createElement("a");
  a.href = url; a.download = name; a.click();
  URL.revokeObjectURL(url);
}

export const TH = { padding: "8px 10px", textAlign: "left", color: "var(--cx-mute,#6B7B73)", fontSize: 11, letterSpacing: ".08em", textTransform: "uppercase", whiteSpace: "nowrap" };
export const TD = { padding: "10px", color: "var(--cx-ink,#0F1F1C)", fontSize: 13 };
