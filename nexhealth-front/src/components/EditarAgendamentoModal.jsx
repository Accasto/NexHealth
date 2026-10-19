import { useEffect, useState } from "react";
import { Check, Loader2, X } from "lucide-react";
import { motion } from "motion/react";

const STATUS_OPCOES = [
  { valor: "agendado", label: "Agendado" },
  { valor: "confirmado", label: "Confirmado" },
  { valor: "concluido", label: "Concluído" },
  { valor: "cancelado", label: "Cancelado" },
];

function EditarAgendamentoModal({ agendamento, onClose, onSalvar }) {
  const [form, setForm] = useState(() => ({
    titulo: agendamento.titulo,
    especialidade: agendamento.especialidade || "",
    data_hora: agendamento.data_hora.slice(0, 16),
    local: agendamento.local || "",
    observacoes: agendamento.observacoes || "",
    status: agendamento.status,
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
      await onSalvar(agendamento.id, {
        titulo: form.titulo,
        especialidade: form.especialidade || null,
        data_hora: form.data_hora,
        local: form.local || null,
        observacoes: form.observacoes || null,
        status: form.status,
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
        aria-labelledby="editar-agendamento-titulo"
        className="max-h-[min(720px,calc(100vh-2rem))] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl shadow-slate-950/20 sm:p-6"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-amber-600">Editando agendamento</p>
            <h2 id="editar-agendamento-titulo" className="mt-1 font-display text-xl font-bold text-slate-900">
              Atualizar consulta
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

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <label className="block text-xs font-medium text-slate-500">
            Título
            <input
              type="text"
              required
              maxLength={150}
              value={form.titulo}
              onChange={(evento) => alterar("titulo", evento.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-800 outline-none transition-colors focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </label>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block text-xs font-medium text-slate-500">
              Especialidade
              <input
                type="text"
                maxLength={100}
                value={form.especialidade}
                onChange={(evento) => alterar("especialidade", evento.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-800 outline-none transition-colors focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </label>
            <label className="block text-xs font-medium text-slate-500">
              Data e hora
              <input
                type="datetime-local"
                required
                value={form.data_hora}
                onChange={(evento) => alterar("data_hora", evento.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-800 outline-none transition-colors focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </label>
          </div>

          <label className="block text-xs font-medium text-slate-500">
            Local
            <input
              type="text"
              maxLength={150}
              value={form.local}
              onChange={(evento) => alterar("local", evento.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-800 outline-none transition-colors focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </label>

          <label className="block text-xs font-medium text-slate-500">
            Status
            <select
              value={form.status}
              onChange={(evento) => alterar("status", evento.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-800 outline-none transition-colors focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              {STATUS_OPCOES.map((opcao) => (
                <option key={opcao.valor} value={opcao.valor}>
                  {opcao.label}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-xs font-medium text-slate-500">
            Observações
            <textarea
              rows={3}
              maxLength={1000}
              value={form.observacoes}
              onChange={(evento) => alterar("observacoes", evento.target.value)}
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
              disabled={salvando}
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

export default EditarAgendamentoModal;
