import { useEffect, useRef, useState } from "react";
import { Bell, FileText, Loader2 } from "lucide-react";
import api from "../lib/api";

function dataHojeLocal() {
  const hoje = new Date();
  const ano = hoje.getFullYear();
  const mes = String(hoje.getMonth() + 1).padStart(2, "0");
  const dia = String(hoje.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

function NotificationsBell({ light = false }) {
  const [open, setOpen] = useState(false);
  const [notificacoes, setNotificacoes] = useState([]);
  const [relatorios, setRelatorios] = useState([]);
  const [carregandoRelatorios, setCarregandoRelatorios] = useState(true);
  const [gerandoRelatorio, setGerandoRelatorio] = useState(false);
  const [erroRelatorio, setErroRelatorio] = useState(null);
  const wrapperRef = useRef(null);

  useEffect(() => {
    let ativo = true;

    api
      .get("/notificacoes")
      .then(({ data }) => {
        if (ativo) setRelatorios(data);
      })
      .catch((erro) => {
        if (ativo) setErroRelatorio(erro.message);
      })
      .finally(() => {
        if (ativo) setCarregandoRelatorios(false);
      });

    return () => {
      ativo = false;
    };
  }, []);

  useEffect(() => {
    function receberAtualizacao(event) {
      const payload = event.detail;
      const nomes = {
        fisica: "saúde física",
        alimentacao: "alimentação",
        emocional: "saúde emocional",
        agenda: "agenda médica",
        ia: "assistente IA",
      };
      setNotificacoes((atuais) => [
        ...atuais.slice(-9),
        {
          id: `${payload.at}-${payload.area}-${payload.acao}`,
          texto: `Registros de ${nomes[payload.area] || "saúde"} foram ${payload.acao === "removido" ? "removidos" : "atualizados"}.`,
        },
      ]);
    }

    window.addEventListener("nexhealth:dados-atualizados", receberAtualizacao);
    return () => window.removeEventListener("nexhealth:dados-atualizados", receberAtualizacao);
  }, []);

  useEffect(() => {
    function onClickOutside(event) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  async function gerarRelatorio() {
    setGerandoRelatorio(true);
    setErroRelatorio(null);
    try {
      const { data } = await api.post("/notificacoes/relatorio-diario", {
        data: dataHojeLocal(),
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
      });
      setRelatorios((atuais) => [
        data,
        ...atuais.filter((relatorio) => relatorio.id !== data.id),
      ]);
    } catch (erro) {
      setErroRelatorio(erro.message);
    } finally {
      setGerandoRelatorio(false);
    }
  }

  const relatorioDeHoje = relatorios.some(
    (relatorio) =>
      relatorio.tipo === "relatorio_diario_ia" &&
      String(relatorio.data_referencia).slice(0, 10) === dataHojeLocal(),
  );

  return (
    <div ref={wrapperRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Notificações"
        aria-expanded={open}
        className={`relative flex h-8 w-8 items-center justify-center rounded-full focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-blue-600 ${
          light
            ? "text-white/80 hover:bg-white/15 hover:text-white"
            : "text-slate-400 hover:bg-slate-100 hover:text-blue-600"
        }`}
      >
        <Bell className="h-4 w-4" />
        {notificacoes.length + relatorios.length > 0 && (
          <span
            className={`absolute right-1 top-1 h-1.5 w-1.5 rounded-full ${
              light ? "bg-white" : "bg-blue-600"
            }`}
          />
        )}
      </button>

      {open && (
        <div className="absolute left-0 top-10 z-20 w-80 max-w-[calc(100vw-2rem)] rounded-xl border border-slate-200 bg-white p-3 shadow-lg shadow-slate-900/10">
          <div className="flex items-center justify-between gap-2 px-1">
            <p className="text-xs font-semibold text-slate-500">Notificações</p>
            <button
              type="button"
              onClick={gerarRelatorio}
              disabled={carregandoRelatorios || gerandoRelatorio}
              className="inline-flex items-center gap-1 rounded-md bg-blue-50 px-2 py-1.5 text-[11px] font-semibold text-blue-700 hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {gerandoRelatorio ? (
                <Loader2 className="h-3 w-3 animate-spin" />
              ) : (
                <FileText className="h-3 w-3" />
              )}
              {carregandoRelatorios
                ? "Carregando..."
                : relatorioDeHoje
                  ? "Atualizar relatório"
                  : "Gerar relatório de hoje"}
            </button>
          </div>

          {erroRelatorio && (
            <p
              role="alert"
              className="mt-2 rounded-lg bg-red-50 px-2 py-1.5 text-xs text-red-700"
            >
              {erroRelatorio}
            </p>
          )}

          <div className="mt-2 max-h-80 space-y-3 overflow-y-auto">
            {relatorios.map((relatorio) => (
              <article
                key={relatorio.id}
                className="rounded-lg bg-blue-50/70 px-2.5 py-2"
              >
                <p className="text-xs font-semibold text-slate-700">
                  {relatorio.titulo}
                </p>
                <p className="mt-1 whitespace-pre-wrap text-xs leading-relaxed text-slate-600">
                  {relatorio.conteudo}
                </p>
                <time className="mt-1 block text-[10px] text-slate-400">
                  {String(relatorio.data_referencia).slice(0, 10)}
                </time>
              </article>
            ))}

            {notificacoes.length > 0 && (
              <ul className="flex flex-col gap-1">
                {notificacoes.map((notificacao) => (
                  <li
                    key={notificacao.id}
                    className="rounded-lg px-2 py-1.5 text-xs text-slate-600"
                  >
                    {notificacao.texto}
                  </li>
                ))}
              </ul>
            )}

            {!carregandoRelatorios &&
              relatorios.length === 0 &&
              notificacoes.length === 0 && (
                <p className="px-1 py-2 text-xs text-slate-400">
                  Nenhuma notificação ainda. Gere um relatório após registrar
                  seus dados de hoje.
                </p>
              )}
          </div>
        </div>
      )}
    </div>
  );
}

export default NotificationsBell;