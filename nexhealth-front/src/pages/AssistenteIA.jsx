import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { Sparkles, Send, Bot, User, Loader2, Trash2, ShieldCheck, Cpu } from "lucide-react";
import api from "../lib/api";
import { enviarMensagemIA } from "../lib/streamIA";
import CartoesRegistros from "../components/CartoesRegistros";
import { extrairGrupos } from "../lib/cartoesIA";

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

const SUGESTOES = [
  "Resuma minha semana",
  "Registra que bebi 2 litros de água hoje",
  "Marca uma consulta com cardiologista pra sexta às 14h",
];

const RESUMO_FERRAMENTA = {
  criar_registro_fisica: "Registrou saúde física",
  atualizar_registro_fisica: "Atualizou um registro de saúde física",
  remover_registro_fisica: "Removeu um registro de saúde física",
  criar_registro_alimentacao: "Registrou uma refeição",
  atualizar_registro_alimentacao: "Atualizou um registro de alimentação",
  remover_registro_alimentacao: "Removeu um registro de alimentação",
  criar_registro_emocional: "Registrou seu humor",
  atualizar_registro_emocional: "Atualizou um registro de humor",
  remover_registro_emocional: "Removeu um registro de humor",
  criar_agendamento: "Criou um agendamento",
  atualizar_agendamento: "Atualizou um agendamento",
  remover_agendamento: "Removeu um agendamento",
};

function resumoDasAcoes(acoes) {
  return acoes
    .filter((a) => RESUMO_FERRAMENTA[a.ferramenta] && !a.resultado?.erro)
    .map((a) => RESUMO_FERRAMENTA[a.ferramenta]);
}

