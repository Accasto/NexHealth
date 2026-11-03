const GRUPOS = {
  listar_registros_fisica: { tipo: "fisica", titulo: "Saúde física" },
  listar_registros_alimentacao: { tipo: "alimentacao", titulo: "Alimentação" },
  listar_registros_emocional: { tipo: "emocional", titulo: "Saúde emocional" },
  listar_agenda: { tipo: "agenda", titulo: "Agenda médica" },
};

export const LIMITE_CARTOES = 6;

export function extrairGrupos(acoes) {
  return acoes
    .filter((acao) => GRUPOS[acao.ferramenta] && Array.isArray(acao.resultado) && acao.resultado.length > 0)
    .map((acao) => ({ ...GRUPOS[acao.ferramenta], itens: acao.resultado }));
}

export function formatarData(valor) {
  if (!valor) return "";
  const [ano, mes, dia] = String(valor).slice(0, 10).split("-");
  if (!ano || !mes || !dia) return "";
  return `${dia}/${mes}/${ano}`;
}

export function formatarDataHora(valor) {
  const data = new Date(valor);
  if (Number.isNaN(data.getTime())) return "";
  return data.toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
