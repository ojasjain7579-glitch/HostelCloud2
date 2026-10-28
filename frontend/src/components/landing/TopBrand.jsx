import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  MdMeetingRoom, MdReceiptLong, MdReport, MdGroups, MdSecurity, MdRestaurant,
  MdEventAvailable, MdExitToApp, MdArrowForward, MdCheckCircle, MdSmartphone,
} from "react-icons/md";

const FEATS = [
  { k: "rooms", n: "Rooms", Ic: MdMeetingRoom, c: "#7DF9C1", ring: 1, tilt: -6, t: "Book a room online", d: "Browse rooms with real photos, rent and facilities, then send one request.", pts: ["Real photos", "Rent upfront", "Private KYC"] },
  { k: "rent", n: "Rent", Ic: MdReceiptLong, c: "#FFC93C", ring: 1, tilt: 5, t: "Pay rent, keep every receipt", d: "Pay online and download a stamped receipt. Late fee is shown clearly, no surprises.", pts: ["Online payment", "Stamped receipt", "Warden notified"] },
  { k: "mess", n: "Mess", Ic: MdRestaurant, c: "#FF9A7A", ring: 1, tilt: -4, t: "Hostel food, one tap away", d: "See the weekly menu with weekend and festival specials. Join or leave the mess any time.", pts: ["Weekly menu", "Join or leave", "Fee on your rent"] },
  { k: "leave", n: "Leave", Ic: MdEventAvailable, c: "#C4B5FD", ring: 1, tilt: 6, t: "Ask for leave in seconds", d: "Send your dates and reason. The warden approves or declines with a note.", pts: ["Dates and reason", "Warden note", "Live status"] },
  { k: "gate", n: "Gate pass", Ic: MdExitToApp, c: "#6EE7B7", ring: 1, tilt: -5, t: "A stamped gate pass", d: "Approved leave becomes a digital pass with a unique code to show at the gate.", pts: ["Unique code", "Stamped pass", "No register"] },
  { k: "complaints", n: "Complaints", Ic: MdReport, c: "#F9A8D4", ring: 2, tilt: 5, t: "Raise it once, track it till fixed", d: "Tell the warden what is wrong and watch it move from pending to resolved.", pts: ["Pick a category", "Live updates", "Resolved alert"] },
  { k: "visitors", n: "Visitors", Ic: MdGroups, c: "#FDBA74", ring: 2, tilt: -6, t: "Family visits, sorted early", d: "Add your visitor and the date. The warden approves before they arrive.", pts: ["Only you see them", "Pre-approved", "Warden note"] },
  { k: "kyc", n: "Private KYC", Ic: MdSecurity, c: "#9AD7FF", ring: 2, tilt: 4, t: "Verified and private", d: "Every student verifies their email, and KYC documents are visible only to the warden.", pts: ["Email verified", "Never public", "Warden only"] },
].map((x, i) => ({ ...x, i }));

const CLOUDS = [
  { y: "7%", w: 190, o: 0.1, d: 80, dl: -12 },
  { y: "26%", w: 120, o: 0.08, d: 100, dl: -55 },
  { y: "44%", w: 90, o: 0.12, d: 64, dl: -30 },
  { y: "62%", w: 230, o: 0.07, d: 120, dl: -80 },
  { y: "82%", w: 150, o: 0.09, d: 90, dl: -25 },
];

const CloudShape = () => (
  <svg className="cl" viewBox="0 0 200 120" aria-hidden="true">
    <g fill="#fff">
      <rect x="30" y="62" width="140" height="42" rx="21" />
      <circle cx="70" cy="62" r="30" />
      <circle cx="108" cy="48" r="40" />
      <circle cx="146" cy="66" r="26" />
    </g>
  </svg>
);

