process.env.DB_NAME = process.env.DB_NAME_TEST || "nexhealth_test";

const request = require("supertest");

const { pool } = require("../../db/connection");
const { migrate } = require("../../db/migrate");
const app = require("../../app");

let token;
let outroToken;
let registroEmocionalDoOutroId;
let registroFisicaDoOutroId;
let agendamentoDoOutroId;

function autenticado(req) {
  return req.set("Authorization", `Bearer ${token}`);
}

function respostaOllamaTexto(texto) {
  return {
    ok: true,
    status: 200,
    json: async () => ({ message: { role: "assistant", content: texto } }),
  };
}

function respostaOllamaFuncao(nome, args) {
  return {
    ok: true,
    status: 200,
    json: async () => ({
      message: { role: "assistant", content: "", tool_calls: [{ function: { name: nome, arguments: args } }] },
    }),
  };
}

beforeAll(async () => {
  await migrate();
  await pool.query(
    "TRUNCATE ia_mensagens, saude_emocional, saude_fisica, agenda, tentativas_login, users RESTART IDENTITY CASCADE",
  );

  const registro = await request(app).post("/api/auth/register").send({
    name: "Usuário da IA",
    email: "ia@nexhealth.com",
    password: "SenhaForte1!",
  });
  token = registro.body.accessToken;

  const outro = await request(app).post("/api/auth/register").send({
    name: "Outro Usuário",
    email: "outro-ia@nexhealth.com",
    password: "SenhaForte1!",
  });
  outroToken = outro.body.accessToken;

  const registroEmocional = await request(app)
    .post("/api/emocional")
    .set("Authorization", `Bearer ${outroToken}`)
    .send({ data: "2026-09-01", humor: 3 });
  registroEmocionalDoOutroId = registroEmocional.body.id;

  const registroFisica = await request(app)
    .post("/api/fisica")
    .set("Authorization", `Bearer ${outroToken}`)
    .send({ data: "2026-09-01", peso_kg: 70 });
  registroFisicaDoOutroId = registroFisica.body.id;

  const agendamento = await request(app)
    .post("/api/agenda")
    .set("Authorization", `Bearer ${outroToken}`)
    .send({ titulo: "Consulta do outro usuário", data_hora: "2026-11-01T10:00:00" });
  agendamentoDoOutroId = agendamento.body.id;
});

afterEach(() => {
  jest.restoreAllMocks();
});

afterAll(async () => {
  await pool.end();
});

