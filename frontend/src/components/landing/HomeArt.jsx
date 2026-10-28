import { MdMeetingRoom, MdReceiptLong, MdGroups, MdSecurity, MdReport } from "react-icons/md";

export const CtHouse = () => (
  <svg viewBox="0 0 160 150" aria-hidden="true">
    <rect x="30" y="66" width="100" height="70" rx="8" fill="#fff" stroke="#0F1F1C" strokeWidth="4" />
    <path d="M16 72 80 16l64 56Z" fill="#FF6A3D" stroke="#0F1F1C" strokeWidth="4" strokeLinejoin="round" />
    <rect x="108" y="26" width="14" height="26" fill="#FFC93C" stroke="#0F1F1C" strokeWidth="4" />
    <path d="M66 136v-28a14 14 0 0 1 28 0v28Z" fill="#7DF9C1" stroke="#0F1F1C" strokeWidth="4" />
    <circle cx="87" cy="120" r="2.5" fill="#0F1F1C" />
    <rect x="40" y="82" width="18" height="18" rx="3" fill="#FFC93C" stroke="#0F1F1C" strokeWidth="4" />
    <rect x="102" y="82" width="18" height="18" rx="3" fill="#FFC93C" stroke="#0F1F1C" strokeWidth="4" />
  </svg>
);

export const CtBed = () => (
  <svg viewBox="0 0 170 120" aria-hidden="true">
    <rect x="12" y="52" width="146" height="44" rx="10" fill="#7DF9C1" stroke="#0F1F1C" strokeWidth="4" />
    <rect x="12" y="28" width="16" height="86" rx="6" fill="#0F1F1C" />
    <rect x="30" y="36" width="44" height="22" rx="11" fill="#fff" stroke="#0F1F1C" strokeWidth="4" />
    <rect x="78" y="50" width="80" height="26" rx="6" fill="#FFC93C" stroke="#0F1F1C" strokeWidth="4" />
    <rect x="140" y="96" width="12" height="16" fill="#0F1F1C" />
    <path d="M110 58v14M126 58v14M142 58v14" stroke="#0F1F1C" strokeWidth="3" strokeLinecap="round" />
  </svg>
);

export const CtKey = () => (
  <svg viewBox="0 0 150 90" aria-hidden="true">
    <path d="M58 45h74" stroke="#0F1F1C" strokeWidth="14" strokeLinecap="round" />
    <path d="M58 45h74" stroke="#FFC93C" strokeWidth="6" strokeLinecap="round" />
    <path d="M112 45v20M126 45v14" stroke="#0F1F1C" strokeWidth="9" strokeLinecap="round" />
    <circle cx="34" cy="45" r="27" fill="#FFC93C" stroke="#0F1F1C" strokeWidth="4" />
    <circle cx="34" cy="45" r="10" fill="#fff" stroke="#0F1F1C" strokeWidth="4" />
  </svg>
);

export const CtChai = () => (
  <svg viewBox="0 0 120 124" aria-hidden="true">
    <path className="ct-steam" d="M40 44c-6-8 6-12 0-22" fill="none" stroke="#0F1F1C" strokeWidth="4" strokeLinecap="round" />
    <path className="ct-steam" style={{ animationDelay: "-.8s" }} d="M58 44c-6-8 6-12 0-22" fill="none" stroke="#0F1F1C" strokeWidth="4" strokeLinecap="round" />
    <path className="ct-steam" style={{ animationDelay: "-1.6s" }} d="M76 44c-6-8 6-12 0-22" fill="none" stroke="#0F1F1C" strokeWidth="4" strokeLinecap="round" />
    <path d="M24 56h64v22a26 26 0 0 1-26 26H50a26 26 0 0 1-26-26Z" fill="#fff" stroke="#0F1F1C" strokeWidth="4" />
    <path d="M88 64h8a12 12 0 0 1 0 24h-10" fill="none" stroke="#0F1F1C" strokeWidth="4" />
    <ellipse cx="56" cy="110" rx="42" ry="7" fill="#7DF9C1" stroke="#0F1F1C" strokeWidth="4" />
    <path d="M30 62h52" stroke="#FF6A3D" strokeWidth="6" strokeLinecap="round" />
  </svg>
);

const pos = (i, n, off) => {
  const a = (((360 / n) * i + off) * Math.PI) / 180;
  return { left: 50 + 50 * Math.cos(a) + "%", top: 50 + 50 * Math.sin(a) + "%" };
};

export const BrandOrbit = () => {
  const r1 = [[MdMeetingRoom, "#7DF9C1"], [MdReceiptLong, "#FFC93C"], [MdGroups, "#FF9A7A"]];
  const r2 = [[MdSecurity, "#9AD7FF"], [MdReport, "#F9A8D4"]];
  return (
    <div className="bd-orbit" aria-hidden="true">
      <div className="bd-glow" />
      <div className="bd-ring r1">
        {r1.map(([Ic, c], i) => (
          <span key={i} className="bd-node" style={{ ...pos(i, 3, -90), background: c }}><span className="bd-in"><Ic /></span></span>
        ))}
      </div>
      <div className="bd-ring r2">
        {r2.map(([Ic, c], i) => (
          <span key={i} className="bd-node" style={{ ...pos(i, 2, 0), background: c }}><span className="bd-in"><Ic /></span></span>
        ))}
      </div>
      <div className="bd-core">
        <svg width="64" height="64" viewBox="0 0 44 44" fill="none">
          <rect width="44" height="44" rx="13" fill="#7DF9C1" />
          <path d="M11 21.5 22 12l11 9.5V32a1 1 0 0 1-1 1H12a1 1 0 0 1-1-1V21.5Z" fill="#0F1F1C" />
          <circle cx="22" cy="23" r="3.2" fill="#7DF9C1" />
          <rect x="21" y="25" width="2" height="5" rx="1" fill="#7DF9C1" />
        </svg>
      </div>
    </div>
  );
};