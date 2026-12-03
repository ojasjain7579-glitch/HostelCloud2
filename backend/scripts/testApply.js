const base = "http://localhost:5000";
(async () => {
  const q = await fetch(base + "/api/hostel-requests");
  console.log("GET /api/hostel-requests ->", q.status, "(expect 401)");
  if (q.status === 404) { console.log("Route is not wired in index.js. Stopping."); process.exit(1); }

  const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64");
  const fd = new FormData();
  const f = {
    ownerName: "ZZ Test Owner", ownerEmail: "zz.test.owner@example.com", ownerPhone: "9000000001",
    password: "TestPass123", hostelName: "ZZ Test Hostel", type: "coed", city: "Indore",
    locality: "Vijay Nagar", address: "Test address, Indore", idType: "aadhar", idNumber: "123456789012",
    estimatedRooms: "10", estimatedBeds: "30",
  };
  Object.keys(f).forEach((k) => fd.append(k, f[k]));
  fd.append("idImage", new Blob([png], { type: "image/png" }), "id.png");

  const r = await fetch(base + "/api/hostel-requests/apply", { method: "POST", body: fd });
  console.log("POST /apply ->", r.status, await r.text());
})().catch((e) => { console.log("Error:", e.message); process.exit(1); });
