import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";

function Layout() {
  return (
    <div className="flex min-h-screen bg-linear-to-br from-blue-50 via-white to-blue-50">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div className="animate-blob-float-slow absolute -left-32 -top-32 h-96 w-96 rounded-full bg-blue-300/25 blur-3xl" />
        <div className="animate-blob-float-slower absolute -right-40 top-1/3 h-112 w-md rounded-full bg-blue-200/25 blur-3xl" />
        <div className="animate-blob-float-slow absolute -bottom-32 left-1/3 h-80 w-80 rounded-full bg-sky-200/20 blur-3xl [animation-delay:4s]" />
        <div className="absolute inset-0 bg-grid-blue-faint" />
      </div>

      <Sidebar />
      <main className="relative flex-1 p-4 sm:p-6 lg:p-8">
        <Outlet />
      </main>
    </div>
  );
}

export default Layout;
