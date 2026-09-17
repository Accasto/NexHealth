import { useState } from "react";
import { motion } from "motion/react";
import { Smile, PenSquare, TrendingUp } from "lucide-react";

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.09, delayChildren: 0.05 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] },
  },
};

const HUMORES = [
  { emoji: "😞", label: "Péssimo" },
  { emoji: "🙁", label: "Ruim" },
  { emoji: "😐", label: "Neutro" },
  { emoji: "🙂", label: "Bom" },
  { emoji: "😄", label: "Ótimo" },
];

function BadgeWireframe() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700">
      <PenSquare className="h-3 w-3" />
      Wireframe — layout de referência, ainda sem dados reais
    </span>
  );
}

function SaudeEmocional() {
  const [humorSelecionado, setHumorSelecionado] = useState(null);
  const [nota, setNota] = useState("");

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
        </div>
        <BadgeWireframe />
      </motion.div>

      <motion.div
        variants={itemVariants}
        className="rounded-2xl border border-white/80 bg-white/85 p-5 shadow-sm shadow-blue-900/5 backdrop-blur-md"
      >
        <h3 className="font-display mb-4 text-sm font-semibold text-slate-700">
          Registrar humor de hoje
        </h3>

        <div className="flex flex-wrap justify-around gap-2 sm:justify-between">
          {HUMORES.map((h) => (
            <button
              key={h.label}
              type="button"
              onClick={() => setHumorSelecionado(h.label)}
              className={`flex flex-col items-center gap-1.5 rounded-xl px-4 py-3 text-xs font-medium transition-colors ${
                humorSelecionado === h.label
                  ? "bg-blue-50 text-blue-700 ring-2 ring-blue-200"
                  : "text-slate-500 hover:bg-slate-50"
              }`}
            >
              <span className="text-2xl">{h.emoji}</span>
              {h.label}
            </button>
          ))}
        </div>

        <div className="mt-5">
          <label className="text-xs font-medium text-slate-500">
            Quer contar mais alguma coisa? (opcional)
          </label>
          <textarea
            rows={2}
            maxLength={500}
            value={nota}
            onChange={(e) => setNota(e.target.value)}
            placeholder="O que aconteceu hoje que influenciou como você se sentiu?"
            className="mt-1 w-full resize-none rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
          />
        </div>

        <button
          type="button"
          disabled
          className="mt-4 inline-flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white opacity-60 sm:w-auto"
        >
          Salvar registro
        </button>
      </motion.div>

      <motion.div
        variants={itemVariants}
        className="rounded-2xl border border-white/80 bg-white/85 p-5 shadow-sm shadow-blue-900/5 backdrop-blur-md"
      >
        <div className="mb-3 flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-blue-500" />
          <h3 className="font-display text-sm font-semibold text-slate-700">
            Evolução do humor
          </h3>
        </div>
        <div className="flex h-28 items-center justify-center text-sm text-slate-400">
          O gráfico com o histórico de humor aparece aqui.
        </div>
      </motion.div>
    </motion.div>
  );
}

export default SaudeEmocional;
