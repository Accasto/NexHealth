import { useEffect, useState } from "react";
import { CalendarDays, Check, Loader2, X, Frown, Annoyed, Meh, Smile, Laugh } from "lucide-react";
import { motion } from "motion/react";

const HUMORES = [
  { valor: 1, Icone: Frown, label: "Péssimo" },
  { valor: 2, Icone: Annoyed, label: "Ruim" },
  { valor: 3, Icone: Meh, label: "Neutro" },
  { valor: 4, Icone: Smile, label: "Bom" },
  { valor: 5, Icone: Laugh, label: "Ótimo" },
];

function paraNumeroOuNull(valor) {
  if (valor === "") return null;
  const numero = Number(valor);
  return Number.isNaN(numero) ? null : numero;
}

function EditarRegistroEmocionalModal({ registro, onClose, onSalvar }) {
  const [form, setForm] = useState(() => ({
    data: registro.data,
    humor: registro.humor,
    estresse: registro.estresse == null ? "" : String(registro.estresse),
    nota: registro.nota || "",
  }));
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState(null);

  useEffect(() => {
    function fecharComEscape(evento) {
      if (evento.key === "Escape" && !salvando) onClose();
    }

    document.addEventListener("keydown", fecharComEscape);
    return () => document.removeEventListener("keydown", fecharComEscape);
  }, [onClose, salvando]);

  function alterar(campo, valor) {
    setForm((atual) => ({ ...atual, [campo]: valor }));
  }

  async function handleSubmit(evento) {
    evento.preventDefault();
    setSalvando(true);
    setErro(null);

    try {
      await onSalvar(registro.id, {
        data: form.data,
        humor: form.humor,
        estresse: paraNumeroOuNull(form.estresse),
        nota: form.nota || null,
      });
    } catch (error) {
      setErro(error.message || "Não foi possível salvar a alteração.");
      setSalvando(false);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-sm"
      role="presentation"
      onMouseDown={(evento) => {
        if (evento.target === evento.currentTarget && !salvando) onClose();
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 12, scale: 0.98 }}
        transition={{ duration: 0.2 }}
        role="dialog"
        aria-modal="true"
        aria-labelledby="editar-registro-emocional-titulo"
        className="max-h-[min(720px,calc(100vh-2rem))] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl shadow-slate-950/20 sm:p-6"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-amber-600">Editando registro</p>
            <h2 id="editar-registro-emocional-titulo" className="mt-1 font-display text-xl font-bold text-slate-900">
              Atualizar humor
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={salvando}
            aria-label="Fechar edição"
            className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-5">
          <label className="block text-xs font-medium text-slate-500">
            <span className="flex items-center gap-1.5">
              <CalendarDays className="h-3.5 w-3.5 text-slate-400" />
              Data
            </span>
            <input
              type="date"
              required
              value={form.data}
              onChange={(evento) => alterar("data", evento.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-800 outline-none transition-colors focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </label>

          <div>
            <p className="text-xs font-medium text-slate-500">Humor</p>
            <div className="mt-1.5 flex flex-wrap justify-around gap-2 rounded-lg border border-slate-200 p-2 sm:justify-between">
              {HUMORES.map((h) => (
                <button
                  key={h.valor}
                  type="button"
                  onClick={() => alterar("humor", h.valor)}
                  className={`flex flex-col items-center gap-1 rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                    form.humor === h.valor
                      ? "bg-blue-50 text-blue-700 ring-2 ring-blue-200"
                      : "text-slate-500 hover:bg-slate-50"
                  }`}
                >
                  <h.Icone className="h-5 w-5" strokeWidth={1.75} />
                  {h.label}
                </button>
              ))}
            </div>
          </div>

          <label className="block text-xs font-medium text-slate-500">
            Nível de estresse (opcional, 1 a 5)
            <input
              type="number"
              min="1"
              max="5"
              value={form.estresse}
              onChange={(evento) => alterar("estresse", evento.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-800 outline-none transition-colors focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </label>

          <label className="block text-xs font-medium text-slate-500">
            Nota
            <textarea
              rows={3}
              maxLength={500}
              value={form.nota}
              onChange={(evento) => alterar("nota", evento.target.value)}
              className="mt-1.5 w-full resize-none rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-800 outline-none transition-colors focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </label>

          {erro && <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{erro}</p>}

          <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={salvando}
              className="rounded-lg px-4 py-2.5 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-100 disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={salvando || !form.humor}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-wait disabled:opacity-60"
            >
              {salvando ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
              {salvando ? "Salvando..." : "Salvar alterações"}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}

export default EditarRegistroEmocionalModal;
