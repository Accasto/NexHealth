import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { Menu, X, Activity } from "lucide-react";

const navLinks = [
  { label: "Dashboard", href: "/agenda", isRoute: true },
  { label: "Contato", href: "#contato", isRoute: false },
];

function Navbar() {
  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 24);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <motion.header
      initial={{ y: -48, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-x-0 top-3 z-50 px-3 sm:top-5 sm:px-6"
    >
      <nav
        onMouseLeave={() => setHovered(null)}
        className={`mx-auto flex w-full max-w-4xl items-center justify-between gap-3 rounded-full border border-slate-200/70 bg-white/90 px-3.5 py-2.5 backdrop-blur-xl transition-shadow duration-300 sm:gap-6 sm:px-6 ${
          scrolled
            ? "shadow-lg shadow-slate-900/10"
            : "shadow-sm shadow-slate-900/4"
        }`}
        aria-label="Navegação principal"
      >
        <a
          href="#topo"
          className="font-display flex shrink-0 items-center gap-1.5 text-lg font-bold tracking-tight"
        >
          <motion.span
            whileHover={{ scale: 1.15, rotate: -8 }}
            transition={{ type: "spring", stiffness: 300, damping: 12 }}
            className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-600 text-white"
          >
            <Activity className="h-3.5 w-3.5" strokeWidth={2.4} />
          </motion.span>
          <span className="flex items-baseline">
            <span className="text-slate-900">Nex</span>
            <span className="text-blue-600">Health</span>
          </span>
        </a>

        <ul className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => (
            <li
              key={link.href}
              className="relative"
              onMouseEnter={() => setHovered(link.href)}
            >
              {hovered === link.href && (
                <motion.span
                  layoutId="nav-hover-pill"
                  className="absolute inset-0 rounded-full bg-blue-50"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              )}
              {link.isRoute ? (
                <Link
                  to={link.href}
                  className="relative block rounded-full px-4 py-2 text-sm font-medium text-slate-600 hover:text-blue-600 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-offset-4 focus-visible:ring-blue-600"
                >
                  {link.label}
                </Link>
              ) : (
                <a
                  href={link.href}
                  className="relative block rounded-full px-4 py-2 text-sm font-medium text-slate-600 hover:text-blue-600 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-offset-4 focus-visible:ring-blue-600"
                >
                  {link.label}
                </a>
              )}
            </li>
          ))}
        </ul>

        <div className="hidden items-center gap-2 md:flex">
          <Link
            to="/login"
            className="rounded-full px-4 py-2 text-sm font-semibold text-slate-600 hover:text-blue-600 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-blue-600"
          >
            Login
          </Link>
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.96 }}
            transition={{ type: "spring", stiffness: 400, damping: 20 }}
          >
            <Link
              to="/register"
              className="block rounded-full bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-blue-700"
            >
              Registrar-se
            </Link>
          </motion.div>
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label={open ? "Fechar menu" : "Abrir menu"}
          className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full text-slate-700 hover:bg-blue-50 hover:text-blue-600 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-blue-600 md:hidden"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={open ? "x" : "menu"}
              initial={{ rotate: -90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 90, opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="flex"
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </motion.span>
          </AnimatePresence>
        </button>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="mx-auto mt-2 flex w-full max-w-4xl flex-col gap-1 rounded-3xl border border-slate-200/70 bg-white/95 p-3 shadow-lg shadow-slate-900/10 backdrop-blur-xl md:hidden"
          >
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
              to="/login"
              onClick={() => setOpen(false)}
              className="rounded-full px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-blue-50 hover:text-blue-600"
            >
              Login
            </Link>
            <Link
              to="/register"
              onClick={() => setOpen(false)}
              className="rounded-full bg-blue-600 px-4 py-2.5 text-center text-sm font-semibold text-white hover:bg-blue-700"
            >
              Registrar-se
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}

export default Navbar;
