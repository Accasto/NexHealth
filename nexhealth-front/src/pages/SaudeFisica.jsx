import { useEffect, useState } from "react";
import { LineChart, Line, XAxis, Tooltip, ResponsiveContainer } from "recharts";
import { motion, AnimatePresence } from "motion/react";
import {
  Trash2,
  Pencil,
  Loader2,
  CalendarDays,
  Activity,
  TrendingUp,
  UtensilsCrossed,
} from "lucide-react";
import api from "../lib/api";
import SonoCard from "../components/SonoCard";
import AguaCard from "../components/AguaCard";
import ExercicioCard from "../components/ExercicioCard";
import EditarRegistroModal from "../components/EditarRegistroModal";
import AlimentacaoTab from "../components/AlimentacaoTab";
import {
  SonoIcon,
  AguaIcon,
  ExercicioIcon,
} from "../components/icons/VitalIcons";

const hoje = new Date().toISOString().slice(0, 10);

const camposIniciais = {
  data: hoje,
  sono_horas: "",
  agua_litros: "",
  peso_kg: "",
  exercicio_tipo: "",
  exercicio_min: "",
  observacoes: "",
};

function paraNumeroOuNull(valor) {
  if (valor === "" || valor === undefined) return null;
  const numero = Number(valor);
  return Number.isNaN(numero) ? null : numero;
}

function paraNumeroPositivoOuNull(valor) {
  const numero = paraNumeroOuNull(valor);
  return numero != null && numero > 0 ? numero : null;
}

function media(lista, campo) {
  const validos = lista.filter((r) => r[campo] != null);
  if (validos.length === 0) return null;
  return validos.reduce((soma, r) => soma + r[campo], 0) / validos.length;
}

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

