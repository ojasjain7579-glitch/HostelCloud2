import { createContext, useContext, useState, useEffect } from "react";
import "../fetchAuth";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";
const AuthContext = createContext(null);

const readJson = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
const readToken = () => {
  const t = localStorage.getItem("token");
  return t && t !== "null" && t !== "undefined" ? t : null;
};

export function AuthProvider({ children }) {
  // State is read straight from localStorage, so no request can ever leave with a missing token
  const [token, setToken] = useState(readToken);
  const [user, setUser] = useState(() => (readToken() ? readJson("user") : null));
  const loading = false;

  const clear = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("user");
    localStorage.removeItem("token");
  };

  // Check the saved login once per token. A dead one is cleared, a live one refreshes the profile.
  useEffect(() => {
    if (!token) return undefined;
    let dead = false;
    fetch(`${API}/api/auth/me`, { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" })
      .then((r) => {
        if (r.status === 401) { if (!dead) clear(); return null; }
        return r.ok ? r.json() : null;
      })
      .then((fresh) => {
        if (dead || !fresh) return;
        setUser((prev) => {
          const merged = { ...(prev || {}), ...fresh };
          localStorage.setItem("user", JSON.stringify(merged));
          return merged;
        });
      })
      .catch(() => {});
    return () => { dead = true; };
  }, [token]);

  const login = (userData, authToken) => {
    localStorage.setItem("user", JSON.stringify(userData));
    localStorage.setItem("token", authToken);
    setUser(userData);
    setToken(authToken);
  };

  // Merge changed fields (name, phone, photo...) into the logged-in user everywhere
  const updateUser = (changes) => {
    setUser((prev) => {
      const merged = { ...(prev || {}), ...changes };
      localStorage.setItem("user", JSON.stringify(merged));
      return merged;
    });
  };

  const logout = () => clear();

  return (
    <AuthContext.Provider value={{ user, token, login, logout, updateUser, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