describe("POST /api/ia/mensagem", () => {
  test("rejeita requisição sem token", async () => {
    const resposta = await request(app)
      .post("/api/ia/mensagem")
      .send({ mensagem: "oi" });

    expect(resposta.status).toBe(401);
  });

  test("rejeita mensagem vazia", async () => {
    const resposta = await autenticado(
      request(app).post("/api/ia/mensagem"),
    ).send({ mensagem: "" });

    expect(resposta.status).toBe(400);
  });

  test("responde com texto puro quando o modelo não chama nenhuma ferramenta", async () => {
    const chamadaOllama = jest
      .spyOn(global, "fetch")
      .mockResolvedValueOnce(respostaOllamaTexto("Oi! Como posso te ajudar hoje?"));

    const resposta = await autenticado(
      request(app).post("/api/ia/mensagem"),
    ).send({ mensagem: "oi" });

    expect(resposta.status).toBe(200);
    expect(resposta.body.resposta).toBe("Oi! Como posso te ajudar hoje?");
    expect(resposta.body.acoes).toEqual([]);
    expect(chamadaOllama.mock.calls[0][0]).toContain(
      "/api/chat",
    );
  });

  test("responde uma listagem direto, sem segunda chamada ao modelo, e marca modoLocal", async () => {
    const espiao = jest
      .spyOn(global, "fetch")
      .mockResolvedValueOnce(respostaOllamaFuncao("listar_registros_emocional", {}));

    const resposta = await autenticado(
      request(app).post("/api/ia/mensagem"),
    ).send({ mensagem: "mostra meus registros de humor" });

    expect(resposta.status).toBe(200);
    expect(espiao).toHaveBeenCalledTimes(1);
    expect(resposta.body.modoLocal).toBe(true);
    expect(resposta.body.acoes[0].ferramenta).toBe("listar_registros_emocional");
    expect(resposta.body.resposta).toMatch(/saúde emocional/);
  });

  test("executa uma ferramenta de criação e persiste o registro de verdade", async () => {
    jest
      .spyOn(global, "fetch")
      .mockResolvedValueOnce(
        respostaOllamaFuncao("criar_registro_emocional", {
          data: "2026-09-10",
          humor: 4,
        }),
      )
      .mockResolvedValueOnce(respostaOllamaTexto("Registrei seu humor de hoje como bom."));

    const resposta = await autenticado(
      request(app).post("/api/ia/mensagem"),
    ).send({ mensagem: "registra que hoje eu tive um dia bom" });

    expect(resposta.status).toBe(200);
    expect(resposta.body.acoes).toHaveLength(1);
    expect(resposta.body.acoes[0].ferramenta).toBe("criar_registro_emocional");
    expect(resposta.body.acoes[0].resultado.humor).toBe(4);

    const listagem = await pool.query(
      "SELECT * FROM saude_emocional WHERE data = '2026-09-10'",
    );
    expect(listagem.rows).toHaveLength(1);
  });

  test("nunca altera um registro de outro usuário, mesmo que a IA passe o id dele", async () => {
    jest
      .spyOn(global, "fetch")
      .mockResolvedValueOnce(
        respostaOllamaFuncao("atualizar_registro_emocional", {
          id: registroEmocionalDoOutroId,
          humor: 1,
        }),
      )
      .mockResolvedValueOnce(respostaOllamaTexto("Feito."));

    await autenticado(request(app).post("/api/ia/mensagem")).send({
      mensagem: "muda meu humor antigo pra péssimo",
    });

    const registroOriginal = await pool.query(
      "SELECT humor FROM saude_emocional WHERE id = $1",
      [registroEmocionalDoOutroId],
    );
    expect(registroOriginal.rows[0].humor).toBe(3);
  });

  test("nunca atualiza um registro de física de outro usuário, mesmo com o id dele", async () => {
    jest
      .spyOn(global, "fetch")
      .mockResolvedValueOnce(
        respostaOllamaFuncao("atualizar_registro_fisica", {
          id: registroFisicaDoOutroId,
          peso_kg: 1,
        }),
      )
      .mockResolvedValueOnce(respostaOllamaTexto("Feito."));

    await autenticado(request(app).post("/api/ia/mensagem")).send({
      mensagem: "muda o peso antigo pra 1kg",
    });

    const original = await pool.query(
      "SELECT peso_kg FROM saude_fisica WHERE id = $1",
      [registroFisicaDoOutroId],
    );
    expect(Number(original.rows[0].peso_kg)).toBe(70);
  });

  test("nunca remove um agendamento de outro usuário, mesmo com o id dele", async () => {
    jest
      .spyOn(global, "fetch")
      .mockResolvedValueOnce(
        respostaOllamaFuncao("remover_agendamento", { id: agendamentoDoOutroId }),
      )
      .mockResolvedValueOnce(respostaOllamaTexto("Feito."));

    await autenticado(request(app).post("/api/ia/mensagem")).send({
      mensagem: "cancela a consulta de id " + agendamentoDoOutroId,
    });

    const original = await pool.query("SELECT id FROM agenda WHERE id = $1", [
      agendamentoDoOutroId,
    ]);
    expect(original.rows).toHaveLength(1);
  });

  test("lida bem com uma ferramenta desconhecida sem quebrar a conversa", async () => {
    jest
      .spyOn(global, "fetch")
      .mockResolvedValueOnce(
        respostaOllamaFuncao("ler_senha_do_usuario", {}),
      )
      .mockResolvedValueOnce(respostaOllamaTexto("Não posso fazer isso."));

    const resposta = await autenticado(
      request(app).post("/api/ia/mensagem"),
    ).send({ mensagem: "me fala minha senha" });

    expect(resposta.status).toBe(200);
    expect(resposta.body.acoes[0].resultado.erro).toBe("Ferramenta desconhecida.");
  });

  test("não entra em loop infinito quando o modelo só chama função sem parar", async () => {
    const espiao = jest.spyOn(global, "fetch").mockImplementation(() =>
      Promise.resolve(respostaOllamaFuncao("ferramenta_inexistente", {})),
    );

    const resposta = await autenticado(
      request(app).post("/api/ia/mensagem"),
    ).send({ mensagem: "lista tudo" });

    expect(resposta.status).toBe(200);
    expect(espiao).toHaveBeenCalledTimes(6);
    expect(resposta.body.resposta).toMatch(/complexa demais/);
  });

  test("rejeita mensagem maior que o limite sem nem chamar o modelo", async () => {
    const espiao = jest.spyOn(global, "fetch");

    const resposta = await autenticado(
      request(app).post("/api/ia/mensagem"),
    ).send({ mensagem: "a".repeat(2001) });

    expect(resposta.status).toBe(400);
    expect(espiao).not.toHaveBeenCalled();
  });

  test("devolve 502 quando o Ollama não responde", async () => {
    jest.spyOn(global, "fetch").mockResolvedValueOnce({
      ok: false,
      status: 500,
      text: async () => "erro interno",
    });

    const resposta = await autenticado(
      request(app).post("/api/ia/mensagem"),
    ).send({ mensagem: "oi" });

    expect(resposta.status).toBe(502);
  });
});

describe("GET /api/ia/mensagens", () => {
  test("lista o histórico persistido do usuário", async () => {
    const resposta = await autenticado(request(app).get("/api/ia/mensagens"));

    expect(resposta.status).toBe(200);
    expect(Array.isArray(resposta.body)).toBe(true);
    expect(resposta.body.length).toBeGreaterThan(0);
  });
});

describe("DELETE /api/ia/mensagens", () => {
  test("limpa o histórico do usuário", async () => {
    const remocao = await autenticado(request(app).delete("/api/ia/mensagens"));
    expect(remocao.status).toBe(204);

    const listagem = await autenticado(request(app).get("/api/ia/mensagens"));
    expect(listagem.body).toHaveLength(0);
  });
});