const TopBrand = ({ dash }) => {
  const [on, setOn] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return undefined;
    const t = setInterval(() => setOn((i) => (i + 1) % FEATS.length), 3400);
    return () => clearInterval(t);
  }, [paused]);

  const f = FEATS[on];
  const r1 = FEATS.filter((x) => x.ring === 1);
  const r2 = FEATS.filter((x) => x.ring === 2);

  const node = (x, idx, n, off) => {
    const a = (((360 / n) * idx + off) * Math.PI) / 180;
    const pick = () => { setOn(x.i); setPaused(true); };
    return (
      <button
        key={x.k}
        type="button"
        className={"tb-node" + (on === x.i ? " on" : "")}
        style={{ left: 50 + 50 * Math.cos(a) + "%", top: 50 + 50 * Math.sin(a) + "%", "--c": x.c, "--t": x.tilt + "deg" }}
        onMouseEnter={pick}
        onFocus={pick}
        onClick={pick}
        aria-label={x.n}
      >
        <span className="tb-in">
          <span className="tb-ico"><x.Ic /></span>
          <span className="tb-lab">{x.n}</span>
        </span>
      </button>
    );
  };

  return (
    <section id="top" className="tb-sec">
      <div className="tb-dots" />
      {CLOUDS.map((c, i) => (
        <div key={i} className="tb-cloud" style={{ "--y": c.y, "--w": c.w + "px", "--o": c.o, "--d": c.d + "s", "--dl": c.dl + "s" }}>
          <CloudShape />
        </div>
      ))}

      <div className="tb-wrap">
        <div>
          <span className="tb-tag"><MdCheckCircle /> This is HostelCloud</span>
          <h1 className="tb-h">One cloud for <span className="tb-g">every hostel.</span></h1>
          <p className="tb-p">HostelCloud gives every hostel its own digital home: rooms, residents, rent, complaints, visitors, mess, leave and gate passes, all managed from one simple app.</p>
          <div className="tb-actions">
            <Link to={dash || "/register"} className="tb-btn tb-btn-p">{dash ? "Open dashboard" : "Get started free"} <MdArrowForward style={{ fontSize: 20 }} /></Link>
            <a href="#features" className="tb-btn tb-btn-g">Explore features</a>
          </div>
          <div className="tb-vals">
            <div className="tb-val" style={{ "--c": "#7DF9C1" }}><i><MdSmartphone /></i><div><b>Simple for students</b><span>Book a room, pay rent and ask for leave from your phone.</span></div></div>
            <div className="tb-val" style={{ "--c": "#FFC93C" }}><i><MdGroups /></i><div><b>Clear for wardens</b><span>Requests, rent and complaints in one dashboard.</span></div></div>
            <div className="tb-val" style={{ "--c": "#9AD7FF" }}><i><MdSecurity /></i><div><b>Private by design</b><span>Verified accounts, KYC only the warden can open.</span></div></div>
          </div>
        </div>

        <div className="tb-stage" onMouseLeave={() => setPaused(false)}>
          <div className="tb-orbit">
            <div className="tb-glow" />
            <div className="tb-ring r1">{r1.map((x, i) => node(x, i, r1.length, -90))}</div>
            <div className="tb-ring r2">{r2.map((x, i) => node(x, i, r2.length, 90))}</div>
            <div className="tb-core">
              <div className="tb-cloudbox">
                <CloudShape />
                <svg className="tb-logo" viewBox="0 0 44 44" fill="none" aria-hidden="true">
                  <rect width="44" height="44" rx="13" fill="#7DF9C1" />
                  <path d="M11 21.5 22 12l11 9.5V32a1 1 0 0 1-1 1H12a1 1 0 0 1-1-1V21.5Z" fill="#0F1F1C" />
                  <circle cx="22" cy="23" r="3.2" fill="#7DF9C1" />
                  <rect x="21" y="25" width="2" height="5" rx="1" fill="#7DF9C1" />
                </svg>
              </div>
            </div>
          </div>
          <div key={f.k} className="tb-detail" style={{ "--c": f.c }}>
            <div className="tb-dh"><i><f.Ic /></i><b>{f.t}</b></div>
            <p className="tb-dp">{f.d}</p>
            <div className="tb-pts">{f.pts.map((p) => <span key={p}><MdCheckCircle /> {p}</span>)}</div>
            <a href="#features" className="tb-more">See it in features <MdArrowForward /></a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default TopBrand;