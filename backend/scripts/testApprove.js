const readline = require("readline");
const base = "http://localhost:5000";
const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
let muted = false;
rl._writeToOutput = function (s) {
  if (!muted) rl.output.write(s);
  else if (s.includes("\n") || s.includes("\r")) rl.output.write("\n");
};
const ask = (q, mute) =>
  new Promise((resolve) => {
    rl.output.write(q);
    muted = !!mute;
    rl.question("", (a) => { muted = false; resolve(a.trim()); });
  });

const call = async (method, path, token, body) => {
  const h = {};
  if (token) h.Authorization = "Bearer " + token;
  if (body) h["Content-Type"] = "application/json";
  const r = await fetch(base + path, { method, headers: h, body: body ? JSON.stringify(body) : undefined });
  const ct = r.headers.get("content-type") || "";
  const data = ct.includes("json") ? await r.json() : null;
  return { status: r.status, data, ct };
};

(async () => {
  const email = process.env.SA_EMAIL || "ojain080@gmail.com";
  const pw = process.env.SA_PW || "";
  rl.close();

  const login = await call("POST", "/api/auth/login", null, { email, password: pw, role: "admin" });
  console.log("1. Super Admin login ->", login.status, login.status === 200 ? "(role: " + login.data.user.role + ")" : JSON.stringify(login.data));
  if (login.status !== 200) process.exit(1);
  const adminToken = login.data.token;

  const list = await call("GET", "/api/hostel-requests?status=pending", adminToken);
  console.log("2. Pending queue ->", list.status, "| total:", list.data && list.data.total);
  const item = list.data && list.data.items.find((i) => i.ownerEmail === "zz.test.owner@example.com");
  if (!item) { console.log("Test application not found in queue. Stopping."); process.exit(1); }
  console.log("   found:", item.hostelName, "|", item.city, "| status:", item.status);

  const file = await call("GET", "/api/hostel-requests/" + item._id + "/file/id", adminToken);
  console.log("3. KYC image ->", file.status, "|", file.ct, "(expect 200, image/png)");

  const noTok = await call("GET", "/api/hostel-requests/" + item._id + "/file/id", null);
  console.log("4. KYC image without token ->", noTok.status, "(expect 401)");

  const ap = await call("POST", "/api/hostel-requests/" + item._id + "/approve", adminToken, { note: "test approval" });
  console.log("5. Approve ->", ap.status, JSON.stringify(ap.data));
  if (ap.status !== 200) process.exit(1);

  const again = await call("POST", "/api/hostel-requests/" + item._id + "/approve", adminToken, {});
  console.log("6. Approve again ->", again.status, "(expect 400, already processed)");

  const ow = await call("POST", "/api/auth/login", null, { email: "zz.test.owner@example.com", password: "TestPass123", role: "hosteladmin" });
  console.log("7. New owner login ->", ow.status, ow.status === 200 ? "(role: " + ow.data.user.role + ", hostelName: " + ow.data.user.hostelName + ")" : JSON.stringify(ow.data));
  if (ow.status !== 200) process.exit(1);
  const ot = ow.data.token;

  const rooms = await call("GET", "/api/rooms", ot);
  console.log("8. Owner GET /api/rooms ->", rooms.status, "| rooms:", Array.isArray(rooms.data) ? rooms.data.length : "n/a", "(expect 200, 0 rooms)");
  const a1 = await call("GET", "/api/admin/hostels", ot);
  console.log("9. Owner GET /api/admin/hostels ->", a1.status, "(expect 403)");
  const a2 = await call("GET", "/api/hostel-requests", ot);
  console.log("10. Owner GET /api/hostel-requests ->", a2.status, "(expect 403)");

  const pub = await call("GET", "/api/hostels", null);
  const names = Array.isArray(pub.data) ? pub.data.map((h) => h.name) : [];
  console.log("11. Public hostels ->", names.join(", "));
})().catch((e) => { console.log("Error:", e.message); process.exit(1); });