function SaudeFisica() {
  const [aba, setAba] = useState("fisica");
  const [registros, setRegistros] = useState([]);
  const [form, setForm] = useState(camposIniciais);
  const [carregando, setCarregando] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState(null);
  const [editando, setEditando] = useState(null);

  async function carregar() {
    try {
      const { data } = await api.get("/fisica");
      setRegistros(data);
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
      .get("/fisica")
      .then(({ data }) => {
        if (!cancelado) {
          setRegistros(data);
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
      if (event.detail?.area === "fisica") carregar();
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
      await api.post("/fisica", {
        data: form.data,
        sono_horas: paraNumeroPositivoOuNull(form.sono_horas),
        agua_litros: paraNumeroPositivoOuNull(form.agua_litros),
        peso_kg: paraNumeroOuNull(form.peso_kg),
        exercicio_tipo: form.exercicio_tipo || null,
        exercicio_min: paraNumeroPositivoOuNull(form.exercicio_min),
        observacoes: form.observacoes || null,
      });
      setForm(camposIniciais);
      await carregar();
    } catch (e) {
      setErro(e.message);
    } finally {
      setEnviando(false);
    }
  }

  async function handleRemover(id) {
    try {
      await api.delete(`/fisica/${id}`);
      setRegistros((atual) => atual.filter((r) => r.id !== id));
    } catch (e) {
      setErro(e.message);
    }
  }

  async function handleSalvarEdicao(id, payload) {
    const { data } = await api.patch(`/fisica/${id}`, payload);
    setRegistros((atual) => atual.map((r) => (r.id === id ? data : r)));
    setEditando(null);
  }

  const dadosGrafico = [...registros]
    .sort((a, b) => a.data.localeCompare(b.data))
    .map((r) => ({
      data: r.data.slice(5).split("-").reverse().join("/"),
      sono: r.sono_horas,
      agua: r.agua_litros,
    }));

  const mediaSono = media(registros, "sono_horas");
  const mediaAgua = media(registros, "agua_litros");
  const totalExercicio = registros.reduce(
    (soma, r) => soma + (r.exercicio_min || 0),
    0,
  );

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="flex flex-col gap-6"
    >
      <motion.div variants={itemVariants} className="flex items-center gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-blue-600 to-sky-400 text-white shadow-sm shadow-blue-600/30">
          <Activity className="h-5 w-5" />
        </span>
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900">
            Saúde Física
          </h2>
          <p className="text-sm text-slate-500">
            Registre água, sono e exercício pra acompanhar sua evolução.
          </p>
        </div>
      </motion.div>

      <motion.div
        variants={itemVariants}
        className="inline-flex w-fit rounded-xl border border-white/80 bg-white/85 p-1 shadow-sm shadow-blue-900/5 backdrop-blur-md"
      >
        <button
          type="button"
          onClick={() => setAba("fisica")}
          className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
            aba === "fisica"
              ? "bg-blue-600 text-white shadow-sm"
              : "text-slate-500 hover:text-slate-700"
          }`}
        >
          <Activity className="h-4 w-4" />
          Física
        </button>
        <button
          type="button"
          onClick={() => setAba("alimentacao")}
          className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
            aba === "alimentacao"
              ? "bg-blue-600 text-white shadow-sm"
              : "text-slate-500 hover:text-slate-700"
          }`}
        >
          <UtensilsCrossed className="h-4 w-4" />
          Alimentação
        </button>
      </motion.div>

      {aba === "alimentacao" ? (
        <AlimentacaoTab />
      ) : (
        <>
      {erro && (
        <motion.div
          variants={itemVariants}
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {erro}
        </motion.div>
      )}

      <motion.form variants={itemVariants} onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <SonoCard
            value={form.sono_horas}
            onChange={(v) => handleChange("sono_horas", v)}
          />
          <AguaCard
            value={form.agua_litros}
            onChange={(v) => handleChange("agua_litros", v)}
          />
          <ExercicioCard
            tipo={form.exercicio_tipo}
            duracao={form.exercicio_min}
            onChangeTipo={(v) => handleChange("exercicio_tipo", v)}
            onChangeDuracao={(v) => handleChange("exercicio_min", v)}
          />
        </div>

        <div className="mt-4 rounded-2xl border border-white/80 bg-white/85 p-4 shadow-sm shadow-blue-900/5 backdrop-blur-md sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:gap-4">
            <div className="sm:w-40">
              <label htmlFor="fisica-data" className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <CalendarDays className="h-3.5 w-3.5 text-slate-400" />
                Data
              </label>
              <input
                id="fisica-data"
                type="date"
                required
                value={form.data}
                onChange={(e) => handleChange("data", e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div className="flex-1">
              <label className="block text-xs font-medium text-slate-500">
                Observações
              </label>
              <textarea
                rows={1}
                maxLength={500}
                placeholder="Como você se sentiu hoje?"
                value={form.observacoes}
                onChange={(e) => handleChange("observacoes", e.target.value)}
                className="mt-1 w-full resize-none rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={enviando}
            className="hover-heartbeat mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-60 sm:w-auto"
          >
            {enviando && <Loader2 className="h-4 w-4 animate-spin" />}
            {enviando ? "Salvando..." : "Registrar"}
          </button>
        </div>
      </motion.form>

      <motion.div
        variants={itemVariants}
        className="rounded-2xl border border-white/80 bg-white/85 p-4 shadow-sm shadow-blue-900/5 backdrop-blur-md sm:p-5"
      >
        <div className="mb-3 flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-blue-500" />
          <h3 className="font-display text-sm font-semibold text-slate-700">
            Evolução
          </h3>
        </div>

        {dadosGrafico.length === 0 ? (
          <div className="flex h-24 items-center justify-center text-sm text-slate-400">
            Sem registros ainda
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1fr_140px]">
            <div className="h-36 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={dadosGrafico}
                  key={dadosGrafico.length}
                  margin={{ top: 4, right: 4, left: -28, bottom: 0 }}
                >
                  <XAxis
                    dataKey="data"
                    tick={{ fontSize: 10 }}
                    axisLine={{ stroke: "#e2e8f0" }}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{ stroke: "#cbd5e1", strokeDasharray: "4 4" }}
                    contentStyle={{
                      borderRadius: 10,
                      border: "1px solid #dbeafe",
                      fontSize: 11,
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="sono"
                    name="Sono (h)"
                    stroke="#2563eb"
                    strokeWidth={2}
                    dot={{ r: 2.5 }}
                    activeDot={{ r: 4 }}
                    animationDuration={1000}
                    animationEasing="ease-out"
                  />
                  <Line
                    type="monotone"
                    dataKey="agua"
                    name="Água (L)"
                    stroke="#06b6d4"
                    strokeWidth={2}
                    dot={{ r: 2.5 }}
                    activeDot={{ r: 4 }}
                    animationDuration={1000}
                    animationBegin={120}
                    animationEasing="ease-out"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="flex flex-row justify-around gap-2 sm:flex-col sm:justify-center">
              <div className="flex items-center gap-2 rounded-xl bg-blue-50/80 px-3 py-2">
                <SonoIcon className="h-3.5 w-3.5 shrink-0 text-blue-500" />
                <span className="text-xs text-slate-600">
                  {mediaSono != null ? `${mediaSono.toFixed(1)}h méd.` : "-"}
                </span>
              </div>
              <div className="flex items-center gap-2 rounded-xl bg-cyan-50/80 px-3 py-2">
                <AguaIcon className="h-3.5 w-3.5 shrink-0 text-cyan-500" />
                <span className="text-xs text-slate-600">
                  {mediaAgua != null ? `${mediaAgua.toFixed(1)}L méd.` : "-"}
                </span>
              </div>
              <div className="flex items-center gap-2 rounded-xl bg-amber-50/80 px-3 py-2">
                <ExercicioIcon className="h-3.5 w-3.5 shrink-0 text-amber-500" />
                <span className="text-xs text-slate-600">
                  {totalExercicio}min tot.
                </span>
              </div>
            </div>
          </div>
        )}
      </motion.div>

      <motion.div variants={itemVariants}>
        <h3 className="font-display mb-3 text-sm font-semibold text-slate-700">
          Registros
        </h3>

        {carregando ? (
          <div className="flex items-center gap-2 rounded-2xl border border-white/80 bg-white/85 px-4 py-4 text-sm text-slate-400 backdrop-blur-md">
            <Loader2 className="h-4 w-4 animate-spin" />
            Carregando...
          </div>
        ) : registros.length === 0 ? (
          <p className="rounded-2xl border border-white/80 bg-white/85 px-4 py-4 text-sm text-slate-400 backdrop-blur-md">
            Nenhum registro ainda.
          </p>
        ) : (
          <div className="flex flex-col gap-2">
            {registros.map((r) => (
              <motion.div
                key={r.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ y: -2 }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/80 bg-white/85 px-4 py-3 shadow-sm shadow-blue-900/5 backdrop-blur-md"
              >
                <div className="flex flex-wrap items-center gap-4 text-sm text-slate-600">
                  <span className="font-mono text-xs text-slate-400">
                    {r.data.split("-").reverse().join("/")}
                  </span>
                  {editando?.id === r.id && (
                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-700">
                      Editando
                    </span>
                  )}
                  {r.sono_horas != null && (
                    <span className="flex items-center gap-1">
                      <SonoIcon className="h-3.5 w-3.5 text-blue-500" />
                      {r.sono_horas}h
                    </span>
                  )}
                  {r.agua_litros != null && (
                    <span className="flex items-center gap-1">
                      <AguaIcon className="h-3.5 w-3.5 text-cyan-500" />
                      {r.agua_litros}L
                    </span>
                  )}
                  {r.exercicio_tipo && (
                    <span className="flex items-center gap-1">
                      <ExercicioIcon className="h-3.5 w-3.5 text-amber-500" />
                      {r.exercicio_tipo}
                      {r.exercicio_min != null
                        ? ` (${r.exercicio_min}min)`
                        : ""}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setEditando(r)}
                    aria-label="Editar registro"
                    className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-blue-50 hover:text-blue-600"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemover(r.id)}
                    aria-label="Remover registro"
                    className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>

      <AnimatePresence>
        {editando && (
          <EditarRegistroModal
            registro={editando}
            onClose={() => setEditando(null)}
            onSalvar={handleSalvarEdicao}
          />
        )}
      </AnimatePresence>
        </>
      )}
    </motion.div>
  );
}

export default SaudeFisica;