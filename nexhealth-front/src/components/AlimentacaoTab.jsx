import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  UtensilsCrossed,
  CalendarDays,
  Loader2,
  Trash2,
  ChevronDown,
  Sparkles,
} from "lucide-react";
import api from "../lib/api";

const hoje = new Date().toISOString().slice(0, 10);

const REFEICOES = ["Café da manhã", "Almoço", "Lanche", "Jantar", "Ceia"];

const camposIniciais = {
  data: hoje,
  refeicao: REFEICOES[0],
  descricao: "",
};

function formatarNutriente(valor) {
  return new Intl.NumberFormat("pt-BR", {
    maximumFractionDigits: 1,
  }).format(valor);
}

function AlimentacaoTab() {
  const [registros, setRegistros] = useState([]);
  const [form, setForm] = useState(camposIniciais);
  const [carregando, setCarregando] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState(null);
  const [expandidoId, setExpandidoId] = useState(null);
  const [estimandoId, setEstimandoId] = useState(null);
  const [erroEstimativa, setErroEstimativa] = useState(null);

  useEffect(() => {
    let cancelado = false;

    api
      .get("/alimentacao")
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
      if (event.detail?.area !== "alimentacao") return;
      api.get("/alimentacao").then(({ data }) => setRegistros(data)).catch((e) => setErro(e.message));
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
      const { data } = await api.post("/alimentacao", form);
      setRegistros((atual) => [data, ...atual]);
      setExpandidoId(data.id);
      setForm({ ...camposIniciais, data: form.data });
    } catch (e) {
      setErro(e.message);
    } finally {
      setEnviando(false);
    }
  }

  async function handleRemover(id) {
    try {
      await api.delete(`/alimentacao/${id}`);
      setRegistros((atual) => atual.filter((r) => r.id !== id));
      if (expandidoId === id) setExpandidoId(null);
    } catch (e) {
      setErro(e.message);
    }
  }

  async function handleEstimar(id) {
    setEstimandoId(id);
    setErroEstimativa(null);

    try {
      const { data } = await api.post(`/alimentacao/${id}/estimativa`);
      setRegistros((atual) => atual.map((r) => (r.id === id ? data : r)));
    } catch (e) {
      setErroEstimativa({ id, mensagem: e.message });
    } finally {
      setEstimandoId(null);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      {erro && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {erro}
        </div>
      )}

      <div
        role="note"
        className="rounded-xl border border-blue-100 bg-blue-50/60 px-4 py-3 text-sm text-blue-800"
      >
        <div className="flex items-start gap-2">
          <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-blue-500" />
          <p>
            As estimativas da IA são aproximadas e podem variar conforme as
            porções e o preparo. Elas não substituem a orientação de um
            nutricionista. Expanda uma refeição para pedir uma estimativa.
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-white/80 bg-white/85 p-4 shadow-sm shadow-blue-900/5 backdrop-blur-md sm:p-5"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:gap-4">
          <div className="sm:w-40">
            <label className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <CalendarDays className="h-3.5 w-3.5 text-slate-400" />
              Data
            </label>
            <input
              type="date"
              required
              value={form.data}
              onChange={(e) => handleChange("data", e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div className="sm:w-44">
            <label className="block text-xs font-medium text-slate-500">
              Refeição
            </label>
            <select
              value={form.refeicao}
              onChange={(e) => handleChange("refeicao", e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            >
              {REFEICOES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <div className="flex-1">
            <label className="block text-xs font-medium text-slate-500">
              O que você comeu?
            </label>
            <textarea
              rows={1}
              required
              maxLength={1000}
              placeholder="Ex: 2 ovos mexidos, 1 fatia de pão integral, 1 café com leite"
              value={form.descricao}
              onChange={(e) => handleChange("descricao", e.target.value)}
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
      </form>

      <div>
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
            {registros.map((r) => {
              const expandido = expandidoId === r.id;
              return (
                <motion.div
                  key={r.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                  className="rounded-2xl border border-white/80 bg-white/85 shadow-sm shadow-blue-900/5 backdrop-blur-md"
                >
                  <button
                    type="button"
                    onClick={() => setExpandidoId(expandido ? null : r.id)}
                    className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
                    aria-expanded={expandido}
                  >
                    <div className="flex min-w-0 flex-1 flex-wrap items-center gap-3 text-sm text-slate-600">
                      <span className="font-mono text-xs text-slate-400">
                        {r.data.split("-").reverse().join("/")}
                      </span>
                      <span className="flex items-center gap-1.5 font-medium text-slate-700">
                        <UtensilsCrossed className="h-3.5 w-3.5 text-amber-500" />
                        {r.refeicao}
                      </span>
                      {!expandido && (
                        <span className="truncate text-xs text-slate-400">
                          {r.descricao.length > 60
                            ? `${r.descricao.slice(0, 60)}...`
                            : r.descricao}
                        </span>
                      )}
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      <span
                        role="button"
                        tabIndex={0}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemover(r.id);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.stopPropagation();
                            handleRemover(r.id);
                          }
                        }}
                        aria-label="Remover registro"
                        className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </span>
                      <motion.span
                        animate={{ rotate: expandido ? 180 : 0 }}
                        transition={{ duration: 0.2 }}
                      >
                        <ChevronDown className="h-4 w-4 text-slate-400" />
                      </motion.span>
                    </div>
                  </button>

                  <AnimatePresence initial={false}>
                    {expandido && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <p className="whitespace-pre-wrap border-t border-slate-100 px-4 py-3 text-sm text-slate-600">
                          {r.descricao}
                        </p>
                        <div
                          aria-live="polite"
                          className="border-t border-slate-100 px-4 py-3"
                        >
                          {r.estimativa_nutricional ? (
                            <div className="rounded-xl bg-emerald-50/80 p-3">
                              <h4 className="text-sm font-semibold text-emerald-900">
                                Estimativa nutricional da IA
                              </h4>
                              <dl className="mt-2 grid grid-cols-2 gap-2 text-xs sm:grid-cols-5">
                                <div>
                                  <dt className="text-slate-500">Calorias</dt>
                                  <dd className="font-semibold text-slate-800">
                                    {formatarNutriente(r.estimativa_nutricional.calorias_kcal)} kcal
                                  </dd>
                                </div>
                                <div>
                                  <dt className="text-slate-500">Proteínas</dt>
                                  <dd className="font-semibold text-slate-800">
                                    {formatarNutriente(r.estimativa_nutricional.proteinas_g)} g
                                  </dd>
                                </div>
                                <div>
                                  <dt className="text-slate-500">Carboidratos</dt>
                                  <dd className="font-semibold text-slate-800">
                                    {formatarNutriente(r.estimativa_nutricional.carboidratos_g)} g
                                  </dd>
                                </div>
                                <div>
                                  <dt className="text-slate-500">Gorduras</dt>
                                  <dd className="font-semibold text-slate-800">
                                    {formatarNutriente(r.estimativa_nutricional.gorduras_g)} g
                                  </dd>
                                </div>
                                <div>
                                  <dt className="text-slate-500">Fibras</dt>
                                  <dd className="font-semibold text-slate-800">
                                    {formatarNutriente(r.estimativa_nutricional.fibras_g)} g
                                  </dd>
                                </div>
                              </dl>
                              {r.estimativa_nutricional.observacao && (
                                <p className="mt-2 text-xs text-slate-600">
                                  {r.estimativa_nutricional.observacao}
                                </p>
                              )}
                            </div>
                          ) : (
                            <>
                              {erroEstimativa?.id === r.id && (
                                <p role="alert" className="mb-2 text-sm text-red-700">
                                  {erroEstimativa.mensagem}
                                </p>
                              )}
                              <button
                                type="button"
                                disabled={estimandoId !== null}
                                onClick={() => handleEstimar(r.id)}
                                className="inline-flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-sm font-medium text-blue-700 transition-colors hover:bg-blue-100 disabled:cursor-wait disabled:opacity-60"
                              >
                                {estimandoId === r.id ? (
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                  <Sparkles className="h-4 w-4" />
                                )}
                                {estimandoId === r.id
                                  ? "Estimando nutrientes..."
                                  : "Estimar nutrientes"}
                              </button>
                            </>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default AlimentacaoTab;
