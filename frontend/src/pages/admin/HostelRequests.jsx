import { useState, useEffect, useCallback } from "react";
import { useAuth } from "../../context/AuthContext";
import { useApi } from "../../components/ui/Premium";
import { HzShell, Head, SearchBox, Num, ago } from "../../components/ui/Hz";
import ApplicationReview from "../../components/ui/ApplicationReview";
import { refNo } from "../../components/ui/ApplicationLetter";
import EmptyArt from "../../components/ui/EmptyArt";

const STAGES = [
  { k: "pending", t: "In review", em: "\u23F3", c: "#F5B400", bg: "#FFF6DC", hint: "Waiting for your stamp" },
  { k: "approved", t: "Approved", em: "\u2705", c: "#1FCB8D", bg: "#E1F5EA", hint: "Live on HostelCloud" },
  { k: "rejected", t: "Rejected", em: "\u{1F6AB}", c: "#FF6B3D", bg: "#FFE9E2", hint: "Not approved" },
];
const CHECKS = [["ownerPhoto", "Photo"], ["proofImage", "Proof"], ["ownerAltPhone", "Alt phone"], ["registrationNumber", "Reg no."], ["mapLink", "Map"], ["description", "About"], ["rentMax", "Rent"]];
const score = (it) => Math.round((100 * (1 + CHECKS.filter((c) => it[c[0]]).length + ((it.facilities || []).length ? 1 : 0))) / (CHECKS.length + 2));
const isNew = (d) => Date.now() - new Date(d).getTime() < 48 * 3600 * 1000;
const TYPE = { boys: "Boys", girls: "Girls", coed: "Co-ed" };

const CSS = `
.ap-top{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}
@media (max-width:760px){.ap-top{grid-template-columns:minmax(0,1fr)}}
.ap-st{display:flex;gap:14px;align-items:center;border-radius:16px;padding:16px 18px;border:1px solid #E3E9DF;background:#fff;border-top:3px solid var(--c);animation:hz-up .5s both;animation-delay:calc(var(--i,0)*70ms)}
.ap-st em{font-style:normal;width:46px;height:46px;border-radius:14px;background:var(--b);display:flex;align-items:center;justify-content:center;font-size:24px}
.ap-st b{display:block;font:800 30px 'Sora',sans-serif;letter-spacing:-.03em;line-height:1}
.ap-st span{font-size:13px;color:#5B6E65;font-weight:700}
.ap-bar{display:flex;gap:10px;flex-wrap:wrap;align-items:center}
.ap-chip{border:1.5px solid #DDE5DA;background:#fff;color:#33463d;font:700 13.5px 'Manrope',sans-serif;padding:8px 15px;border-radius:99px;cursor:pointer;transition:transform .15s}
.ap-chip:hover{transform:translateY(-2px)}
.ap-chip.on{background:#1E1B4B;color:#fff;border-color:#1E1B4B}
.ap-board{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;align-items:start}
@media (max-width:1100px){.ap-board{grid-template-columns:minmax(0,1fr)}}
.ap-col{background:#F0EFF8;border-radius:18px;padding:12px;min-width:0}
.ap-ch{display:flex;align-items:center;gap:10px;padding:6px 6px 12px}
.ap-ch i{width:12px;height:12px;border-radius:50%;background:var(--c)}
.ap-ch b{font:800 16px 'Sora',sans-serif}
.ap-ch small{color:#5B6E65;font-size:12.5px;font-weight:600;margin-left:auto}
.ap-card{position:relative;background:#fff;border:1px solid #E3E9DF;border-left:5px solid var(--c);border-radius:14px;padding:14px;margin-top:10px;cursor:pointer;animation:hz-up .5s both;animation-delay:calc(var(--i,0)*50ms);transition:transform .18s,box-shadow .18s}
.ap-card:hover{transform:translateY(-3px) rotate(-.3deg);box-shadow:0 18px 28px -20px rgba(30,27,75,.6)}
.ap-card.new::after{content:"NEW";position:absolute;right:12px;top:12px;font:800 10px 'Manrope',sans-serif;letter-spacing:.1em;background:#FF6B3D;color:#fff;padding:3px 8px;border-radius:99px;animation:hz-pulse 1.6s infinite}
.ap-h{display:flex;gap:11px;align-items:center}
.ap-i{width:42px;height:42px;border-radius:13px;background:var(--b);color:#1E1B4B;display:flex;align-items:center;justify-content:center;font:800 18px 'Sora',sans-serif;flex:none}
.ap-h b{display:block;font:800 15.5px 'Sora',sans-serif;letter-spacing:-.02em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:200px}
.ap-h small{color:#5B6E65;font-size:12.5px}
.ap-m{margin-top:12px;font-size:13px;color:#33463d;display:grid;gap:3px}
.ap-pr{height:6px;border-radius:99px;background:#E8EDE5;margin-top:10px;overflow:hidden}
.ap-pr i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#7C6CFF,#F5B400)}
.ap-f{display:flex;justify-content:space-between;align-items:center;margin-top:10px;font-size:12px;color:#5B6E65;font-weight:700}
.ap-f u{text-decoration:none;color:#4B3FD1}
.ap-empty{text-align:center;color:#5B6E65;padding:26px 8px;font-size:14px}
.ap-empty div{font-size:34px}
`;

