const { FERRAMENTAS, construirInstrucaoSistema } = require("../src/controllers/ia.controller");
const { chamarOllama } = require("../src/services/ollama.service");
const {
  selecionarFerramentas,
  construirInstrucaoCompacta,
} = require("../src/services/assistenteLocal");
const { pool } = require("../src/db/connection");

const MENSAGENS = [
  "oi, tudo bem?",
  "como foi meu sono essa semana?",
  "registra que bebi 2 litros de água hoje",
];

async function executarFerramenta(nome) {
  return nome.startsWith("listar_") ? [] : { ok: true };
}

async function medir(rotulo, mensagem, otimizado) {
  const historico = [{ role: "user", parts: [{ text: mensagem }] }];
  const tools = otimizado ? selecionarFerramentas(FERRAMENTAS, mensagem, []) : FERRAMENTAS;
  const systemInstruction = otimizado ? construirInstrucaoCompacta("Teste") : construirInstrucaoSistema("Teste");
  const inicio = Date.now();
  const resultado = await chamarOllama({ systemInstruction, historico, tools, executarFerramenta });
  return {
    modo: rotulo,
    mensagem,
    funcoes: tools.length,
    caracteres: systemInstruction.length + JSON.stringify(tools).length,
    ms: Date.now() - inicio,
    acoes: resultado.acoes.length,
  };
}

async function main() {
  const linhas = [];
  await medir("aquecimento", "oi", true);
  for (const mensagem of MENSAGENS) {
    linhas.push(await medir("completo", mensagem, false));
    linhas.push(await medir("otimizado", mensagem, true));
  }
  console.table(linhas);
  await pool.end();
}

main().catch(async (erro) => {
  console.error("Falha no benchmark:", erro.message);
  await pool.end();
  process.exit(1);
});
