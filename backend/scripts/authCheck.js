const base = "http://localhost:5000";
(async () => {
  const email = process.env.CHK_EMAIL, password = process.env.CHK_PW, role = process.env.CHK_ROLE || undefined;
  const r = await fetch(base + "/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password, role }) });
  const d = await r.json().catch(() => ({}));
  console.log("1. login ->", r.status, r.status === 200 ? "role=" + d.user.role : JSON.stringify(d));
  if (r.status !== 200) return;
  console.log("   token received:", d.token ? "yes (" + d.token.length + " chars)" : "NO");
  const me = await fetch(base + "/api/auth/me", { headers: { Authorization: "Bearer " + d.token } });
  console.log("2. /api/auth/me ->", me.status, me.status === 200 ? "ok" : JSON.stringify(await me.json().catch(() => ({}))));
  const path = d.user.role === "hosteladmin" ? "/api/hostel-admin/data/dashboard" : d.user.role === "admin" ? "/api/platform/overview" : "/api/notices";
  const x = await fetch(base + path, { headers: { Authorization: "Bearer " + d.token } });
  console.log("3. " + path + " ->", x.status, x.status === 200 ? "ok" : JSON.stringify(await x.json().catch(() => ({}))));
})().catch((e) => console.log("Error:", e.message));
