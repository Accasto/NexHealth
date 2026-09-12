import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";

function Layout() {
  return (
    <div className="relative flex min-h-screen overflow-hidden bg-slate-50">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0">
        <div className="animate-blob-float-slow absolute -left-40 -top-40 h-112 w-md rounded-full bg-blue-200/35 blur-3xl" />
        <div className="animate-blob-float-slower absolute -right-40 top-1/4 h-96 w-96 rounded-full bg-sky-200/30 blur-3xl" />
        <div className="animate-blob-float-slow absolute -bottom-40 left-1/3 h-96 w-96 rounded-full bg-indigo-100/40 blur-3xl [animation-delay:5s]" />
        <div
          className="absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, rgba(37,99,235,0.14) 1px, transparent 0)",
            backgroundSize: "26px 26px",
          }}
        />
        <div className="absolute inset-x-0 top-0 h-56 bg-linear-to-b from-white/70 to-transparent" />
      </div>

      <Sidebar />
      <main className="relative z-10 flex-1 p-4 pt-20 sm:p-6 sm:pt-20 md:pt-6 lg:p-8 lg:pt-8">
        <Outlet />
      </main>
    </div>
  );
}

export default Layout;
