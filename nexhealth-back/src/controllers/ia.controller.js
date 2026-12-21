const { pool } = require("../db/connection");
const { asyncHandler } = require("../utils/asyncHandler");
const {
  chamarOllama,
  textoVisivelDaResposta,
} = require("../services/ollama.service");
const {
  LIMITE_HISTORICO_LOCAL,
  selecionarFerramentas,
  construirInstrucaoCompacta,
  respostaRapidaDeSaudacao,
} = require("../services/assistenteLocal");
const ferramentas = require("../services/ferramentasIA");
const { emitirAtualizacao } = require("../utils/socketEvents");

const MAX_HISTORICO = 20;

const FERRAMENTAS = [
  {
    name: "listar_registros_fisica",
    description: "Lista os últimos registros de saúde física do usuário (sono, água, peso, exercício).",
    parameters: { type: "object", properties: {} },
  },
  {
    name: "criar_registro_fisica",
    description: "Cria um novo registro de saúde física numa data específica.",
    parameters: {
      type: "object",
      properties: {
        data: { type: "string", description: "Data no formato AAAA-MM-DD." },
        sono_horas: { type: "number", description: "Horas de sono, de 0 a 24." },
        agua_litros: { type: "number", description: "Litros de água bebidos." },
        peso_kg: { type: "number", description: "Peso em quilogramas." },
        exercicio_tipo: { type: "string", description: "Tipo de exercício feito, ou vazio se não fez." },
        exercicio_min: { type: "integer", description: "Minutos de exercício." },
        observacoes: { type: "string", description: "Observações livres sobre o dia." },
      },
      required: ["data"],
    },
  },
  {
    name: "atualizar_registro_fisica",
    description: "Atualiza um registro de saúde física existente, pelo id.",
    parameters: {
      type: "object",
      properties: {
        id: { type: "integer" },
        data: { type: "string" },
        sono_horas: { type: "number" },
        agua_litros: { type: "number" },
        peso_kg: { type: "number" },
        exercicio_tipo: { type: "string" },
        exercicio_min: { type: "integer" },
        observacoes: { type: "string" },
      },
      required: ["id"],
    },
  },
  {
    name: "remover_registro_fisica",
    description: "Remove um registro de saúde física pelo id.",
    parameters: { type: "object", properties: { id: { type: "integer" } }, required: ["id"] },
  },
  {
    name: "listar_registros_alimentacao",
    description: "Lista os últimos registros de alimentação do usuário.",
    parameters: { type: "object", properties: {} },
  },
  {
    name: "criar_registro_alimentacao",
    description: "Cria um novo registro de alimentação.",
    parameters: {
      type: "object",
      properties: {
        data: { type: "string", description: "Data no formato AAAA-MM-DD." },
        refeicao: { type: "string", description: "Uma de: Café da manhã, Almoço, Lanche, Jantar, Ceia." },
        descricao: { type: "string", description: "O que foi comido." },
      },
      required: ["data", "refeicao", "descricao"],
    },
  },
  {
    name: "atualizar_registro_alimentacao",
    description: "Atualiza um registro de alimentação existente, pelo id.",
    parameters: {
      type: "object",
      properties: {
        id: { type: "integer" },
        data: { type: "string" },
        refeicao: { type: "string" },
        descricao: { type: "string" },
      },
      required: ["id"],
    },
  },
  {
    name: "remover_registro_alimentacao",
    description: "Remove um registro de alimentação pelo id.",
    parameters: { type: "object", properties: { id: { type: "integer" } }, required: ["id"] },
  },
  {
    name: "listar_registros_emocional",
    description: "Lista os últimos registros de saúde emocional do usuário (humor, estresse, nota).",
    parameters: { type: "object", properties: {} },
  },
  {
    name: "criar_registro_emocional",
    description: "Cria um novo registro de saúde emocional.",
    parameters: {
      type: "object",
      properties: {
        data: { type: "string", description: "Data no formato AAAA-MM-DD." },
        humor: { type: "integer", description: "De 1 (péssimo) a 5 (ótimo)." },
        estresse: { type: "integer", description: "De 1 a 5, opcional." },
        nota: { type: "string", description: "Nota livre sobre o dia, opcional." },
      },
      required: ["data", "humor"],
    },
  },
  {
    name: "atualizar_registro_emocional",
    description: "Atualiza um registro de saúde emocional existente, pelo id.",
    parameters: {
      type: "object",
      properties: {
        id: { type: "integer" },
        data: { type: "string" },
        humor: { type: "integer" },
        estresse: { type: "integer" },
        nota: { type: "string" },
      },
      required: ["id"],
    },
  },
  {
    name: "remover_registro_emocional",
    description: "Remove um registro de saúde emocional pelo id.",
    parameters: { type: "object", properties: { id: { type: "integer" } }, required: ["id"] },
  },
  {
    name: "listar_agenda",
    description: "Lista os compromissos da agenda médica do usuário.",
    parameters: { type: "object", properties: {} },
  },
  {
    name: "criar_agendamento",
    description: "Cria um novo compromisso na agenda médica.",
    parameters: {
      type: "object",
      properties: {
        titulo: { type: "string", description: "Título do compromisso, ex: Consulta cardiologista." },
        especialidade: { type: "string", description: "Especialidade médica, opcional." },
        data_hora: { type: "string", description: "Data e hora no formato ISO, ex: 2026-11-10T14:30:00." },
        local: { type: "string", description: "Local da consulta, opcional." },
        observacoes: { type: "string", description: "Observações livres, opcional." },
        status: { type: "string", description: "Um de: agendado, confirmado, concluido, cancelado." },
      },
      required: ["titulo", "data_hora"],
    },
  },
  {
    name: "atualizar_agendamento",
    description: "Atualiza um compromisso da agenda médica existente, pelo id.",
    parameters: {
      type: "object",
      properties: {
        id: { type: "integer" },
        titulo: { type: "string" },
        especialidade: { type: "string" },
        data_hora: { type: "string" },
        local: { type: "string" },
        observacoes: { type: "string" },
        status: { type: "string" },
      },
      required: ["id"],
    },
  },
  {
    name: "remover_agendamento",
    description: "Remove um compromisso da agenda médica pelo id.",
    parameters: { type: "object", properties: { id: { type: "integer" } }, required: ["id"] },
  },
];

