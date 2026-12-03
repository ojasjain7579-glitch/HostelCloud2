const CSS = `
.bn{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);border-radius:28px;overflow:hidden;color:#fff;background:#0D2820;box-shadow:0 34px 60px -38px rgba(8,24,19,.9);animation:hz-up .5s both}
@media (max-width:980px){.bn{grid-template-columns:minmax(0,1fr)}}
.bn-l{position:relative;padding:32px 34px 28px;background:radial-gradient(520px 260px at 0% 0%,rgba(31,203,141,.22),transparent 65%),linear-gradient(160deg,#0F3226,#0B1F19)}
.bn-top{display:inline-flex;align-items:center;gap:9px;font:700 13.5px 'Manrope',sans-serif;color:rgba(255,255,255,.78)}
.bn-top i{width:7px;height:7px;border-radius:50%;background:#7DF9C1;display:inline-block}
.bn-name{font:800 clamp(30px,4.2vw,52px) 'Sora',sans-serif;letter-spacing:-.04em;line-height:1.04;margin:14px 0 10px}
.bn-loc{display:flex;gap:16px;flex-wrap:wrap;color:rgba(255,255,255,.85);font:600 15px 'Manrope',sans-serif}
.bn-loc span{display:inline-flex;gap:6px;align-items:center}
.bn-chips{display:flex;gap:8px;flex-wrap:wrap;margin-top:18px}
.bn-chip{display:inline-flex;gap:6px;align-items:center;font:700 13px 'Manrope',sans-serif;padding:6px 13px;border-radius:99px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14);color:#fff;text-decoration:none}
.bn-chip.ok{background:rgba(125,249,193,.16);border-color:rgba(125,249,193,.4);color:#7DF9C1}
.bn-acts{display:flex;gap:10px;flex-wrap:wrap;margin-top:24px}
.bn .hz-btn{background:rgba(255,255,255,.1);color:#fff;border-color:rgba(255,255,255,.2)}
.bn .hz-btn.main{background:#7DF9C1;color:#06130F;border-color:#7DF9C1}
.bn-r{position:relative;min-height:300px;overflow:hidden;background:linear-gradient(135deg,#1FCB8D,#0F5C45)}
.bn-r img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform 6s ease}
.bn:hover .bn-r img{transform:scale(1.05)}
.bn-r::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,#0B1F19 0%,rgba(11,31,25,0) 38%),linear-gradient(0deg,rgba(7,16,14,.5),transparent 45%);pointer-events:none}
@media (max-width:980px){.bn-r::after{background:linear-gradient(0deg,rgba(7,16,14,.5),transparent 45%)}}
.bn-ph{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;color:#fff;z-index:1}
.bn-ph>b{font:800 120px 'Sora',sans-serif;line-height:1;opacity:.9}
.bn-fc{position:absolute;z-index:2;background:rgba(255,255,255,.96);color:#14201C;border-radius:18px;padding:12px 16px;box-shadow:0 20px 30px -16px rgba(0,0,0,.6)}
.bn-fc.a{right:22px;top:22px;display:flex;gap:10px;align-items:center;font:700 13.5px 'Manrope',sans-serif}
.bn-fc.b{right:22px;bottom:22px;min-width:210px}
.bn-fc small{display:block;font:700 12px 'Manrope',sans-serif;color:#5B6E65}
.bn-fc strong{font:800 26px 'Sora',sans-serif;letter-spacing:-.03em}
.bn-fc em{font-style:normal;font:600 12.5px 'Manrope',sans-serif;color:#5B6E65;margin-left:6px}
.bn-pb{height:7px;border-radius:99px;background:#E8EDE5;margin-top:8px;overflow:hidden}
.bn-pb i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#1FCB8D,#7DF9C1)}
.bn-s{grid-column:1/-1;display:grid;background:#0A1B16;border-top:1px solid rgba(255,255,255,.08)}
@media (max-width:760px){.bn-s{grid-template-columns:repeat(2,minmax(0,1fr))!important}}
.bn-s>div{padding:16px 24px;border-left:1px solid rgba(255,255,255,.08)}
.bn-s>div:first-child{border-left:0}
.bn-s b{display:block;font:800 26px 'Sora',sans-serif;letter-spacing:-.03em}
.bn-s span{display:inline-flex;gap:6px;align-items:center;font:600 13px 'Manrope',sans-serif;color:rgba(255,255,255,.72)}
.bn-s span i{width:8px;height:8px;border-radius:50%;display:inline-block}
@media (prefers-reduced-motion:reduce){.bn{animation:none}.bn-r img{transition:none}}
`;

export default function HeroBanner({ greeting, title, meta, chips, actions, cover, initial, panel, floats, stats }) {
  return (
    <div className="bn">
      <style>{CSS}</style>
      <div className="bn-l">
        <span className="bn-top"><i />{greeting}</span>
        <h1 className="bn-name">{title}</h1>
        {meta && <div className="bn-loc">{meta}</div>}
        {chips && <div className="bn-chips">{chips}</div>}
        {actions && <div className="bn-acts">{actions}</div>}
      </div>
      <div className="bn-r">
        {cover ? <img src={cover} alt="" /> : <div className="bn-ph">{panel || <b>{initial || "H"}</b>}</div>}
        {(floats || []).map((f, i) => <div key={i} className={"bn-fc " + f.pos}>{f.node}</div>)}
      </div>
      {stats && (
        <div className="bn-s" style={{ gridTemplateColumns: "repeat(" + stats.length + ",minmax(0,1fr))" }}>
          {stats.map((s) => <div key={s.l}><b>{s.node}</b><span>{s.dot && <i style={{ background: s.dot }} />}{s.l}</span></div>)}
        </div>
      )}
    </div>
  );
}
