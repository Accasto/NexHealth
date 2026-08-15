import { useEffect, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { motion } from "motion/react";
import { Trash2, Loader2, CalendarDays } from "lucide-react";
import api from "../lib/api";
import SonoCard from "../components/SonoCard";
import AguaCard from "../components/AguaCard";
import ExercicioCard from "../components/ExercicioCard";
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
  passos: "",
  peso_kg: "",
  exercicio_tipo: "",
  exercicio_min: "",
  observacoes: "",
};

const SERIES = [
  { key: "sono", nome: "Sono (h)", cor: "#2563eb" },
  { key: "agua", nome: "Água (L)", cor: "#06b6d4" },
  { key: "exercicio", nome: "Exercício (min)", cor: "#f59e0b" },
];

function paraNumeroOuNull(valor) {
  if (valor === "" || valor === undefined) return null;
  const numero = Number(valor);
  return Number.isNaN(numero) ? null : numero;
}

const containerVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.09, delayChildren: 0.05 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] },
  },
};

function SaudeFisica() {
  const [registros, setRegistros] = useState([]);
  const [form, setForm] = useState(camposIniciais);
  const [carregando, setCarregando] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState(null);
  const [seriesOcultas, setSeriesOcultas] = useState([]);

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
        sono_horas: paraNumeroOuNull(form.sono_horas),
        agua_litros: paraNumeroOuNull(form.agua_litros),
        passos: paraNumeroOuNull(form.passos),
        peso_kg: paraNumeroOuNull(form.peso_kg),
        exercicio_tipo: form.exercicio_tipo || null,
        exercicio_min: paraNumeroOuNull(form.exercicio_min),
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

  function alternarSerie(chave) {
    setSeriesOcultas((atual) =>
      atual.includes(chave)
        ? atual.filter((s) => s !== chave)
        : [...atual, chave],
    );
  }

  const dadosGrafico = [...registros]
    .sort((a, b) => a.data.localeCompare(b.data))
    .map((r) => ({
      data: r.data.slice(5).split("-").reverse().join("/"),
      sono: r.sono_horas,
      agua: r.agua_litros,
      exercicio: r.exercicio_min,
    }));

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="flex flex-col gap-6"
    >
      <motion.div variants={itemVariants}>
        <h2 className="font-display text-2xl font-bold text-slate-900">
          Saúde Física
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Registre água, sono e exercício pra acompanhar sua evolução.
        </p>
      </motion.div>

      {erro && (
        <motion.div
          variants={itemVariants}
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {erro}
        </motion.div>
      )}

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_1.35fr]">
        <motion.form
          variants={itemVariants}
          onSubmit={handleSubmit}
          className="flex w-full flex-col gap-4 rounded-2xl border border-blue-100/70 bg-white/90 p-4 shadow-sm shadow-blue-900/5 backdrop-blur-sm sm:p-6"
        >
          <div>
            <label className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <CalendarDays className="h-3.5 w-3.5 text-slate-400" />
              Data
            </label>
            <input
              type="date"
              required
              value={form.data}
              onChange={(e) => handleChange("data", e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>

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

          <div>
            <label className="text-xs font-medium text-slate-500">
              Observações
            </label>
            <textarea
              rows={2}
              maxLength={500}
              placeholder="Como você se sentiu hoje?"
              value={form.observacoes}
              onChange={(e) => handleChange("observacoes", e.target.value)}
              className="mt-1 w-full resize-none rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={enviando}
            className="mt-1 inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-60"
          >
            {enviando && <Loader2 className="h-4 w-4 animate-spin" />}
            {enviando ? "Salvando..." : "Registrar"}
          </button>
        </motion.form>

        <motion.div
          variants={itemVariants}
          className="w-full rounded-2xl border border-blue-100/70 bg-white/90 p-4 shadow-sm shadow-blue-900/5 backdrop-blur-sm sm:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-sm font-semibold text-slate-700">
              Evolução
            </h3>
            {dadosGrafico.length > 0 && (
              <div className="flex flex-wrap items-center gap-3">
                {SERIES.map((s) => {
                  const oculta = seriesOcultas.includes(s.key);
                  return (
                    <button
                      key={s.key}
                      type="button"
                      onClick={() => alternarSerie(s.key)}
                      className={`flex items-center gap-1.5 text-[11px] font-medium transition-opacity ${
                        oculta ? "opacity-35" : "opacity-100"
                      }`}
                    >
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: s.cor }}
                      />
                      {s.nome}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="mt-4 h-56 w-full sm:h-64">
            {dadosGrafico.length === 0 ? (
              <div className="flex h-full items-center justify-center text-sm text-slate-400">
                Sem registros ainda
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={dadosGrafico}
                  key={dadosGrafico.length}
                  margin={{ top: 4, right: 4, left: -12, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis
                    dataKey="data"
                    tick={{ fontSize: 12 }}
                    axisLine={{ stroke: "#e2e8f0" }}
                  />
                  <YAxis yAxisId="esquerda" tick={{ fontSize: 12 }} />
                  <YAxis
                    yAxisId="direita"
                    orientation="right"
                    tick={{ fontSize: 12 }}
                  />
                  <Tooltip
                    cursor={{ stroke: "#cbd5e1", strokeDasharray: "4 4" }}
                    contentStyle={{
                      borderRadius: 12,
                      border: "1px solid #dbeafe",
                      fontSize: 12,
                    }}
                  />
                  <Legend wrapperStyle={{ display: "none" }} />
                  {!seriesOcultas.includes("sono") && (
                    <Line
                      yAxisId="esquerda"
                      type="monotone"
                      dataKey="sono"
                      name="Sono (h)"
                      stroke="#2563eb"
                      strokeWidth={2.5}
                      dot={{ r: 3 }}
                      activeDot={{ r: 5 }}
                      animationDuration={1100}
                      animationEasing="ease-out"
                    />
                  )}
                  {!seriesOcultas.includes("agua") && (
                    <Line
                      yAxisId="esquerda"
                      type="monotone"
                      dataKey="agua"
                      name="Água (L)"
                      stroke="#06b6d4"
                      strokeWidth={2.5}
                      dot={{ r: 3 }}
                      activeDot={{ r: 5 }}
                      animationDuration={1100}
                      animationBegin={150}
                      animationEasing="ease-out"
                    />
                  )}
                  {!seriesOcultas.includes("exercicio") && (
                    <Line
                      yAxisId="direita"
                      type="monotone"
                      dataKey="exercicio"
                      name="Exercício (min)"
                      stroke="#f59e0b"
                      strokeWidth={2.5}
                      dot={{ r: 3 }}
                      activeDot={{ r: 5 }}
                      animationDuration={1100}
                      animationBegin={300}
                      animationEasing="ease-out"
                    />
                  )}
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </motion.div>
      </div>

      <motion.div
        variants={itemVariants}
        className="rounded-2xl border border-blue-100/70 bg-white/90 p-4 shadow-sm shadow-blue-900/5 backdrop-blur-sm sm:p-6"
      >
        <h3 className="font-display mb-4 text-sm font-semibold text-slate-700">
          Registros
        </h3>

        {carregando ? (
          <div className="flex items-center gap-2 text-sm text-slate-400">
            <Loader2 className="h-4 w-4 animate-spin" />
            Carregando...
          </div>
        ) : registros.length === 0 ? (
          <p className="text-sm text-slate-400">Nenhum registro ainda.</p>
        ) : (
          <div className="flex flex-col divide-y divide-slate-100">
            {registros.map((r) => (
              <motion.div
                key={r.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-wrap items-center justify-between gap-3 py-3"
              >
                <div className="flex flex-wrap items-center gap-4 text-sm text-slate-600">
                  <span className="font-mono text-xs text-slate-400">
                    {r.data.split("-").reverse().join("/")}
                  </span>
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
                <button
                  type="button"
                  onClick={() => handleRemover(r.id)}
                  aria-label="Remover registro"
                  className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}

export default SaudeFisica;
