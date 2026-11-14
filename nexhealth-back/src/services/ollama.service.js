const env = require("../config/env");

const MAX_ITERACOES = 6;

function converterEsquema(no) {
  if (Array.isArray(no)) return no.map(converterEsquema);
  if (no && typeof no === "object") {
    const saida = {};
    for (const [chave, valor] of Object.entries(no)) {
      saida[chave] = chave === "type" && typeof valor === "string" ? valor.toLowerCase() : converterEsquema(valor);
    }
    return saida;
  }
  return no;
}

function paraFerramentasOllama(tools) {
  return tools.map((ferramenta) => ({
    type: "function",
    function: {
      name: ferramenta.name,
      description: ferramenta.description,
      parameters: converterEsquema(ferramenta.parameters),
    },
  }));
}

function paraMensagensOllama(systemInstruction, historico) {
  const mensagens = historico.map((item) => ({
    role: item.role === "model" ? "assistant" : "user",
    content: (item.parts || []).map((parte) => parte.text || "").join(""),
  }));
  return [{ role: "system", content: systemInstruction }, ...mensagens];
}

function lerArgumentos(argumentos) {
  if (!argumentos) return {};
  if (typeof argumentos === "string") {
    try {
      return JSON.parse(argumentos);
    } catch {
      return {};
    }
  }
  return argumentos;
}

function extrairObjetosJson(texto) {
  const objetos = [];
  let i = 0;
  while (i < texto.length) {
    if (texto[i] !== "{") {
      i++;
      continue;
    }
    let profundidade = 0;
    let emTexto = false;
    let escapado = false;
    let fim = -1;
    for (let j = i; j < texto.length; j++) {
      const caractere = texto[j];
      if (emTexto) {
        if (escapado) escapado = false;
        else if (caractere === "\\") escapado = true;
        else if (caractere === '"') emTexto = false;
      } else if (caractere === '"') {
        emTexto = true;
      } else if (caractere === "{") {
        profundidade++;
      } else if (caractere === "}") {
        profundidade--;
        if (profundidade === 0) {
          fim = j;
          break;
        }
      }
    }
    if (fim === -1) break;
    objetos.push(texto.slice(i, fim + 1));
    i = fim + 1;
  }
  return objetos;
}

function extrairChamadasNoTexto(texto, nomesValidos) {
  const chamadas = [];
  let restante = texto;
  for (const bruto of extrairObjetosJson(texto)) {
    let dados;
    try {
      dados = JSON.parse(bruto);
    } catch {
      continue;
    }
    if (!dados || !nomesValidos.includes(dados.name)) continue;
    chamadas.push({ function: { name: dados.name, arguments: dados.parameters ?? dados.arguments ?? {} } });
    restante = restante.replace(bruto, "");
  }
  return { chamadas, texto: restante.replace(/```(?:json)?/g, "").trim() };
}

async function conversarComOllama(mensagens, ferramentas) {
  return fetch(`${env.ollamaUrl}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    signal: AbortSignal.timeout(env.ollamaTimeoutMs),
    body: JSON.stringify({
      model: env.ollamaModel,
      messages: mensagens,
      tools: ferramentas.length > 0 ? ferramentas : undefined,
      stream: false,
      keep_alive: env.ollamaKeepAlive,
      options: { temperature: 0.4, num_ctx: env.ollamaNumCtx, num_predict: 512 },
    }),
  });
}

async function chamarOllama({ systemInstruction, historico, tools, executarFerramenta }) {
  const mensagens = paraMensagensOllama(systemInstruction, historico);
  const ferramentas = paraFerramentasOllama(tools);
  const nomesFerramentas = tools.map((ferramenta) => ferramenta.name);
  const acoes = [];

  for (let iteracao = 0; iteracao < MAX_ITERACOES; iteracao++) {
    const resposta = await conversarComOllama(mensagens, ferramentas);

    if (!resposta.ok) {
      const textoErro = await resposta.text().catch(() => "");
      throw new Error(`Ollama respondeu ${resposta.status}: ${textoErro.slice(0, 300)}`);
    }

    const dados = await resposta.json();
    const mensagemModelo = dados.message || {};
    let chamadasFuncao = mensagemModelo.tool_calls || [];
    let conteudoModelo = mensagemModelo.content || "";

    if (chamadasFuncao.length === 0) {
      const extraido = extrairChamadasNoTexto(conteudoModelo, nomesFerramentas);
      if (extraido.chamadas.length > 0) {
        chamadasFuncao = extraido.chamadas;
        conteudoModelo = "";
      }
    }

    if (chamadasFuncao.length === 0) {
      const texto = conteudoModelo.trim();
      return {
        texto: texto || "Não consegui gerar uma resposta agora, tenta de novo em instantes.",
        acoes,
      };
    }

    mensagens.push({ role: "assistant", content: conteudoModelo, tool_calls: chamadasFuncao });

    for (const chamada of chamadasFuncao) {
      const nome = chamada.function?.name;
      const args = lerArgumentos(chamada.function?.arguments);
      let resultado;
      try {
        resultado = await executarFerramenta(nome, args);
      } catch (erroExecucao) {
        resultado = { erro: erroExecucao.message || "Falha ao executar a ação." };
      }
      acoes.push({ ferramenta: nome, args, resultado });
      mensagens.push({ role: "tool", tool_name: nome, content: JSON.stringify(resultado) });
    }
  }

  return {
    texto: "Essa tarefa ficou complexa demais em uma única mensagem, tenta pedir de um jeito mais direto.",
    acoes,
  };
}

async function aquecerOllama() {
  if (!env.ollamaEnabled) return false;
  try {
    const resposta = await fetch(`${env.ollamaUrl}/api/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(env.ollamaTimeoutMs),
      body: JSON.stringify({
        model: env.ollamaModel,
        prompt: "",
        stream: false,
        keep_alive: env.ollamaKeepAlive,
        options: { num_ctx: env.ollamaNumCtx },
      }),
    });
    return resposta.ok;
  } catch {
    return false;
  }
}

module.exports = { chamarOllama, aquecerOllama };
