import { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X } from "lucide-react";
import HeartbeatLogo from "./HeartbeatLogo";

const navLinks = [
  { label: "Dashboard", href: "/agenda", isRoute: true },
  { label: "Contato", href: "#contato", isRoute: false },
];

function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="fixed top-4 left-1/2 z-50 w-[94%] max-w-5xl -translate-x-1/2 sm:top-6">
      <nav
        className="flex items-center justify-between gap-4 rounded-full border border-blue-100 bg-white/90 px-4 py-2.5 shadow-lg shadow-blue-900/5 backdrop-blur-xl sm:px-6"
        aria-label="Navegação principal"
      >
        <a href="#topo" className="flex items-center gap-2.5 shrink-0">
          <HeartbeatLogo />
          <span className="font-display text-lg font-bold text-blue-600">
            NexHealth
          </span>
        </a>

        <ul className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => (
            <li key={link.href}>
              {link.isRoute ? (
                <Link
                  to={link.href}
                  className="hover-heartbeat rounded-full px-4 py-2 text-sm font-medium text-slate-600 hover:text-blue-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                >
                  {link.label}
                </Link>
              ) : (
                <a
                  href={link.href}
                  className="hover-heartbeat rounded-full px-4 py-2 text-sm font-medium text-slate-600 hover:text-blue-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                >
                  {link.label}
                </a>
              )}
            </li>
          ))}
        </ul>

        <div className="hidden items-center gap-2 md:flex">
          <Link
            to="/agenda"
            className="hover-heartbeat rounded-full px-4 py-2 text-sm font-semibold text-slate-600 hover:text-blue-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            Login
          </Link>
          <Link
            to="/agenda"
            className="hover-heartbeat rounded-full bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
          >
            Registrar-se
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-label={open ? "Fechar menu" : "Abrir menu"}
          className="flex h-9 w-9 items-center justify-center rounded-full text-slate-700 hover:bg-blue-50 hover:text-blue-600 focus-visible:outline-2 focus-visible:outline-blue-600 md:hidden"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {open && (
        <div className="mt-2 flex flex-col gap-1 rounded-3xl border border-blue-100 bg-white/95 p-3 shadow-lg backdrop-blur-xl md:hidden">
          {navLinks.map((link) =>
            link.isRoute ? (
              <Link
                key={link.href}
                to={link.href}
                onClick={() => setOpen(false)}
                className="rounded-full px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-blue-50 hover:text-blue-600"
              >
                {link.label}
              </Link>
            ) : (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="rounded-full px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-blue-50 hover:text-blue-600"
              >
                {link.label}
              </a>
            ),
          )}
          <Link
            to="/agenda"
            onClick={() => setOpen(false)}
            className="rounded-full px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-blue-50 hover:text-blue-600"
          >
            Login
          </Link>
          <Link
            to="/agenda"
            onClick={() => setOpen(false)}
            className="rounded-full bg-blue-600 px-4 py-2.5 text-center text-sm font-semibold text-white hover:bg-blue-700"
          >
            Registrar-se
          </Link>
        </div>
      )}
    </header>
  );
}

export default Navbar;
