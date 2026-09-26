import { useEffect, useState } from "react";
import { CalendarDays, Check, Loader2, X } from "lucide-react";
import { motion } from "motion/react";

const CAMPOS = [
  { nome: "sono_horas", rotulo: "Sono", unidade: "h", tipo: "number", step: "0.5", min: "0", max: "24" },
  { nome: "agua_litros", rotulo: "Água", unidade: "L", tipo: "number", step: "0.1", min: "0", max: "100" },
];

const OPCOES_EXERCICIO = ["Caminhada", "Corrida", "Musculação", "Ciclismo", "Yoga", "Outro"];

function valorInicial(registro, campo) {
  return registro[campo] == null ? "" : String(registro[campo]);
}

function paraNumeroOuNull(valor) {
  if (valor === "") return null;
  const numero = Number(valor);
  return Number.isNaN(numero) ? null : numero;
}

function paraNumeroPositivoOuNull(valor) {
  const numero = paraNumeroOuNull(valor);
  return numero != null && numero > 0 ? numero : null;
}

function EditarRegistroModal({ registro, onClose, onSalvar }) {
  const [form, setForm] = useState(() => ({
    data: registro.data,
    sono_horas: valorInicial(registro, "sono_horas"),
    agua_litros: valorInicial(registro, "agua_litros"),
    exercicio_tipo: registro.exercicio_tipo || "",
    exercicio_min: valorInicial(registro, "exercicio_min"),
    observacoes: registro.observacoes || "",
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

  function alterarTipoExercicio(valor) {
    setForm((atual) => ({
      ...atual,
      exercicio_tipo: valor,
      exercicio_min: valor ? atual.exercicio_min : "",
    }));
  }

  async function handleSubmit(evento) {
    evento.preventDefault();
    setSalvando(true);
    setErro(null);

    try {
      await onSalvar(registro.id, {
        data: form.data,
        sono_horas: paraNumeroPositivoOuNull(form.sono_horas),
        agua_litros: paraNumeroPositivoOuNull(form.agua_litros),
        exercicio_tipo: form.exercicio_tipo || null,
        exercicio_min: paraNumeroPositivoOuNull(form.exercicio_min),
        observacoes: form.observacoes || null,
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
        aria-labelledby="editar-registro-titulo"
        className="max-h-[min(720px,calc(100vh-2rem))] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl shadow-slate-950/20 sm:p-6"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-amber-600">Editando registro</p>
            <h2 id="editar-registro-titulo" className="mt-1 font-display text-xl font-bold text-slate-900">
              Atualizar medidas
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

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {CAMPOS.map((campo) => (
              <label key={campo.nome} className="text-xs font-medium text-slate-500">
                {campo.rotulo} <span className="text-slate-400">({campo.unidade})</span>
                <input
                  type={campo.tipo}
                  step={campo.step}
                  min={campo.min}
                  max={campo.max}
                  value={form[campo.nome]}
                  onChange={(evento) => alterar(campo.nome, evento.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-800 outline-none transition-colors focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </label>
            ))}
            <label className="text-xs font-medium text-slate-500">
              Tipo de exercício
              <select
                value={form.exercicio_tipo}
                onChange={(evento) => alterarTipoExercicio(evento.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-800 outline-none transition-colors focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                <option value="">Não fiz exercícios</option>
                {OPCOES_EXERCICIO.map((opcao) => (
                  <option key={opcao} value={opcao}>
                    {opcao}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-xs font-medium text-slate-500">
              Duração (min)
              <input
                type="number"
                min="0"
                max="1440"
                value={form.exercicio_min}
                onChange={(evento) => alterar("exercicio_min", evento.target.value)}
                disabled={!form.exercicio_tipo}
                title={!form.exercicio_tipo ? "Selecione um exercício pra poder informar o tempo" : undefined}
                className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-800 outline-none transition-colors focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:opacity-60"
              />
            </label>
          </div>

          <label className="block text-xs font-medium text-slate-500">
            Observações
            <textarea
              rows={3}
              maxLength={500}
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

export default EditarRegistroModal;
