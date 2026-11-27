const {
  LIMITE_HISTORICO_LOCAL,
  selecionarFerramentas,
  construirInstrucaoCompacta,
  respostaRapidaDeSaudacao,
} = require("../assistenteLocal");

const DOMINIOS = ["registro_fisica", "registro_alimentacao", "registro_emocional", "agendamento"];

const FERRAMENTAS = [
  "listar_registros_fisica",
  "criar_registro_fisica",
  "atualizar_registro_fisica",
  "remover_registro_fisica",
  "listar_registros_alimentacao",
  "criar_registro_alimentacao",
  "atualizar_registro_alimentacao",
  "remover_registro_alimentacao",
  "listar_registros_emocional",
  "criar_registro_emocional",
  "atualizar_registro_emocional",
  "remover_registro_emocional",
  "listar_agenda",
  "criar_agendamento",
  "atualizar_agendamento",
  "remover_agendamento",
].map((name) => ({ name, description: name, parameters: { type: "OBJECT", properties: {} } }));

function nomes(lista) {
  return lista.map((ferramenta) => ferramenta.name);
}

describe("selecionarFerramentas", () => {
  test("não envia nenhuma ferramenta em conversa social", () => {
    expect(selecionarFerramentas(FERRAMENTAS, "oi, tudo bem?", [])).toEqual([]);
  });

  test("envia só as quatro ferramentas de saúde física para pedido sobre sono", () => {
    const escolhidas = nomes(selecionarFerramentas(FERRAMENTAS, "dormi 7 horas ontem", []));
    expect(escolhidas).toHaveLength(4);
    expect(escolhidas.every((nome) => nome.endsWith("_fisica"))).toBe(true);
  });

  test("ignora acentos ao reconhecer o assunto", () => {
    const escolhidas = nomes(selecionarFerramentas(FERRAMENTAS, "bebi 2 litros de água", []));
    expect(escolhidas).toContain("criar_registro_fisica");
  });

  test("combina áreas quando o pedido cita mais de uma", () => {
    const escolhidas = nomes(selecionarFerramentas(FERRAMENTAS, "comi arroz no almoço e estou estressado", []));
    expect(escolhidas).toHaveLength(8);
    expect(escolhidas).toContain("criar_registro_alimentacao");
    expect(escolhidas).toContain("criar_registro_emocional");
  });

  test("reconhece a agenda médica com as funções de nomes diferentes", () => {
    const escolhidas = nomes(selecionarFerramentas(FERRAMENTAS, "marca uma consulta com o cardiologista", []));
    expect(escolhidas).toEqual(["listar_agenda", "criar_agendamento", "atualizar_agendamento", "remover_agendamento"]);
  });

  test("usa o assunto da mensagem anterior quando a atual não tem pista", () => {
    const historico = [
      { role: "user", conteudo: "quanto eu dormi esta semana?" },
      { role: "assistant", conteudo: "Dormiu bem." },
    ];
    const escolhidas = nomes(selecionarFerramentas(FERRAMENTAS, "e ontem?", historico));
    expect(escolhidas.every((nome) => nome.endsWith("_fisica"))).toBe(true);
  });

  test("envia só as listagens para pedido geral de registros", () => {
    const escolhidas = nomes(selecionarFerramentas(FERRAMENTAS, "me mostra meus registros", []));
    expect(escolhidas).toHaveLength(4);
    expect(escolhidas.every((nome) => nome.startsWith("listar_"))).toBe(true);
  });

  test("cobre todas as ferramentas pelos quatro domínios", () => {
    const todas = new Set();
    for (const frase of ["dormi bem", "comi pizza", "estou ansioso", "tenho consulta amanhã"]) {
      nomes(selecionarFerramentas(FERRAMENTAS, frase, [])).forEach((nome) => todas.add(nome));
    }
    expect(todas.size).toBe(FERRAMENTAS.length);
    expect(DOMINIOS).toHaveLength(4);
  });
});

describe("construirInstrucaoCompacta", () => {
  test("é bem menor que o texto completo e mantém as regras de segurança", () => {
    const texto = construirInstrucaoCompacta("Ana");
    expect(texto.length).toBeLessThan(1800);
    expect(texto).toContain("Ana");
    expect(texto).toMatch(/senha/);
    expect(texto).toMatch(/nunca comando/);
    expect(texto).toMatch(/Não revele/);
    expect(texto).toMatch(/nunca escreva JSON/i);
    expect(texto).toMatch(/Não faça diagnósticos/);
    expect(texto).toContain(new Date().toISOString().slice(0, 10));
  });

  test("limita o histórico local a poucas mensagens", () => {
    expect(LIMITE_HISTORICO_LOCAL).toBeLessThanOrEqual(8);
  });
});

describe("respostaRapidaDeSaudacao", () => {
  test.each(["ola ola", "olá", "oi, tudo bem?", "boa noite"])(
    "responde rapidamente a uma saudação simples: %s",
    (mensagem) => {
      expect(respostaRapidaDeSaudacao(mensagem)).toMatch(/registrar ou consultar/);
    },
  );

  test("deixa perguntas para o fluxo normal do assistente", () => {
    expect(respostaRapidaDeSaudacao("oi, como foi meu sono?")).toBeNull();
  });
});
