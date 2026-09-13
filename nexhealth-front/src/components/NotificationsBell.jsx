import { useEffect, useRef, useState } from "react";
import { Bell } from "lucide-react";

const notificacoes = [];

function NotificationsBell({ light = false }) {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef(null);

  useEffect(() => {
    function onClickOutside(event) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  return (
    <div ref={wrapperRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Notificações"
        aria-expanded={open}
        className={`relative flex h-8 w-8 items-center justify-center rounded-full focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-blue-600 ${
          light
            ? "text-white/80 hover:bg-white/15 hover:text-white"
            : "text-slate-400 hover:bg-slate-100 hover:text-blue-600"
        }`}
      >
        <Bell className="h-4 w-4" />
        {notificacoes.length > 0 && (
          <span
            className={`absolute right-1 top-1 h-1.5 w-1.5 rounded-full ${
              light ? "bg-white" : "bg-blue-600"
            }`}
          />
        )}
      </button>

      {open && (
        <div className="absolute left-0 top-10 z-20 w-64 rounded-xl border border-slate-200 bg-white p-3 shadow-lg shadow-slate-900/10">
          <p className="px-1 text-xs font-semibold text-slate-500">
            Notificações
          </p>
          {notificacoes.length === 0 ? (
            <p className="mt-2 px-1 text-xs text-slate-400">
              Nenhuma notificação ainda. O relatório diário gerado pela IA vai
              aparecer aqui.
            </p>
          ) : (
            <ul className="mt-2 flex flex-col gap-1">
              {notificacoes.map((n) => (
                <li key={n.id} className="rounded-lg px-2 py-1.5 text-xs">
                  {n.texto}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

export default NotificationsBell;