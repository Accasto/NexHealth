import { NavLink } from "react-router-dom";

const links = [
  { to: "/agenda", label: "Agenda Médica" },
  { to: "/emocional", label: "Saúde Emocional" },
  { to: "/fisica", label: "Saúde Física" },
  { to: "/ia", label: "Assistente IA" },
];

function Sidebar() {
  return (
    <aside className="w-64 bg-white border-r border-gray-200 p-6 flex flex-col gap-2">
      <h1 className="text-xl font-bold mb-6">NexHealth</h1>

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
