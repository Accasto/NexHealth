const env = require("../config/env");

const ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/models";
const MAX_ITERACOES = 6;

async function gerarConteudo(modelo, apiKey, payload) {
  return fetch(`${ENDPOINT}/${modelo}:generateContent?key=${apiKey}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    signal: AbortSignal.timeout(env.geminiTimeoutMs),
    body: JSON.stringify(payload),
  });
}

async function chamarGemini({ apiKey, systemInstruction, historico, tools, executarFerramenta }) {
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY não configurada no servidor.");
  }

  const contents = [...historico];
  const acoes = [];
  let modelo = env.geminiModel;

  for (let iteracao = 0; iteracao < MAX_ITERACOES; iteracao++) {
    const payload = {
      contents,
      systemInstruction: { parts: [{ text: systemInstruction }] },
      tools: tools.length > 0 ? [{ functionDeclarations: tools }] : undefined,
      generationConfig: { temperature: 0.4, maxOutputTokens: 1024 },
    };
    let resposta = await gerarConteudo(modelo, apiKey, payload);

    if (resposta.status === 503 && modelo !== env.geminiFallbackModel) {
      console.warn(`Gemini ${modelo} indisponível (503); tentando ${env.geminiFallbackModel}.`);
      modelo = env.geminiFallbackModel;
      resposta = await gerarConteudo(modelo, apiKey, payload);
    }

    if (!resposta.ok) {
      const textoErro = await resposta.text().catch(() => "");
      throw new Error(`Gemini respondeu ${resposta.status}: ${textoErro.slice(0, 300)}`);
    }

    const dados = await resposta.json();
    const candidato = dados.candidates?.[0];
    const partes = candidato?.content?.parts || [];
    const chamadasFuncao = partes.filter((parte) => parte.functionCall);

    if (chamadasFuncao.length === 0) {
      const texto = partes
        .map((parte) => parte.text || "")
        .join("")
        .trim();
      return {
        texto: texto || "Não consegui gerar uma resposta agora, tenta de novo em instantes.",
        acoes,
      };
    }

    contents.push({ role: "model", parts: partes });

    const partesResposta = [];
    for (const parte of chamadasFuncao) {
      const { name, args } = parte.functionCall;
      let resultado;
      try {
        resultado = await executarFerramenta(name, args || {});
      } catch (erroExecucao) {
        resultado = { erro: erroExecucao.message || "Falha ao executar a ação." };
      }
      acoes.push({ ferramenta: name, args: args || {}, resultado });
      partesResposta.push({ functionResponse: { name, response: resultado } });
    }
    contents.push({ role: "user", parts: partesResposta });
  }

  return {
    texto: "Essa tarefa ficou complexa demais em uma única mensagem, tenta pedir de um jeito mais direto.",
    acoes,
  };
}

module.exports = { chamarGemini };
