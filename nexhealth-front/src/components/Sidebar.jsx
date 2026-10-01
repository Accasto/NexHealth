import { useState } from "react";
import { NavLink, Link, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import {
  CalendarHeart,
  Smile,
  Activity,
  Sparkles,
  ShieldCheck,
  ChevronLeft,
  Menu,
  X,
  LogOut,
} from "lucide-react";
import NotificationsBell from "./NotificationsBell";
import Logo from "./Logo";
import { useAuth } from "../hooks/useAuth";

const links = [
  { to: "/agenda", label: "Agenda Médica", icon: CalendarHeart },
  { to: "/emocional", label: "Saúde Emocional", icon: Smile },
  { to: "/fisica", label: "Saúde Física", icon: Activity },
  { to: "/ia", label: "Assistente IA", icon: Sparkles },
  { to: "/conta", label: "Conta e privacidade", icon: ShieldCheck },
];

function SidebarLinks({ collapsed, onNavigate }) {
  const location = useLocation();

  return (
    <nav className="flex flex-col gap-1">
      {links.map((link) => {
        const isActive = location.pathname === link.to;
        return (
          <NavLink
            key={link.to}
            to={link.to}
            onClick={onNavigate}
            title={collapsed ? link.label : undefined}
            className={`relative flex items-center gap-3 rounded-xl px-3 py-2.5 font-medium transition-colors ${
              collapsed ? "justify-center" : ""
            } ${
              isActive
                ? "text-blue-700"
                : "text-blue-50/80 hover:bg-white/10 hover:text-white"
            }`}
          >
            {isActive && (
              <motion.span
                layoutId="sidebar-active"
                transition={{ type: "spring", stiffness: 380, damping: 32 }}
                className="absolute inset-0 rounded-xl bg-white shadow-sm shadow-blue-900/20"
              />
            )}
            <link.icon className="relative z-10 h-5 w-5 shrink-0" />
            {!collapsed && (
              <span className="relative z-10 truncate text-sm">
                {link.label}
              </span>
            )}
          </NavLink>
        );
      })}
    </nav>
  );
}

function SidebarFooter({ collapsed, onNavigate }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    if (onNavigate) onNavigate();
    logout();
    navigate("/login", { replace: true });
  }

  return (
    <div className="mt-auto border-t border-white/15 pt-3">
      {!collapsed && user && (
        <p className="truncate px-3 pb-2 text-xs text-blue-50/70">
          {user.name}
        </p>
      )}
      <button
        type="button"
        onClick={handleLogout}
        title={collapsed ? "Sair" : undefined}
        className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 font-medium text-blue-50/80 transition-colors hover:bg-white/10 hover:text-white ${
          collapsed ? "justify-center" : ""
        }`}
      >
        <LogOut className="h-5 w-5 shrink-0" />
        {!collapsed && <span className="truncate text-sm">Sair</span>}
      </button>
    </div>
  );
}

function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setMobileOpen(true)}
        aria-label="Abrir menu"
        className="fixed left-4 top-4 z-30 flex h-10 w-10 items-center justify-center rounded-xl border border-white/30 bg-blue-600/90 text-white shadow-sm backdrop-blur-sm md:hidden"
      >
        <Menu className="h-5 w-5" />
      </button>

      <motion.aside
        animate={{ width: collapsed ? 88 : 264 }}
        transition={{ type: "spring", stiffness: 260, damping: 28 }}
        className="bg-grid-blue relative z-20 hidden shrink-0 flex-col gap-6 p-4 md:sticky md:top-0 md:flex md:h-screen"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div className="animate-blob-float-slow absolute -left-16 -top-16 h-56 w-56 rounded-full bg-white/10 blur-3xl" />
          <div className="animate-blob-float-slower absolute -bottom-24 -right-10 h-64 w-64 rounded-full bg-sky-300/20 blur-3xl" />
        </div>

        <div className="relative z-10 flex items-center justify-between gap-2">
          <AnimatePresence mode="wait" initial={false}>
            {!collapsed && (
              <motion.div
                key="logo"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
              >
                <Link to="/" aria-label="Ir para a página inicial">
                  <Logo size="sm" light />
                </Link>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex shrink-0 items-center gap-1">
            {!collapsed && <NotificationsBell light />}
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              aria-label={collapsed ? "Expandir menu" : "Recolher menu"}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-blue-50/80 transition-colors hover:bg-white/10 hover:text-white"
            >
              <motion.span
                animate={{ rotate: collapsed ? 180 : 0 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
              >
                <ChevronLeft className="h-4 w-4" />
              </motion.span>
            </button>
          </div>
        </div>

        <div className="relative z-10 min-h-0 flex-1 overflow-y-auto">
          <SidebarLinks collapsed={collapsed} />
        </div>

        <div className="relative z-10 mt-auto">
          <SidebarFooter collapsed={collapsed} />
        </div>
      </motion.aside>

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-30 bg-slate-900/40 backdrop-blur-[2px] md:hidden"
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="bg-grid-blue fixed inset-y-0 left-0 z-40 flex w-72 flex-col gap-6 p-5 shadow-xl md:hidden"
            >
              <div className="relative z-10 flex items-center justify-between">
                <Link
                  to="/"
                  aria-label="Ir para a página inicial"
                  onClick={() => setMobileOpen(false)}
                >
                  <Logo size="sm" light />
                </Link>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Fechar menu"
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-blue-50/80 hover:bg-white/10 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="relative z-10">
                <SidebarLinks
                  collapsed={false}
                  onNavigate={() => setMobileOpen(false)}
                />
              </div>

              <div className="relative z-10 mt-auto">
                <SidebarFooter
                  collapsed={false}
                  onNavigate={() => setMobileOpen(false)}
                />
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

export default Sidebar;