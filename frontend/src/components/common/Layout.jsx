import { useState } from "react";
import { useLocation } from "react-router-dom";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import EmailGate from "./EmailGate";
import { useAuth } from "../../context/AuthContext";

const LIGHT = "radial-gradient(1200px 500px at 70% -10%, rgba(125,249,193,.18), transparent 60%), #F3F6F1";
const DARK = "radial-gradient(1100px 520px at 75% -10%, rgba(125,249,193,.14), transparent 60%), radial-gradient(800px 420px at 0% 100%, rgba(34,139,230,.10), transparent 60%), #07100E";

function Layout({ title, children, dark = false }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user } = useAuth();
  const loc = useLocation();

  // A student must verify their email before seeing anything
  if (user && user.role === "student" && !user.isVerified) {
    return <EmailGate />;
  }

  return (
    <div className={"flex min-h-screen" + (dark ? " app-dark" : "")} style={{ background: dark ? DARK : LIGHT }}>
      <Sidebar open={sidebarOpen} setOpen={setSidebarOpen} />
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar title={title} onMenuClick={() => setSidebarOpen(true)} dark={dark} />
        <main key={loc.pathname} className="hc-page flex-1 p-4 lg:p-8 max-w-[1500px] w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}

export default Layout;
