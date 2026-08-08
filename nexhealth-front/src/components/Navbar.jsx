import { useState } from "react";
import { Link } from "react-router-dom";
import { HeartPulse, Menu, X } from "lucide-react";

const navLinks = [
  { label: "Início", href: "#topo" },
  { label: "Prevenção", href: "#prevencao" },
  { label: "O sistema", href: "#sistema" },
];

function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="fixed top-4 left-1/2 z-50 w-[92%] max-w-4xl -translate-x-1/2 sm:top-6">
      <nav
        className="flex items-center justify-between gap-4 rounded-full border border-white/60 bg-white/70 px-5 py-3 shadow-lg shadow-blue-900/5 backdrop-blur-xl"
        aria-label="Navegação principal"
      >
        <a href="#topo" className="flex items-center gap-2.5 shrink-0">
          <span className="relative flex h-8 w-8 items-center justify-center rounded-full bg-linear-to-br from-sky-400 to-blue-700">
            <HeartPulse className="h-4 w-4 text-white" strokeWidth={2.5} />
            <span className="animate-live-pulse absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-rose-400 ring-2 ring-white" />
          </span>
          <span className="font-display text-lg font-semibold text-slate-900">
            NexHealth
          </span>
        </a>

        <ul className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                className="rounded-full px-4 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-900/5 hover:text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        <Link
          to="/agenda"
          className="hidden shrink-0 rounded-full bg-linear-to-r from-blue-600 to-sky-500 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-600/20 transition-transform hover:scale-[1.03] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 md:inline-block"
        >
          Acessar o sistema
        </Link>

        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-label={open ? "Fechar menu" : "Abrir menu"}
          className="flex h-9 w-9 items-center justify-center rounded-full text-slate-700 hover:bg-slate-900/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600 md:hidden"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {open && (
        <div className="mt-2 flex flex-col gap-1 rounded-3xl border border-white/60 bg-white/90 p-3 shadow-lg backdrop-blur-xl md:hidden">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="rounded-full px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-900/5"
            >
              {link.label}
            </a>
          ))}
          <Link
            to="/agenda"
            className="mt-1 rounded-full bg-linear-to-r from-blue-600 to-sky-500 px-4 py-2.5 text-center text-sm font-semibold text-white"
          >
            Acessar o sistema
          </Link>
        </div>
      )}
    </header>
  );
}

export default Navbar;