function Balao({ autor, texto, acoes, modoLocal, grupos }) {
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
      <div className={`flex max-w-[80%] flex-col gap-1.5 ${isUser ? "items-end" : "items-start"}`}>
        <div
          className={`whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm ${
            isUser
              ? "rounded-br-sm bg-blue-600 text-white"
              : "rounded-bl-sm border border-white/80 bg-white/90 text-slate-700"
          }`}
        >
          {texto}
        </div>
        <CartoesRegistros grupos={grupos} />
        {modoLocal && (
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-500">
            <Cpu className="h-3 w-3" />
            Modo local
          </span>
        )}
        {acoes && acoes.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {acoes.map((resumo, i) => (
              <span
                key={i}
                className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-700"
              >
                <ShieldCheck className="h-3 w-3" />
                {resumo}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function TypingIndicator() {
  return (
    <div className="flex items-end gap-2">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-600 text-white">
        <Bot className="h-3.5 w-3.5" />
      </span>
      <div className="flex items-center gap-1 rounded-2xl rounded-bl-sm border border-white/80 bg-white/90 px-4 py-3">
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="h-1.5 w-1.5 rounded-full bg-slate-400"
            animate={{ opacity: [0.3, 1, 0.3] }}
            transition={{ duration: 1, repeat: Infinity, delay: i * 0.15 }}
          />
        ))}
      </div>
    </div>
  );
}

function AssistenteIA() {
  const [mensagens, setMensagens] = useState([]);
  const [mensagem, setMensagem] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState(null);
  const [parcial, setParcial] = useState("");
  const fimDaListaRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    api
      .get("/ia/mensagens")
      .then(({ data }) => {
        setMensagens(
          data.map((m) => ({ autor: m.role === "assistant" ? "assistant" : "user", texto: m.conteudo })),
        );
      })
      .catch((e) => setErro(e.message))
      .finally(() => setCarregando(false));
  }, []);

  useEffect(() => {
    function atualizarMensagens(event) {
      if (event.detail?.area !== "ia") return;
      api.get("/ia/mensagens").then(({ data }) => {
        setMensagens(
          data.map((m) => ({ autor: m.role === "assistant" ? "assistant" : "user", texto: m.conteudo })),
        );
      }).catch((e) => setErro(e.message));
    }
    window.addEventListener("nexhealth:dados-atualizados", atualizarMensagens);
    return () => window.removeEventListener("nexhealth:dados-atualizados", atualizarMensagens);
  }, []);

  useEffect(() => {
    fimDaListaRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [mensagens, enviando, parcial]);

  async function enviarMensagem(texto) {
    const conteudo = texto.trim();
    if (!conteudo || enviando) return;

    setMensagens((atual) => [...atual, { autor: "user", texto: conteudo }]);
    setMensagem("");
    setEnviando(true);
    setErro(null);

    try {
      const data = await enviarMensagemIA(conteudo, {
        aoToken: (trecho) => setParcial((atual) => atual + trecho),
        aoReiniciar: () => setParcial(""),
      });
      setMensagens((atual) => [
        ...atual,
        {
          autor: "assistant",
          texto: data.resposta,
          acoes: resumoDasAcoes(data.acoes || []),
          modoLocal: Boolean(data.modoLocal),
          grupos: extrairGrupos(data.acoes || []),
        },
      ]);
    } catch (e) {
      setErro(e.message || "Não consegui falar com o assistente agora.");
    } finally {
      setParcial("");
      setEnviando(false);
      inputRef.current?.focus();
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    enviarMensagem(mensagem);
  }

  function handleKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      enviarMensagem(mensagem);
    }
  }

  async function limparConversa() {
    try {
      await api.delete("/ia/mensagens");
      setMensagens([]);
    } catch (e) {
      setErro(e.message);
    }
  }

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
              Pergunte, registre e organize sua saúde por aqui.
            </p>
          </div>
        </div>
        {mensagens.length > 0 && (
          <button
            type="button"
            onClick={limparConversa}
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium text-slate-400 transition-colors hover:bg-slate-100 hover:text-red-600"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Limpar conversa
          </button>
        )}
      </motion.div>

      <motion.div
        variants={itemVariants}
        className="flex flex-col gap-4 rounded-2xl border border-white/80 bg-white/85 p-5 shadow-sm shadow-blue-900/5 backdrop-blur-md"
      >
        <div className="flex max-h-[55vh] min-h-55 flex-col gap-3 overflow-y-auto pr-1">
          {carregando ? (
            <div className="flex flex-1 items-center justify-center text-sm text-slate-400">
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Carregando conversa...
            </div>
          ) : mensagens.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-2 py-6 text-center">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-blue-500">
                <Sparkles className="h-5 w-5" />
              </span>
              <p className="text-sm font-medium text-slate-600">
                Oi! Posso te ajudar a registrar e consultar sua saúde física, alimentação, humor e consultas.
              </p>
              <p className="text-xs text-slate-400">O que você quer fazer?</p>
            </div>
          ) : (
            mensagens.map((m, i) => (
              <Balao key={i} autor={m.autor} texto={m.texto} acoes={m.acoes} modoLocal={m.modoLocal} grupos={m.grupos} />
            ))
          )}
          {enviando && parcial && <Balao autor="assistant" texto={parcial} />}
          {enviando && !parcial && <TypingIndicator />}
          <div ref={fimDaListaRef} />
        </div>

        {erro && (
          <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
            {erro}
          </p>
        )}

        <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-4">
          {SUGESTOES.map((s) => (
            <button
              key={s}
              type="button"
              disabled={enviando}
              onClick={() => enviarMensagem(s)}
              className="rounded-full border border-slate-200 px-3 py-1.5 text-xs text-slate-500 transition-colors hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {s}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="flex items-end gap-2">
          <textarea
            ref={inputRef}
            rows={1}
            value={mensagem}
            onChange={(e) => setMensagem(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={enviando}
            placeholder="Pergunte algo ou peça pra registrar..."
            className="max-h-32 w-full min-w-0 resize-none rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-50"
          />
          <button
            type="submit"
            disabled={enviando || !mensagem.trim()}
            aria-label="Enviar mensagem"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {enviando ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          </button>
        </form>
      </motion.div>

      <motion.p variants={itemVariants} className="text-center text-xs text-slate-400">
        O assistente só enxerga e altera seus dados de saúde física, alimentação, emocional e agenda. Conta e privacidade só você mesmo mexe.
      </motion.p>
    </motion.div>
  );
}

export default AssistenteIA;
