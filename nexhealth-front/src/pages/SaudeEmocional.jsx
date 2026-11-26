import { useEffect, useState } from "react";
import { LineChart, Line, XAxis, Tooltip, ResponsiveContainer } from "recharts";
import { motion, AnimatePresence } from "motion/react";
import {
  Smile,
  Frown,
  Annoyed,
  Meh,
  Laugh,
  TrendingUp,
  CalendarDays,
  Loader2,
  Pencil,
  Trash2,
} from "lucide-react";
import api from "../lib/api";
import EditarRegistroEmocionalModal from "../components/EditarRegistroEmocionalModal";

const hoje = new Date().toISOString().slice(0, 10);

const HUMORES = [
  { valor: 1, Icone: Frown, label: "Péssimo" },
  { valor: 2, Icone: Annoyed, label: "Ruim" },
  { valor: 3, Icone: Meh, label: "Neutro" },
  { valor: 4, Icone: Smile, label: "Bom" },
  { valor: 5, Icone: Laugh, label: "Ótimo" },
];

const camposIniciais = {
  data: hoje,
  humor: null,
  estresse: "",
  nota: "",
};

function paraNumeroOuNull(valor) {
  if (valor === "") return null;
  const numero = Number(valor);
  return Number.isNaN(numero) ? null : numero;
}

function media(lista, campo) {
  const validos = lista.filter((r) => r[campo] != null);
  if (validos.length === 0) return null;
  return validos.reduce((soma, r) => soma + r[campo], 0) / validos.length;
}

