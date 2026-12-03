// Every call to our own API uses the token saved at login. A dead session ends cleanly:
// the saved login is cleared and the user lands on /login instead of a page full of errors.
const API = import.meta.env.VITE_API_URL || "http://localhost:5000";
const PUBLIC_PATH = /^\/(login|register|forgot-password|list-your-hostel|application-status|owners)?$|^\/hostel\//;
const AUTH_CALL = /^\/api\/(auth\/(login|register|google|forgot|reset|verify)|hostel-requests\/(status|apply)|apply-otp|health)/;
const readToken = () => {
  const t = localStorage.getItem("token");
  return t && t !== "null" && t !== "undefined" ? t : null;
};

if (!window.__hcFetchPatched) {
  window.__hcFetchPatched = true;
  const orig = window.fetch.bind(window);
  window.fetch = async (input, init = {}) => {
    let url = "";
    try { url = typeof input === "string" ? input : (input && input.url) || ""; } catch (e) {}
    if (!url.startsWith(API + "/api/")) return orig(input, init);

    const token = readToken();
    const headers = new Headers(init.headers || (typeof input !== "string" && input && input.headers) || {});
    if (token) headers.set("Authorization", "Bearer " + token);
    else if (/^Bearer\s*(null|undefined)?\s*$/i.test(headers.get("Authorization") || "")) headers.delete("Authorization");

    const res = await orig(input, Object.assign({}, init, { headers }));

    if (res.status === 401 && token && !AUTH_CALL.test(url.slice(API.length))) {
      try {
        const body = await res.clone().json();
        const dead = (body.code && String(body.code).indexOf("AUTH_") === 0) || /token|not authorized|user not found/i.test(String(body.message || ""));
        if (dead) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          if (!PUBLIC_PATH.test(window.location.pathname)) window.location.replace("/login?expired=1");
        }
      } catch (e) {}
    }
    return res;
  };
}
