import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useApi, API } from "../../components/ui/Premium";
import { HzShell, Head, SearchBox, Badge, Num, short, fmtD } from "../../components/ui/Hz";
import BedMapPro from "../../components/ui/BedMapPro";
import { MdPublic, MdLock, MdOpenInNew, MdEmail, MdPhone } from "react-icons/md";

const TYPE = { boys: "Boys hostel", girls: "Girls hostel", coed: "Co-ed hostel" };
const ST = { approved: ["#1FCB8D", "Live"], pending: ["#F5B400", "Pending"], rejected: ["#FF6B3D", "Rejected"], suspended: ["#FF6B3D", "Suspended"], draft: ["#8A9A92", "Draft"] };

const CSS = `
.hb2{display:grid;grid-template-columns:minmax(250px,320px) minmax(0,1fr);gap:18px;align-items:start}
@media (max-width:960px){.hb2{grid-template-columns:minmax(0,1fr)}}
.hb2-l{position:sticky;top:0;display:grid;gap:10px}
@media (max-width:960px){.hb2-l{position:static}}
.hb2-i{display:flex;gap:12px;align-items:center;background:#fff;border:1.5px solid #E3E9DF;border-radius:14px;padding:11px 13px;cursor:pointer;text-align:left;width:100%;transition:transform .15s,border-color .2s,box-shadow .2s;animation:hz-up .5s both;animation-delay:calc(var(--i,0)*40ms)}
.hb2-i:hover{transform:translateX(4px)}
.hb2-i.on{border-color:#7C6CFF;box-shadow:0 14px 24px -18px rgba(75,63,209,.8);background:#F6F5FF}
.hb2-d{width:10px;height:10px;border-radius:50%;flex:none}
.hb2-i b{display:block;font:800 14.5px 'Sora',sans-serif;letter-spacing:-.02em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.hb2-i small{color:#5B6E65;font-size:12.5px}
.hb2-i em{margin-left:auto;font:800 13px 'Sora',sans-serif;font-style:normal;color:#4B3FD1}
.hb2-hd{display:flex;gap:18px;flex-wrap:wrap;align-items:center}
.hb2-im{width:150px;height:110px;border-radius:16px;overflow:hidden;flex:none;background:linear-gradient(135deg,#7C6CFF,#312E81);color:#fff;display:flex;align-items:center;justify-content:center;font:800 44px 'Sora',sans-serif}
.hb2-im img{width:100%;height:100%;object-fit:cover}
.hb2-hd h2{font:800 clamp(22px,2.6vw,30px) 'Sora',sans-serif;letter-spacing:-.035em;line-height:1.1}
.hb2-hd p{color:#5B6E65;margin-top:4px}
.hb2-tg{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}
.hb2-act{margin-left:auto;display:flex;gap:8px;flex-wrap:wrap}
.hb2-tabs{display:flex;gap:8px;margin:18px 0 6px}
.hb2-tab{border:0;background:#fff;border:1.5px solid #DDE5DA;color:#33463d;font:700 14px 'Manrope',sans-serif;padding:9px 18px;border-radius:99px;cursor:pointer}
.hb2-tab.on{background:#1E1B4B;color:#fff;border-color:#1E1B4B}
.hb2-tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:12px;margin-top:14px}
.hb2-t{background:#F6F5FC;border:1px solid #E3E9DF;border-radius:14px;padding:12px 14px;animation:hz-up .5s both;animation-delay:calc(var(--i,0)*45ms)}
.hb2-t b{display:block;font:800 24px 'Sora',sans-serif;letter-spacing:-.03em}
.hb2-t span{font-size:12.5px;color:#5B6E65;font-weight:700}
.hb2-p{display:flex;gap:12px;align-items:center;padding:10px 0;border-top:1px solid #EEF1EA}
.hb2-p:first-child{border-top:0}
.hb2-p span{width:38px;height:38px;border-radius:12px;background:#ECE9FF;color:#4B3FD1;display:flex;align-items:center;justify-content:center;font:800 16px 'Sora',sans-serif;flex:none}
.hb2-p small{display:flex;gap:10px;flex-wrap:wrap;color:#5B6E65;font-size:12.5px}
.hb2-p small i{font-style:normal;display:inline-flex;gap:4px;align-items:center}
`;

