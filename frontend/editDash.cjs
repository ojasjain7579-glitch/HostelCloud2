const fs = require("fs");
const P = "src\\pages\\student\\StudentDashboard.jsx";
let s = fs.readFileSync(P, "utf8");
const A1 = "const approved = data.find((r) => r.status === 'approved')";
const A2 = "setMyRoom(approved || null)";
const c1 = s.split(A1).length - 1, c2 = s.split(A2).length - 1;
console.log("anchors: " + c1 + "," + c2);
if (s.includes("HC-ROOMSRC")) { console.log("Pehle se laga hai."); process.exit(0); }
if (c1 !== 1 || c2 !== 1) { console.log("ABORT: kuch change nahi hua."); process.exit(1); }
s = s.replace(A1, () => "const approved = Array.isArray(data) ? data.find((r) => r.status === 'approved') : null");
s = s.replace(A2, () => `// HC-ROOMSRC: the student's real roomNumber is the source of truth (works for offers, requests, moves, removals)
      let found = approved || null
      try {
        const meRes = await fetch('http://localhost:5000/api/auth/me', { headers: { Authorization: \`Bearer \${token}\` }, cache: 'no-store' })
        if (meRes.ok) {
          const me = await meRes.json()
          if (me && me.roomNumber) {
            let roomObj = null
            try {
              const rr = await fetch('http://localhost:5000/api/rooms', { headers: { Authorization: \`Bearer \${token}\` }, cache: 'no-store' })
              const list = rr.ok ? await rr.json() : []
              roomObj = Array.isArray(list) ? list.find((x) => String(x.roomNumber) === String(me.roomNumber)) : null
            } catch (e) {}
            found = { status: 'approved', room: roomObj || { roomNumber: me.roomNumber } }
          } else {
            found = null
          }
        }
      } catch (e) {}
      setMyRoom(found)`);
fs.writeFileSync(P, s, "utf8");
console.log("UPDATED StudentDashboard.jsx");
