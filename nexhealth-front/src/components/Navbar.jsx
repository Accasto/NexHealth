import { Link } from "react-router-dom";

const navLinks = [
  { label: "Início", href: "#topo" },
  { label: "Sistema", href: "#sistema" },
  { label: "Prevenção", href: "#prevencao" },
];

function Navbar() {
  return (
    <header className="border-b border-slate-100 bg-white/90 backdrop-blur-sm">
      <nav
        className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4"
        aria-label="Navegação principal"
      >
        <a
          href="#topo"
          className="font-display text-lg font-semibold text-slate-900"
        >
          NexHealth
        </a>

        <ul className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                className="text-sm font-medium text-slate-500 transition-colors hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        <Link
          to="/agenda"
          className="text-sm font-semibold text-blue-600 transition-colors hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600"
        >
          Acessar sistema →
        </Link>
      </nav>
    </header>
  );
}

export default Navbar;