const DESPACHO = {
  listar_registros_fisica: (userId) => ferramentas.listarFisica(userId),
  criar_registro_fisica: (userId, args) => ferramentas.criarFisica(userId, args),
  atualizar_registro_fisica: (userId, args) => ferramentas.atualizarFisica(userId, args.id, args),
  remover_registro_fisica: (userId, args) => ferramentas.removerFisica(userId, args.id),

  listar_registros_alimentacao: (userId) => ferramentas.listarAlimentacao(userId),
  criar_registro_alimentacao: (userId, args) => ferramentas.criarAlimentacao(userId, args),
  atualizar_registro_alimentacao: (userId, args) => ferramentas.atualizarAlimentacao(userId, args.id, args),
  remover_registro_alimentacao: (userId, args) => ferramentas.removerAlimentacao(userId, args.id),

  listar_registros_emocional: (userId) => ferramentas.listarEmocional(userId),
  criar_registro_emocional: (userId, args) => ferramentas.criarEmocional(userId, args),
  atualizar_registro_emocional: (userId, args) => ferramentas.atualizarEmocional(userId, args.id, args),
  remover_registro_emocional: (userId, args) => ferramentas.removerEmocional(userId, args.id),

  listar_agenda: (userId) => ferramentas.listarAgenda(userId),
  criar_agendamento: (userId, args) => ferramentas.criarAgenda(userId, args),
  atualizar_agendamento: (userId, args) => ferramentas.atualizarAgenda(userId, args.id, args),
  remover_agendamento: (userId, args) => ferramentas.removerAgenda(userId, args.id),
};

const AREAS = {
  fisica: "saúde física",
  alimentacao: "alimentação",
  emocional: "saúde emocional",
  agenda: "agenda médica",
  agendamento: "agenda médica",
};

function areaDaFerramenta(nome) {
  const sufixo = nome.replace(/^(listar_registros|listar|criar_registro|criar|atualizar_registro|atualizar|remover_registro|remover)_/, "");
  return AREAS[sufixo] || "seus registros";
}

function areaSocketDaFerramenta(nome) {
  if (nome.includes("fisica")) return "fisica";
  if (nome.includes("alimentacao")) return "alimentacao";
  if (nome.includes("emocional")) return "emocional";
  if (nome.includes("agenda")) return "agenda";
  return null;
}

function respostaDiretaDasAcoes(acoes) {
  if (acoes.length === 0) return null;
  const frases = acoes.map((acao) => {
    if (!DESPACHO[acao.ferramenta]) {
      return "Não consegui identificar uma ação válida. Pode reformular o pedido?";
    }

    const area = areaDaFerramenta(acao.ferramenta);
    if (acao.resultado?.erro) {
      return `Não consegui concluir a ação em ${area}: ${acao.resultado.erro}`;
    }
    if (!acao.resultado) {
      return `Não consegui confirmar a ação em ${area}. Tente novamente.`;
    }
    if (acao.ferramenta.startsWith("listar_")) {
      const total = Array.isArray(acao.resultado) ? acao.resultado.length : 0;
      return total === 0 ? `Ainda não há registros em ${area}.` : `Aqui estão seus registros de ${area}.`;
    }
    if (acao.ferramenta.startsWith("criar_")) return `Registro criado em ${area}.`;
    if (acao.ferramenta.startsWith("atualizar_")) return `Registro de ${area} atualizado.`;
    if (acao.ferramenta.startsWith("remover_")) return `Registro de ${area} removido.`;
    return null;
  });
  return frases.filter(Boolean).join(" ");
}

function paraMensagensLocais(mensagens) {
  return mensagens.map((m) => ({
    role: m.role,
    content: m.role === "assistant" ? textoVisivelDaResposta(m.conteudo) : m.conteudo,
  }));
}

