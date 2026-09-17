import { useState } from "react";
import { motion } from "motion/react";
import { Sparkles, PenSquare, Send, Bot, User } from "lucide-react";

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

const CONVERSA_EXEMPLO = [
  {
    autor: "assistant",
    texto:
      "Oi! Sou o assistente do NexHealth. Posso te ajudar a entender seus registros de sono, água e exercício. O que você quer saber?",
  },
  { autor: "user", texto: "Como andou meu sono essa semana?" },
  {
    autor: "assistant",
    texto:
      "Você dormiu em média 6.8h por noite essa semana, um pouco abaixo do recomendado. As duas últimas noites tiveram menos de 6h.",
  },
];

const SUGESTOES = [
  "Resuma minha semana",
  "Estou bebendo água o suficiente?",
  "Sugestões pra dormir melhor",
];

function BadgeWireframe() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700">
      <PenSquare className="h-3 w-3" />
      Wireframe — conversa de exemplo, assistente ainda não está ligado
    </span>
  );
}

function Balao({ autor, texto }) {
  const isUser = autor === "user";
  return (
    <div className={`flex items-end gap-2 ${isUser ? "flex-row-reverse" : ""}`}>
      <span
        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
          isUser ? "bg-slate-200 text-slate-600" : "bg-blue-600 text-white"
        }`}
      >
        {isUser ? <User className="h-3.5 w-3.5" /> : <Bot className="h-3.5 w-3.5" />}
      </span>
      <div
        className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm ${
          isUser
            ? "rounded-br-sm bg-blue-600 text-white"
            : "rounded-bl-sm border border-white/80 bg-white/90 text-slate-700"
        }`}
      >
        {texto}
      </div>
    </div>
  );
}

function AssistenteIA() {
  const [mensagem, setMensagem] = useState("");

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
            <Sparkles className="h-5 w-5" />
          </span>
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900">
              Assistente IA
            </h2>
            <p className="text-sm text-slate-500">
              Tire dúvidas sobre seus próprios registros de saúde.
            </p>
          </div>
        </div>
        <BadgeWireframe />
      </motion.div>

      <motion.div
        variants={itemVariants}
        className="flex flex-col gap-4 rounded-2xl border border-white/80 bg-white/85 p-5 shadow-sm shadow-blue-900/5 backdrop-blur-md"
      >
        <div className="flex flex-col gap-3">
          {CONVERSA_EXEMPLO.map((m, i) => (
            <Balao key={i} autor={m.autor} texto={m.texto} />
          ))}
        </div>

        <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-4">
          {SUGESTOES.map((s) => (
            <span
              key={s}
              className="cursor-not-allowed rounded-full border border-slate-200 px-3 py-1.5 text-xs text-slate-500"
            >
              {s}
            </span>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <input
            type="text"
            disabled
            value={mensagem}
            onChange={(e) => setMensagem(e.target.value)}
            placeholder="Pergunte algo sobre sua saúde..."
            className="w-full min-w-0 cursor-not-allowed rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-500 placeholder:text-slate-300"
          />
          <button
            type="button"
            disabled
            aria-label="Enviar mensagem"
            className="flex h-10 w-10 shrink-0 cursor-not-allowed items-center justify-center rounded-lg bg-blue-600 text-white opacity-60"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default AssistenteIA;
