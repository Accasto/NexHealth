const { FERRAMENTAS, respostaDiretaDasAcoes } = require("../src/controllers/ia.controller");
const { chamarOllama } = require("../src/services/ollama.service");
const { selecionarFerramentas, construirInstrucaoCompacta } = require("../src/services/assistenteLocal");
const { pool } = require("../src/db/connection");

const MENSAGENS = [
  "oi, tudo bem?",
  "como foi meu sono essa semana?",
  "registra que bebi 2 litros de água hoje",
];

async function executarFerramenta(nome) {
  return nome.startsWith("listar_") ? [] : { ok: true };
}

async function medir(mensagem) {
  const tools = selecionarFerramentas(FERRAMENTAS, mensagem, []);
  const inicio = Date.now();
  const resultado = await chamarOllama({
    systemInstruction: construirInstrucaoCompacta("Teste"),
    historico: [{ role: "user", content: mensagem }],
    tools,
    executarFerramenta,
    respostaDireta: respostaDiretaDasAcoes,
  });
  return { mensagem, funcoes: tools.length, acoes: resultado.acoes.length, ms: Date.now() - inicio };
}

async function main() {
  await medir("oi");
  const linhas = [];
  for (const mensagem of MENSAGENS) linhas.push(await medir(mensagem));
  console.table(linhas);
  await pool.end();
}

main().catch(async (erro) => {
  console.error("Falha no benchmark:", erro.message);
  await pool.end();
  process.exit(1);
});
