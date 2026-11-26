import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  CalendarHeart,
  Plus,
  MapPin,
  Stethoscope,
  Clock,
  Pencil,
  Trash2,
  Loader2,
  FileText,
} from "lucide-react";
import api from "../lib/api";
import EditarAgendamentoModal from "../components/EditarAgendamentoModal";

const camposIniciais = {
  titulo: "",
  especialidade: "",
  data_hora: "",
  local: "",
  observacoes: "",
};

const STATUS_INFO = {
  agendado: { label: "Agendado", classe: "bg-blue-50 text-blue-700" },
  confirmado: { label: "Confirmado", classe: "bg-emerald-50 text-emerald-700" },
  concluido: { label: "Concluído", classe: "bg-slate-100 text-slate-600" },
  cancelado: { label: "Cancelado", classe: "bg-red-50 text-red-700" },
};

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.04, delayChildren: 0 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.35, ease: [0.16, 1, 0.3, 1] },
  },
};

function formatarDataHora(iso) {
  const data = new Date(iso);
  const dia = data.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });
  const hora = data.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  return `${dia} às ${hora}`;
}

function AgendaMedica() {
  const [agendamentos, setAgendamentos] = useState([]);
  const [form, setForm] = useState(camposIniciais);
  const [carregando, setCarregando] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState(null);
  const [editando, setEditando] = useState(null);
  const [mostrarForm, setMostrarForm] = useState(false);
  const [agora] = useState(() => Date.now());

  async function carregar() {
    try {
      const { data } = await api.get("/agenda");
      setAgendamentos(data);
      setErro(null);
    } catch (e) {
      setErro(e.message);
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    let cancelado = false;

    api
      .get("/agenda")
      .then(({ data }) => {
        if (!cancelado) {
          setAgendamentos(data);
          setErro(null);
        }
      })
      .catch((e) => {
        if (!cancelado) setErro(e.message);
      })
      .finally(() => {
        if (!cancelado) setCarregando(false);
      });

    return () => {
      cancelado = true;
    };
  }, []);

  useEffect(() => {
    function atualizarQuandoDadosMudarem(event) {
      if (event.detail?.area === "agenda") carregar();
    }
    window.addEventListener("nexhealth:dados-atualizados", atualizarQuandoDadosMudarem);
    return () => window.removeEventListener("nexhealth:dados-atualizados", atualizarQuandoDadosMudarem);
  }, []);

  function handleChange(campo, valor) {
    setForm((atual) => ({ ...atual, [campo]: valor }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setEnviando(true);
    setErro(null);

    try {
      await api.post("/agenda", {
        titulo: form.titulo,
        especialidade: form.especialidade || null,
        data_hora: form.data_hora,
        local: form.local || null,
        observacoes: form.observacoes || null,
      });
      setForm(camposIniciais);
      setMostrarForm(false);
      await carregar();
    } catch (e) {
      setErro(e.message);
    } finally {
      setEnviando(false);
    }
  }

  async function handleRemover(id) {
    try {
      await api.delete(`/agenda/${id}`);
      setAgendamentos((atual) => atual.filter((a) => a.id !== id));
    } catch (e) {
      setErro(e.message);
    }
  }

  async function handleMudarStatus(id, status) {
    try {
      const { data } = await api.patch(`/agenda/${id}`, { status });
      setAgendamentos((atual) => atual.map((a) => (a.id === id ? data : a)));
    } catch (e) {
      setErro(e.message);
    }
  }

  async function handleSalvarEdicao(id, payload) {
    const { data } = await api.patch(`/agenda/${id}`, payload);
    setAgendamentos((atual) => atual.map((a) => (a.id === id ? data : a)));
    setEditando(null);
  }

  const ordenado = [...agendamentos].sort(
    (a, b) => new Date(a.data_hora) - new Date(b.data_hora),
  );
  const proximos = ordenado.filter((a) => new Date(a.data_hora).getTime() >= agora);
  const passados = ordenado
    .filter((a) => new Date(a.data_hora).getTime() < agora)
    .reverse();

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="flex flex-col gap-6"
    >
      <motion.div
        variants={itemVariants}
        className="flex flex-wrap items-center justify-between gap-3"
      >
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-blue-600 to-sky-400 text-white shadow-sm shadow-blue-600/30">
            <CalendarHeart className="h-5 w-5" />
          </span>
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900">
              Agenda Médica
            </h2>
            <p className="text-sm text-slate-500">
              Suas consultas e retornos, tudo num só lugar.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMostrarForm((atual) => !atual)}
          className="hover-heartbeat inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          Novo agendamento
        </button>
      </motion.div>

      {erro && (
        <motion.div
          variants={itemVariants}
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {erro}
        </motion.div>
      )}

      <AnimatePresence initial={false}>
        {mostrarForm && (
          <motion.form
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            onSubmit={handleSubmit}
            className="overflow-hidden rounded-2xl border border-white/80 bg-white/85 p-5 shadow-sm shadow-blue-900/5 backdrop-blur-md"
          >
            <h3 className="font-display mb-4 text-sm font-semibold text-slate-700">
              Novo agendamento
            </h3>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="block text-xs font-medium text-slate-500">
                Título
                <input
                  type="text"
                  required
                  maxLength={150}
                  placeholder="Ex: Consulta cardiologista"
                  value={form.titulo}
                  onChange={(e) => handleChange("titulo", e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                />
              </label>
              <label className="block text-xs font-medium text-slate-500">
                Especialidade (opcional)
                <input
                  type="text"
                  maxLength={100}
                  placeholder="Ex: Cardiologia"
                  value={form.especialidade}
                  onChange={(e) => handleChange("especialidade", e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                />
              </label>
              <label className="block text-xs font-medium text-slate-500">
                Data e hora
                <input
                  type="datetime-local"
                  required
                  value={form.data_hora}
                  onChange={(e) => handleChange("data_hora", e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                />
              </label>
              <label className="block text-xs font-medium text-slate-500">
                Local (opcional)
                <input
                  type="text"
                  maxLength={150}
                  placeholder="Ex: Hospital Santa Vida"
                  value={form.local}
                  onChange={(e) => handleChange("local", e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                />
              </label>
            </div>

            <label className="mt-3 block text-xs font-medium text-slate-500">
              Observações (opcional)
              <textarea
                rows={2}
                maxLength={1000}
                placeholder="Algo pra lembrar sobre essa consulta?"
                value={form.observacoes}
                onChange={(e) => handleChange("observacoes", e.target.value)}
                className="mt-1 w-full resize-none rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </label>

            <div className="mt-4 flex items-center gap-2">
              <button
                type="submit"
                disabled={enviando}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-60"
              >
                {enviando && <Loader2 className="h-4 w-4 animate-spin" />}
                {enviando ? "Salvando..." : "Salvar agendamento"}
              </button>
              <button
                type="button"
                onClick={() => setMostrarForm(false)}
                className="rounded-lg px-4 py-2.5 text-sm font-semibold text-slate-500 transition-colors hover:bg-slate-100"
              >
                Cancelar
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {carregando ? (
        <motion.div
          variants={itemVariants}
          className="flex items-center gap-2 rounded-2xl border border-white/80 bg-white/85 px-4 py-4 text-sm text-slate-400 backdrop-blur-md"
        >
          <Loader2 className="h-4 w-4 animate-spin" />
          Carregando...
        </motion.div>
      ) : agendamentos.length === 0 ? (
        <motion.p
          variants={itemVariants}
          className="rounded-2xl border border-white/80 bg-white/85 px-4 py-6 text-center text-sm text-slate-400 backdrop-blur-md"
        >
          Nenhum agendamento ainda. Clique em "Novo agendamento" pra marcar sua
          primeira consulta.
        </motion.p>
      ) : (
        <>
          {proximos.length > 0 && (
            <motion.div variants={itemVariants} className="flex flex-col gap-3">
              <h3 className="font-display text-sm font-semibold text-slate-700">
                Próximos
              </h3>
              {proximos.map((a) => (
                <CardAgendamento
                  key={a.id}
                  agendamento={a}
                  onEditar={() => setEditando(a)}
                  onRemover={() => handleRemover(a.id)}
                  onMudarStatus={(status) => handleMudarStatus(a.id, status)}
                />
              ))}
            </motion.div>
          )}

          {passados.length > 0 && (
            <motion.div variants={itemVariants} className="flex flex-col gap-3">
              <h3 className="font-display text-sm font-semibold text-slate-700">
                Anteriores
              </h3>
              {passados.map((a) => (
                <CardAgendamento
                  key={a.id}
                  agendamento={a}
                  onEditar={() => setEditando(a)}
                  onRemover={() => handleRemover(a.id)}
                  onMudarStatus={(status) => handleMudarStatus(a.id, status)}
                  passado
                />
              ))}
            </motion.div>
          )}
        </>
      )}

      <AnimatePresence>
        {editando && (
          <EditarAgendamentoModal
            agendamento={editando}
            onClose={() => setEditando(null)}
            onSalvar={handleSalvarEdicao}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function CardAgendamento({ agendamento, onEditar, onRemover, onMudarStatus, passado }) {
  const status = STATUS_INFO[agendamento.status] || STATUS_INFO.agendado;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className={`flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/80 bg-white/85 px-4 py-4 shadow-sm shadow-blue-900/5 backdrop-blur-md ${
        passado ? "opacity-70" : ""
      }`}
    >
      <div className="flex min-w-0 flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <Stethoscope className="h-4 w-4 shrink-0 text-blue-500" />
          <span className="font-display text-sm font-semibold text-slate-800">
            {agendamento.titulo}
          </span>
          {agendamento.especialidade && (
            <span className="text-xs text-slate-400">· {agendamento.especialidade}</span>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
          <span className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            {formatarDataHora(agendamento.data_hora)}
          </span>
          {agendamento.local && (
            <span className="flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5" />
              {agendamento.local}
            </span>
          )}
          {agendamento.observacoes && (
            <span className="flex max-w-xs items-center gap-1 truncate">
              <FileText className="h-3.5 w-3.5 shrink-0" />
              {agendamento.observacoes}
            </span>
          )}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1">
        <select
          value={agendamento.status}
          onChange={(e) => onMudarStatus(e.target.value)}
          aria-label="Mudar status do agendamento"
          className={`cursor-pointer rounded-full border-0 px-3 py-1 text-xs font-medium outline-none ${status.classe}`}
        >
          {Object.entries(STATUS_INFO).map(([valor, info]) => (
            <option key={valor} value={valor}>
              {info.label}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={onEditar}
          aria-label="Editar agendamento"
          className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-blue-600"
        >
          <Pencil className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={onRemover}
          aria-label="Remover agendamento"
          className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </motion.div>
  );
}

export default AgendaMedica;
