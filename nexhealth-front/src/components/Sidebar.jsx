import { NavLink } from "react-router-dom";
import NotificationsBell from "./NotificationsBell";

const links = [
  { to: "/agenda", label: "Agenda Médica" },
  { to: "/emocional", label: "Saúde Emocional" },
  { to: "/fisica", label: "Saúde Física" },
  { to: "/ia", label: "Assistente IA" },
];

function Sidebar() {
  return (
    <aside className="relative z-10 w-64 shrink-0 border-r border-slate-200 bg-white/80 p-6 backdrop-blur-sm flex flex-col gap-2">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-xl font-bold">
          <span className="text-slate-900">Nex</span>
          <span className="text-blue-600">Health</span>
        </h1>
        <NotificationsBell />
      </div>

      {links.map((link) => (
        <NavLink
          key={link.to}
          to={link.to}
          className={({ isActive }) =>
            `px-4 py-2 rounded-lg font-medium ${
              isActive
                ? "bg-blue-500 text-white"
                : "text-gray-600 hover:bg-gray-100"
            }`
          }
        >
          {link.label}
        </NavLink>
      ))}
    </aside>
  );
}

export default Sidebar;