function rotuloHumor(valor) {
  return HUMORES.find((h) => h.valor === Math.round(valor))?.label ?? "-";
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

function SaudeEmocional() {
  const [registros, setRegistros] = useState([]);
  const [form, setForm] = useState(camposIniciais);
  const [carregando, setCarregando] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState(null);
  const [editando, setEditando] = useState(null);

  async function carregar() {
    try {
      const { data } = await api.get("/emocional");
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
      .get("/emocional")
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
      if (event.detail?.area === "emocional") carregar();
    }
    window.addEventListener("nexhealth:dados-atualizados", atualizarQuandoDadosMudarem);
    return () => window.removeEventListener("nexhealth:dados-atualizados", atualizarQuandoDadosMudarem);
  }, []);

  function handleChange(campo, valor) {
    setForm((atual) => ({ ...atual, [campo]: valor }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.humor) {
      setErro("Escolhe um humor antes de registrar.");
      return;
    }

    setEnviando(true);
    setErro(null);

    try {
      await api.post("/emocional", {
        data: form.data,
        humor: form.humor,
        estresse: paraNumeroOuNull(form.estresse),
        nota: form.nota || null,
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
      await api.delete(`/emocional/${id}`);
      setRegistros((atual) => atual.filter((r) => r.id !== id));
    } catch (e) {
      setErro(e.message);
    }
  }

  async function handleSalvarEdicao(id, payload) {
    const { data } = await api.patch(`/emocional/${id}`, payload);
    setRegistros((atual) => atual.map((r) => (r.id === id ? data : r)));
    setEditando(null);
  }

  const dadosGrafico = [...registros]
    .sort((a, b) => a.data.localeCompare(b.data))
    .map((r) => ({
      data: r.data.slice(5).split("-").reverse().join("/"),
      humor: r.humor,
    }));

  const mediaHumor = media(registros, "humor");
  const mediaEstresse = media(registros, "estresse");

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="flex flex-col gap-6"
    >
      <motion.div variants={itemVariants} className="flex items-center gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-blue-600 to-sky-400 text-white shadow-sm shadow-blue-600/30">
          <Smile className="h-5 w-5" />
        </span>
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900">
            Saúde Emocional
          </h2>
          <p className="text-sm text-slate-500">
            Como você está se sentindo hoje?
          </p>
        </div>
      </motion.div>

      {erro && (
        <motion.div
          variants={itemVariants}
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {erro}
        </motion.div>
      )}

      <motion.form
        variants={itemVariants}
        onSubmit={handleSubmit}
        className="rounded-2xl border border-white/80 bg-white/85 p-5 shadow-sm shadow-blue-900/5 backdrop-blur-md"
      >
        <h3 className="font-display mb-4 text-sm font-semibold text-slate-700">
          Registrar humor de hoje
        </h3>

        <div className="flex flex-wrap justify-around gap-2 sm:justify-between">
          {HUMORES.map((h) => (
            <button
              key={h.valor}
              type="button"
              onClick={() => handleChange("humor", h.valor)}
              className={`flex flex-col items-center gap-1.5 rounded-xl px-4 py-3 text-xs font-medium transition-colors ${
                form.humor === h.valor
                  ? "bg-blue-50 text-blue-700 ring-2 ring-blue-200"
                  : "text-slate-500 hover:bg-slate-50"
              }`}
            >
              <h.Icone className="h-6 w-6" strokeWidth={1.75} />
              {h.label}
            </button>
          ))}
        </div>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:gap-4">
          <div className="sm:w-40">
            <label htmlFor="emocional-data" className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <CalendarDays className="h-3.5 w-3.5 text-slate-400" />
              Data
            </label>
            <input
              id="emocional-data"
              type="date"
              required
              value={form.data}
              onChange={(e) => handleChange("data", e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div className="sm:w-40">
            <label htmlFor="emocional-estresse" className="block text-xs font-medium text-slate-500">
              Nível de estresse (opcional)
            </label>
            <input
              id="emocional-estresse"
              type="number"
              min="1"
              max="5"
              placeholder="1 a 5"
              value={form.estresse}
              onChange={(e) => handleChange("estresse", e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-3">
          <label htmlFor="emocional-nota" className="block text-xs font-medium text-slate-500">
            Quer contar mais alguma coisa? (opcional)
          </label>
          <textarea
            id="emocional-nota"
            rows={2}
            maxLength={500}
            value={form.nota}
            onChange={(e) => handleChange("nota", e.target.value)}
            placeholder="O que aconteceu hoje que influenciou como você se sentiu?"
            className="mt-1 w-full resize-none rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={enviando}
          className="hover-heartbeat mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-60 sm:w-auto"
        >
          {enviando && <Loader2 className="h-4 w-4 animate-spin" />}
          {enviando ? "Salvando..." : "Registrar"}
        </button>
      </motion.form>

      <motion.div
        variants={itemVariants}
        className="rounded-2xl border border-white/80 bg-white/85 p-4 shadow-sm shadow-blue-900/5 backdrop-blur-md sm:p-5"
      >
        <div className="mb-3 flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-blue-500" />
          <h3 className="font-display text-sm font-semibold text-slate-700">
            Evolução do humor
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
                    formatter={(valor) => [rotuloHumor(valor), "Humor"]}
                  />
                  <Line
                    type="monotone"
                    dataKey="humor"
                    name="Humor"
                    stroke="#2563eb"
                    strokeWidth={2}
                    dot={{ r: 2.5 }}
                    activeDot={{ r: 4 }}
                    isAnimationActive
                    animationDuration={1000}
                    animationEasing="ease-out"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="flex flex-row justify-around gap-2 sm:flex-col sm:justify-center">
              <div className="flex items-center gap-2 rounded-xl bg-blue-50/80 px-3 py-2">
                <Smile className="h-3.5 w-3.5 shrink-0 text-blue-500" />
                <span className="text-xs text-slate-600">
                  {mediaHumor != null ? rotuloHumor(mediaHumor) : "-"} méd.
                </span>
              </div>
              <div className="flex items-center gap-2 rounded-xl bg-amber-50/80 px-3 py-2">
                <TrendingUp className="h-3.5 w-3.5 shrink-0 text-amber-500" />
                <span className="text-xs text-slate-600">
                  {mediaEstresse != null ? `${mediaEstresse.toFixed(1)} estresse méd.` : "-"}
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
                  <span className="flex items-center gap-1.5">
                    {(() => {
                      const Icone = HUMORES.find((h) => h.valor === r.humor)?.Icone;
                      return Icone ? <Icone className="h-4 w-4" strokeWidth={1.75} /> : null;
                    })()}
                    {rotuloHumor(r.humor)}
                  </span>
                  {r.estresse != null && (
                    <span className="text-xs text-slate-500">
                      estresse {r.estresse}/5
                    </span>
                  )}
                  {r.nota && (
                    <span className="max-w-xs truncate text-xs text-slate-500">
                      {r.nota}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setEditando(r)}
                    aria-label="Editar registro"
                    className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-blue-600"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemover(r.id)}
                    aria-label="Remover registro"
                    className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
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
          <EditarRegistroEmocionalModal
            registro={editando}
            onClose={() => setEditando(null)}
            onSalvar={handleSalvarEdicao}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default SaudeEmocional;