export default function HostelRequests() {
  const { token } = useAuth();
  const api = useApi(token);
  const [cols, setCols] = useState({ pending: [], approved: [], rejected: [] });
  const [counts, setCounts] = useState({ pending: 0, approved: 0, rejected: 0 });
  const [q, setQ] = useState("");
  const [only, setOnly] = useState("all");
  const [err, setErr] = useState("");
  const [ready, setReady] = useState(false);
  const [sel, setSel] = useState(null);

  const load = useCallback(async () => {
    const rs = await Promise.all(STAGES.map((s) => api("/api/hostel-requests?status=" + s.k + "&page=1&limit=40")));
    const next = {};
    STAGES.forEach((s, i) => { next[s.k] = rs[i].ok ? rs[i].data.items || [] : []; });
    const bad = rs.find((r) => !r.ok);
    setErr(bad ? bad.data.message || "Could not load applications" : "");
    const good = rs.find((r) => r.ok);
    if (good) setCounts(good.data.counts || counts);
    setCols(next);
    setReady(true);
  }, [api]);
  useEffect(() => { load(); }, [load]);

  const keep = (it) => (!q.trim() || (it.hostelName + " " + it.city + " " + it.ownerName).toLowerCase().includes(q.trim().toLowerCase())) && (only === "all" || (only === "additional" && it.additional) || (only === "new" && isNew(it.createdAt)));

  return (
    <HzShell title="Applications">
      <style>{CSS}</style>
      <Head kicker="Super Admin" em={"\u{1F4C4}"} title="Applications desk" sub="Open a case, check the documents and put your stamp. The owner is notified at once." />
      <div className="ap-top">
        {STAGES.map((s, i) => (
          <div key={s.k} className="ap-st" style={{ "--c": s.c, "--b": s.bg, "--i": i }}>
            <em>{s.em}</em>
            <div><b><Num v={counts[s.k] || 0} /></b><span>{s.t}</span></div>
          </div>
        ))}
      </div>
      <div className="ap-bar">
        <SearchBox value={q} onChange={setQ} placeholder="Search hostel, city or owner" />
        {[["all", "All"], ["new", "New this week"], ["additional", "Additional hostels"]].map((x) => (
          <button type="button" key={x[0]} className={"ap-chip" + (only === x[0] ? " on" : "")} onClick={() => setOnly(x[0])}>{x[1]}</button>
        ))}
      </div>
      {err && <div className="hz-err">{err}</div>}

      <div className="ap-board">
        {STAGES.map((s) => {
          const list = cols[s.k].filter(keep);
          return (
            <div className="ap-col" key={s.k}>
              <div className="ap-ch" style={{ "--c": s.c }}><i /><b>{s.t}</b><small>{counts[s.k] || 0} total</small></div>
              {!ready ? <div className="hz-sk" style={{ height: 120 }} /> : list.length === 0 ? (
                <div className="ap-empty"><EmptyArt size={60} />{s.k === "pending" ? "All caught up" : "Nothing here"}</div>
              ) : list.map((it, i) => (
                <div key={it._id} className={"ap-card" + (s.k === "pending" && isNew(it.createdAt) ? " new" : "")} style={{ "--c": s.c, "--b": s.bg, "--i": i }} onClick={() => setSel(it._id)}>
                  <div className="ap-h">
                    <span className="ap-i">{(it.hostelName || "?").charAt(0).toUpperCase()}</span>
                    <div style={{ minWidth: 0 }}><b>{it.hostelName}</b><small>{it.additional ? "Additional hostel" : TYPE[it.type] || it.type}</small></div>
                  </div>
                  <div className="ap-m"><span>{"\u{1F4CD}"} {[it.locality, it.city].filter(Boolean).join(", ")}</span><span>{"\u{1F9D1}"} {it.ownerName}</span></div>
                  <div className="ap-pr"><i style={{ width: score(it) + "%" }} /></div>
                  <div className="ap-f"><span>Profile {score(it)}% | {refNo(it)}</span><u>{s.k === "pending" ? "Open letter" : "View"} {"\u2192"}</u></div>
                  <div className="ap-f" style={{ marginTop: 4 }}><span>{ago(it.createdAt)}</span></div>
                </div>
              ))}
              {counts[s.k] > 40 && <p className="ap-empty">Showing the latest 40 of {counts[s.k]}.</p>}
            </div>
          );
        })}
      </div>

      {sel && <ApplicationReview id={sel} onClose={() => setSel(null)} onDone={() => { setSel(null); load(); }} />}
    </HzShell>
  );
}
