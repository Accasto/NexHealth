import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import { useEffect } from "react";
import { useSocket } from "../hooks/useSocket";

function Layout() {
  const { on } = useSocket();

  useEffect(() => {
    return on("dados:atualizados", (payload) => {
      window.dispatchEvent(
        new CustomEvent("nexhealth:dados-atualizados", { detail: payload }),
      );
    });
  }, [on]);

  return (
    <div className="relative flex min-h-screen bg-linear-to-br from-blue-50 via-white to-sky-50">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div className="bg-grid-blue-faint absolute inset-0" />
        <div className="animate-blob-float-slow absolute -left-40 -top-40 h-112 w-md rounded-full bg-blue-200/40 blur-3xl" />
        <div className="animate-blob-float-slower absolute -right-40 top-1/4 h-96 w-96 rounded-full bg-sky-200/35 blur-3xl" />
        <div className="animate-blob-float-slow absolute -bottom-40 left-1/3 h-96 w-96 rounded-full bg-indigo-100/40 blur-3xl [animation-delay:5s]" />
        <div className="absolute inset-x-0 top-0 h-56 bg-linear-to-b from-white/60 to-transparent" />
      </div>

      <Sidebar />
      <main className="relative z-10 min-w-0 flex-1 p-4 pt-20 sm:p-6 sm:pt-20 md:pt-6 lg:p-8 lg:pt-8">
        <Outlet />
      </main>
    </div>
  );
}

export default Layout;