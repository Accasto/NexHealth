import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";

function Layout() {
  return (
    <div className="flex min-h-screen bg-slate-50">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, rgba(37,99,235,0.09) 1px, transparent 0)",
          backgroundSize: "24px 24px",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-72 bg-linear-to-b from-blue-100/50 to-transparent"
      />

      <Sidebar />
      <main className="relative flex-1 p-4 pt-20 sm:p-6 sm:pt-20 md:pt-6 lg:p-8 lg:pt-8">
        <Outlet />
      </main>
    </div>
  );
}

export default Layout;
