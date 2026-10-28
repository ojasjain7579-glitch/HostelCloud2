// Adds the logged-in user's token to every call to our own API, so no page can forget it.
const API = import.meta.env.VITE_API_URL || "http://localhost:5000";
if (!window.__hcFetchPatched) {
  window.__hcFetchPatched = true;
  const orig = window.fetch.bind(window);
  window.fetch = (input, init = {}) => {
    try {
      const url = typeof input === "string" ? input : (input && input.url) || "";
      const token = localStorage.getItem("token");
      if (token && url.startsWith(API + "/api/")) {
        const headers = new Headers(init.headers || (typeof input !== "string" && input && input.headers) || {});
        if (!headers.has("Authorization")) headers.set("Authorization", `Bearer ${token}`);
        return orig(input, { ...init, headers });
      }
    } catch (e) {}
    return orig(input, init);
  };
}