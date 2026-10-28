import { useState } from "react";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import EmailGate from "./EmailGate";
import { useAuth } from "../../context/AuthContext";

function Layout({ title, children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user } = useAuth();

  // A student must verify their email before seeing anything
  if (user && user.role === "student" && !user.isVerified) {
    return <EmailGate />;
  }

  return (
    <div className="flex min-h-screen bg-[#F5F7F2]">
      <Sidebar open={sidebarOpen} setOpen={setSidebarOpen} />
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar title={title} onMenuClick={() => setSidebarOpen(true)} />
        <main className="flex-1 p-4 lg:p-8">{children}</main>
      </div>
    </div>
  );
}

export default Layout;
