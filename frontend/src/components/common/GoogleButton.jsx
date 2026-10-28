import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";
const CLIENT_ID =
  import.meta.env.VITE_GOOGLE_CLIENT_ID ||
  "206875200227-tt9496os3k72rvk4u87rql47tt34nsqd.apps.googleusercontent.com";

const GoogleButton = ({ hostelId = "" }) => {
  const hostelRef = useRef(hostelId);
  hostelRef.current = hostelId;
  const boxRef = useRef(null);
  const btnRef = useRef(null);
  const { login } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState("");

  useEffect(() => {
    const init = () => {
      if (!window.google || !window.google.accounts || !btnRef.current) return;
      const width = Math.min(400, Math.max(220, Math.floor(boxRef.current ? boxRef.current.offsetWidth : 340)));
      window.google.accounts.id.initialize({
        client_id: CLIENT_ID,
        callback: async (resp) => {
          setError("");
          try {
            const res = await fetch(`${API}/api/auth/google`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ credential: resp.credential, hostelId: hostelRef.current }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.message || "Google sign-in failed");
            login(data.user, data.token);
            navigate("/student/dashboard");
          } catch (e) {
            setError(e.message);
          }
        },
      });
      btnRef.current.innerHTML = "";
      window.google.accounts.id.renderButton(btnRef.current, {
        theme: "outline", size: "large", shape: "pill", text: "continue_with", logo_alignment: "center", width,
      });
    };

    if (window.google && window.google.accounts) {
      init();
      return;
    }
    let s = document.querySelector("script[data-gsi]");
    if (!s) {
      s = document.createElement("script");
      s.src = "https://accounts.google.com/gsi/client";
      s.async = true;
      s.defer = true;
      s.setAttribute("data-gsi", "1");
      document.head.appendChild(s);
    }
    s.addEventListener("load", init);
    return () => s.removeEventListener("load", init);
  }, []);

  return (
    <div ref={boxRef} className="w-full">
      <div className="rounded-full p-1 bg-white border border-gray-200 shadow-sm hover:shadow-md transition-shadow flex justify-center">
        <div ref={btnRef} className="min-h-[44px]" />
      </div>
      <p className="text-xs text-gray-400 text-center mt-2.5">Fastest way in: no password, email is verified automatically.</p>
      {error && <p className="text-xs text-red-600 text-center mt-2">{error}</p>}
    </div>
  );
};

export default GoogleButton;