export default function AdminHostelsBeds({ initialTab = "directory" }) {
  const { token } = useAuth();
  const api = useApi(token);
  const [list, setList] = useState(null);
  const [err, setErr] = useState("");
  const [sel, setSel] = useState("");
  const [tab, setTab] = useState(initialTab === "beds" ? "beds" : "over");
  const [q, setQ] = useState("");
  const [flt, setFlt] = useState("all");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  const load = useCallback(async () => {
    const r = await api("/api/platform/directory");
    if (r.ok) { setList(r.data.hostels); setErr(""); setSel((s) => s || (r.data.hostels[0] && r.data.hostels[0]._id) || ""); } else setErr(r.data.message || "Could not load hostels");
  }, [api]);
  useEffect(() => { load(); }, [load]);
  useEffect(() => { setTab(initialTab === "beds" ? "beds" : "over"); }, [initialTab]);

  const say = (m) => { setMsg(m); setTimeout(() => setMsg(""), 2600); };
  const hs = (list || []).filter((h) => (!q.trim() || (h.name + " " + (h.city || "")).toLowerCase().includes(q.trim().toLowerCase())) && (flt === "all" || (flt === "live" && h.isActive) || (flt === "off" && !h.isActive)));
  const h = (list || []).find((x) => x._id === sel);

  const toggle = async () => {
    if (!h) return;
    if (!window.confirm((h.isActive ? "Unpublish " : "Publish ") + h.name + "? " + (h.isActive ? "Students will no longer see it." : "Students will see it again."))) return;
    setBusy(true);
    const r = await api("/api/admin/hostels/" + h._id, "PUT", { isActive: !h.isActive });
    setBusy(false);
    if (r.ok) { say(h.name + (h.isActive ? " is unpublished" : " is live again")); load(); } else say(r.data.message || "Could not change the status");
  };

  return (
    <HzShell title="Hostels and beds">
      <style>{CSS}</style>
      <Head kicker="Super Admin" em={"\u{1F3E2}"} title="Hostels and beds" sub="Pick a hostel to see its people, its rooms and every bed.">
        <Link to="/admin/hostels-classic" className="hz-btn"><MdOpenInNew /> Classic hostel editor</Link>
      </Head>
      {err && <div className="hz-err">{err}</div>}
      {!list && !err && <div className="hz-sk" style={{ height: 320 }} />}
      {msg && <div className="hz-card" style={{ padding: "12px 16px", fontWeight: 700 }}>{msg}</div>}

      {list && (
        <div className="hb2">
          <div className="hb2-l">
            <SearchBox value={q} onChange={setQ} placeholder="Search hostels" />
            <div style={{ display: "flex", gap: 8 }}>
              {[["all", "All"], ["live", "Published"], ["off", "Unpublished"]].map((x) => (
                <button type="button" key={x[0]} className={"hb2-tab" + (flt === x[0] ? " on" : "")} style={{ padding: "6px 14px", fontSize: 13 }} onClick={() => setFlt(x[0])}>{x[1]}</button>
              ))}
            </div>
            {hs.map((x, i) => (
              <button type="button" key={x._id} className={"hb2-i" + (x._id === sel ? " on" : "")} style={{ "--i": i }} onClick={() => setSel(x._id)}>
                <i className="hb2-d" style={{ background: x.isActive ? (ST[x.status] || ST.draft)[0] : "#8A9A92" }} />
                <div style={{ minWidth: 0 }}><b>{x.name}</b><small>{x.city || "City not set"} | {x.students} students</small></div>
                <em>{x.occupancy}%</em>
              </button>
            ))}
            {hs.length === 0 && <p className="hz-empty">No hostels match</p>}
          </div>

          <div>
            {!h ? <p className="hz-empty">Pick a hostel</p> : (
              <div className="hz-card" style={{ animation: "none" }}>
                <div className="hb2-hd">
                  <div className="hb2-im">{h.images[0] ? <img src={API + "/" + h.images[0]} alt="" /> : (h.name || "H").charAt(0).toUpperCase()}</div>
                  <div style={{ minWidth: 0 }}>
                    <h2>{h.name}</h2>
                    <p>{TYPE[h.type] || h.type}{h.city ? " | " + h.city : ""} | since {fmtD(h.createdAt)}</p>
                    <div className="hb2-tg">
                      <Badge color={(ST[h.status] || ST.draft)[0]}>{(ST[h.status] || ST.draft)[1]}</Badge>
                      <Badge color={h.isActive ? "#1FCB8D" : "#8A9A92"}>{h.isActive ? "Visible to students" : "Unpublished"}</Badge>
                    </div>
                  </div>
                  <div className="hb2-act">
                    <button type="button" className="hz-btn main" disabled={busy} onClick={toggle}>{h.isActive ? <><MdLock /> Unpublish</> : <><MdPublic /> Publish</>}</button>
                  </div>
                </div>

                <div className="hb2-tabs">
                  <button type="button" className={"hb2-tab" + (tab === "over" ? " on" : "")} onClick={() => setTab("over")}>Overview</button>
                  <button type="button" className={"hb2-tab" + (tab === "beds" ? " on" : "")} onClick={() => setTab("beds")}>Rooms and beds</button>
                </div>

                {tab === "over" && (
                  <>
                    <div className="hb2-tiles">
                      {[["Students", h.students], ["Wardens", h.wardens], ["Rooms", h.rooms], ["Beds", h.beds], ["Filled", h.occupied], ["Occupancy", h.occupancy + "%"]].map((x, i) => (
                        <div className="hb2-t" key={x[0]} style={{ "--i": i }}><b>{x[1]}</b><span>{x[0]}</span></div>
                      ))}
                      <div className="hb2-t" style={{ "--i": 6 }}><b style={{ color: "#0B7A55" }}><Num v={h.collected} f={short} /></b><span>Rent collected</span></div>
                      <div className="hb2-t" style={{ "--i": 7 }}><b style={{ color: h.dues ? "#C2410C" : "inherit" }}><Num v={h.dues} f={short} /></b><span>Rent due</span></div>
                    </div>
                    <div className="hz-r2" style={{ marginTop: 18 }}>
                      <div>
                        <p className="hz-h" style={{ marginBottom: 6 }}>Owner</p>
                        {h.owner ? (
                          <div className="hb2-p"><span>{(h.owner.name || "?").charAt(0).toUpperCase()}</span><div style={{ minWidth: 0 }}><b>{h.owner.name}</b><small><i><MdEmail /> {h.owner.email}</i>{h.owner.phone && <i><MdPhone /> {h.owner.phone}</i>}</small></div></div>
                        ) : <p className="hz-sub">No owner is linked to this hostel.</p>}
                        {h.features.length > 0 && <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 12 }}>{h.features.slice(0, 10).map((f) => <span key={f} className="hz-badge" style={{ background: "#ECE9FF", color: "#4B3FD1" }}>{f}</span>)}</div>}
                      </div>
                      <div>
                        <p className="hz-h" style={{ marginBottom: 6 }}>Wardens</p>
                        {h.wardenList.length === 0 ? <p className="hz-sub">No warden yet. The Hostel Admin appoints one.</p> : h.wardenList.map((w) => (
                          <div className="hb2-p" key={w.email}><span>{(w.name || "?").charAt(0).toUpperCase()}</span><div style={{ minWidth: 0 }}><b>{w.name}</b><small><i><MdEmail /> {w.email}</i>{w.phone && <i><MdPhone /> {w.phone}</i>}</small></div></div>
                        ))}
                      </div>
                    </div>
                  </>
                )}
                {tab === "beds" && <div style={{ marginTop: 10 }}><BedMapPro key={h._id} path={"/api/platform/bedmap/" + h._id} /></div>}
              </div>
            )}
          </div>
        </div>
      )}
    </HzShell>
  );
}