const listarMensagens = asyncHandler(async (req, res) => {
  const resultado = await pool.query(
    "SELECT id, role, conteudo, created_at FROM ia_mensagens WHERE user_id = $1 ORDER BY id ASC LIMIT 200",
    [req.user.id],
  );
  res.json(
    resultado.rows.map((mensagem) =>
      mensagem.role === "assistant"
        ? { ...mensagem, conteudo: textoVisivelDaResposta(mensagem.conteudo) }
        : mensagem,
    ),
  );
});

const limparMensagens = asyncHandler(async (req, res) => {
  await pool.query("DELETE FROM ia_mensagens WHERE user_id = $1", [req.user.id]);
  res.status(204).send();
});

const MENSAGEM_FALHA_ASSISTENTE =
  "Não consegui falar com o assistente local agora. Confere se o Ollama está rodando e tenta de novo.";

async function executarConversa(req, { aoEvento, signal } = {}) {
  const { mensagem } = req.body;
  const userId = req.user.id;

  const historicoRes = await pool.query(
    "SELECT role, conteudo FROM ia_mensagens WHERE user_id = $1 ORDER BY id DESC LIMIT $2",
    [userId, MAX_HISTORICO],
  );
  const historico = historicoRes.rows.reverse();

  await pool.query(
    "INSERT INTO ia_mensagens (user_id, role, conteudo) VALUES ($1, 'user', $2)",
    [userId, mensagem],
  );

  const executarFerramenta = async (nome, args) => {
    const funcao = DESPACHO[nome];
    if (!funcao) return { erro: "Ferramenta desconhecida." };
    return funcao(userId, args);
  };

  const historicoLocal = [...paraMensagensLocais(historico), { role: "user", content: mensagem }].slice(
    -LIMITE_HISTORICO_LOCAL,
  );

  const inicio = Date.now();
  let resultado;
  try {
    const respostaRapida = respostaRapidaDeSaudacao(mensagem);
    if (respostaRapida) {
      aoEvento?.({ tipo: "token", texto: respostaRapida });
      resultado = { texto: respostaRapida, acoes: [] };
    } else {
      resultado = await chamarOllama({
        systemInstruction: construirInstrucaoCompacta(req.user.name),
        historico: historicoLocal,
        tools: selecionarFerramentas(FERRAMENTAS, mensagem, historico),
        executarFerramenta,
        respostaDireta: respostaDiretaDasAcoes,
        aoEvento,
        signal,
      });
    }
  } catch (erroOllama) {
    throw Object.assign(new Error(MENSAGEM_FALHA_ASSISTENTE), {
      falhaAssistente: true,
      detalhe: erroOllama.message,
    });
  }
  console.info(`Assistente respondeu em ${Date.now() - inicio} ms.`);

  await pool.query(
    "INSERT INTO ia_mensagens (user_id, role, conteudo) VALUES ($1, 'assistant', $2)",
    [userId, resultado.texto],
  );
  emitirAtualizacao(req, "ia", "mensagem", null);

  const houveMutacao = resultado.acoes?.some(
    (acao) =>
      !acao.resultado?.erro &&
      /^(criar|atualizar|remover)/.test(acao.ferramenta),
  );

  if (houveMutacao) {
    const area = resultado.acoes
      .map((acao) => areaSocketDaFerramenta(acao.ferramenta))
      .find(Boolean);
    if (area) emitirAtualizacao(req, area, "alterado_por_ia", null);
  }

  return { resposta: resultado.texto, acoes: resultado.acoes, modoLocal: true };
}

const conversar = asyncHandler(async (req, res) => {
  try {
    res.json(await executarConversa(req));
  } catch (erro) {
    if (!erro.falhaAssistente) throw erro;
    res.status(502).json({ error: erro.message, detalhe: erro.detalhe });
  }
});

const conversarStream = asyncHandler(async (req, res) => {
  res.writeHead(200, {
    "Content-Type": "text/event-stream; charset=utf-8",
    "Cache-Control": "no-cache, no-transform",
    Connection: "keep-alive",
    "X-Accel-Buffering": "no",
  });
  res.flushHeaders();

  const enviar = (evento, dados) => {
    if (!res.writableEnded) res.write(`event: ${evento}\ndata: ${JSON.stringify(dados)}\n\n`);
  };

  const cancelamento = new AbortController();
  res.on("close", () => {
    if (!res.writableFinished) cancelamento.abort();
  });

  try {
    const resultado = await executarConversa(req, {
      aoEvento: ({ tipo, texto }) => enviar(tipo, { texto }),
      signal: cancelamento.signal,
    });
    enviar("fim", resultado);
  } catch (erro) {
    if (!erro.falhaAssistente) console.error("Falha na conversa em stream:", erro);
    enviar("erro", {
      error: erro.falhaAssistente ? erro.message : "Não foi possível completar a requisição.",
      detalhe: erro.falhaAssistente ? erro.detalhe : undefined,
    });
  } finally {
    res.end();
  }
});

module.exports = {
  listarMensagens,
  limparMensagens,
  conversar,
  conversarStream,
  FERRAMENTAS,
  respostaDiretaDasAcoes,
};
