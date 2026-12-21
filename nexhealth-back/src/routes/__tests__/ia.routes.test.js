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
    ).send({ mensagem: "como posso cuidar melhor da minha saúde?" });

    expect(resposta.status).toBe(200);
    expect(resposta.body.resposta).toBe("Oi! Como posso te ajudar hoje?");
    expect(resposta.body.acoes).toEqual([]);
    expect(chamadaOllama.mock.calls[0][0]).toContain(
      "/api/chat",
    );
  });

  test("responde a uma saudação simples sem chamar o Ollama e persiste a resposta", async () => {
    const chamadaOllama = jest.spyOn(global, "fetch");
    const resposta = await autenticado(
      request(app).post("/api/ia/mensagem"),
    ).send({ mensagem: "ola ola" });
    const mensagens = await autenticado(request(app).get("/api/ia/mensagens"));

    expect(resposta.status).toBe(200);
    expect(resposta.body.resposta).toMatch(/registrar ou consultar/);
    expect(resposta.body.acoes).toEqual([]);
    expect(chamadaOllama).not.toHaveBeenCalled();
    expect(mensagens.body.some((mensagem) => mensagem.conteudo === resposta.body.resposta)).toBe(true);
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

  test("não confirma sucesso quando uma ferramenta rejeita os dados", async () => {
    const chamadaOllama = jest
      .spyOn(global, "fetch")
      .mockResolvedValueOnce(
        respostaOllamaFuncao("criar_registro_emocional", {
          data: "2026-09-11",
          humor: 8,
        }),
      );

    const resposta = await autenticado(
      request(app).post("/api/ia/mensagem"),
    ).send({ mensagem: "registra meu humor como 8" });

    expect(resposta.status).toBe(200);
    expect(chamadaOllama).toHaveBeenCalledTimes(1);
    expect(resposta.body.resposta).toMatch(/Não consegui concluir/);
    expect(resposta.body.resposta).toMatch(/entre 1 e 5/);
    expect(resposta.body.resposta).not.toMatch(/registro criado/i);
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

  test("atualiza e remove um registro de saúde física do usuário pela IA", async () => {
    const criado = await autenticado(request(app).post("/api/fisica")).send({
      data: "2026-09-12",
      peso_kg: 68,
    });
    expect(criado.status).toBe(201);

    jest
      .spyOn(global, "fetch")
      .mockResolvedValueOnce(
        respostaOllamaFuncao("atualizar_registro_fisica", {
          id: criado.body.id,
          peso_kg: 67,
          sono_horas: 8,
        }),
      )
      .mockResolvedValueOnce(
        respostaOllamaFuncao("remover_registro_fisica", { id: criado.body.id }),
      );

    const atualizacao = await autenticado(request(app).post("/api/ia/mensagem")).send({
      mensagem: "atualiza meu peso para 67kg e sono para 8 horas",
    });

    expect(atualizacao.status).toBe(200);
    expect(atualizacao.body.acoes[0].resultado.peso_kg).toBe(67);
    expect(atualizacao.body.acoes[0].resultado.sono_horas).toBe(8);

    const remocao = await autenticado(request(app).post("/api/ia/mensagem")).send({
      mensagem: "remove esse registro de saúde física",
    });

    expect(remocao.status).toBe(200);
    expect(remocao.body.acoes[0].resultado).toEqual({ removido: true });

    const inexistente = await pool.query(
      "SELECT id FROM saude_fisica WHERE id = $1",
      [criado.body.id],
    );
    expect(inexistente.rows).toHaveLength(0);
  });

  test("atualiza e remove um registro de alimentação do usuário pela IA", async () => {
    const criado = await autenticado(request(app).post("/api/alimentacao")).send({
      data: "2026-09-13",
      refeicao: "Almoço",
      descricao: "Arroz e feijão",
    });
    expect(criado.status).toBe(201);

    jest
      .spyOn(global, "fetch")
      .mockResolvedValueOnce(
        respostaOllamaFuncao("atualizar_registro_alimentacao", {
          id: criado.body.id,
          refeicao: "Jantar",
          descricao: "Sopa e salada",
        }),
      )
      .mockResolvedValueOnce(
        respostaOllamaFuncao("remover_registro_alimentacao", { id: criado.body.id }),
      );

    const atualizacao = await autenticado(request(app).post("/api/ia/mensagem")).send({
      mensagem: "muda esse almoço para sopa no jantar",
    });

    expect(atualizacao.status).toBe(200);
    expect(atualizacao.body.acoes[0].resultado.refeicao).toBe("Jantar");
    expect(atualizacao.body.acoes[0].resultado.descricao).toBe("Sopa e salada");

    const remocao = await autenticado(request(app).post("/api/ia/mensagem")).send({
      mensagem: "remove esse registro de alimentação",
    });

    expect(remocao.status).toBe(200);
    expect(remocao.body.acoes[0].resultado).toEqual({ removido: true });

    const inexistente = await pool.query(
      "SELECT id FROM alimentacao WHERE id = $1",
      [criado.body.id],
    );
    expect(inexistente.rows).toHaveLength(0);
  });

  test("atualiza e remove um registro emocional do usuário pela IA", async () => {
    const criado = await autenticado(request(app).post("/api/emocional")).send({
      data: "2026-09-14",
      humor: 3,
      estresse: 4,
    });
    expect(criado.status).toBe(201);

    jest
      .spyOn(global, "fetch")
      .mockResolvedValueOnce(
        respostaOllamaFuncao("atualizar_registro_emocional", {
          id: criado.body.id,
          humor: 5,
          estresse: 2,
        }),
      )
      .mockResolvedValueOnce(
        respostaOllamaFuncao("remover_registro_emocional", { id: criado.body.id }),
      );

    const atualizacao = await autenticado(request(app).post("/api/ia/mensagem")).send({
      mensagem: "muda meu humor para ótimo e estresse para 2",
    });

    expect(atualizacao.status).toBe(200);
    expect(atualizacao.body.acoes[0].resultado.humor).toBe(5);
    expect(atualizacao.body.acoes[0].resultado.estresse).toBe(2);

    const remocao = await autenticado(request(app).post("/api/ia/mensagem")).send({
      mensagem: "remove esse registro emocional",
    });

    expect(remocao.status).toBe(200);
    expect(remocao.body.acoes[0].resultado).toEqual({ removido: true });

    const inexistente = await pool.query(
      "SELECT id FROM saude_emocional WHERE id = $1",
      [criado.body.id],
    );
    expect(inexistente.rows).toHaveLength(0);
  });

  test("atualiza e remove um agendamento do usuário pela IA", async () => {
    const criado = await autenticado(request(app).post("/api/agenda")).send({
      titulo: "Consulta",
      especialidade: "Clínica",
      data_hora: "2026-10-10T10:00:00",
      status: "agendado",
    });
    expect(criado.status).toBe(201);

    jest
      .spyOn(global, "fetch")
      .mockResolvedValueOnce(
        respostaOllamaFuncao("atualizar_agendamento", {
          id: criado.body.id,
          titulo: "Consulta cardiológica",
          especialidade: "Cardiologia",
          status: "confirmado",
        }),
      )
      .mockResolvedValueOnce(
        respostaOllamaFuncao("remover_agendamento", { id: criado.body.id }),
      );

    const atualizacao = await autenticado(request(app).post("/api/ia/mensagem")).send({
      mensagem: "confirma e atualiza minha consulta",
    });

    expect(atualizacao.status).toBe(200);
    expect(atualizacao.body.acoes[0].resultado.titulo).toBe("Consulta cardiológica");
    expect(atualizacao.body.acoes[0].resultado.especialidade).toBe("Cardiologia");
    expect(atualizacao.body.acoes[0].resultado.status).toBe("confirmado");

    const remocao = await autenticado(request(app).post("/api/ia/mensagem")).send({
      mensagem: "remove esse agendamento",
    });

    expect(remocao.status).toBe(200);
    expect(remocao.body.acoes[0].resultado).toEqual({ removido: true });

    const inexistente = await pool.query(
      "SELECT id FROM agenda WHERE id = $1",
      [criado.body.id],
    );
    expect(inexistente.rows).toHaveLength(0);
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

  test("interrompe a conversa com uma explicação quando a ferramenta falha", async () => {
    const espiao = jest.spyOn(global, "fetch").mockImplementation(() =>
      Promise.resolve(respostaOllamaFuncao("ferramenta_inexistente", {})),
    );

    const resposta = await autenticado(
      request(app).post("/api/ia/mensagem"),
    ).send({ mensagem: "lista tudo" });

    expect(resposta.status).toBe(200);
    expect(espiao).toHaveBeenCalledTimes(1);
    expect(resposta.body.resposta).toMatch(/Não consegui identificar uma ação válida/);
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
    ).send({ mensagem: "como posso cuidar melhor da minha saúde?" });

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

  test("não devolve respostas JSON antigas como se fossem texto da conversa", async () => {
    const usuario = await pool.query("SELECT id FROM users WHERE email = $1", [
      "ia@nexhealth.com",
    ]);
    await pool.query(
      "INSERT INTO ia_mensagens (user_id, role, conteudo) VALUES ($1, 'assistant', $2)",
      [usuario.rows[0].id, '{"status":"ok"}'],
    );

    const resposta = await autenticado(request(app).get("/api/ia/mensagens"));

    expect(resposta.status).toBe(200);
    expect(resposta.body.at(-1).conteudo).toMatch(
      /Não consegui organizar uma resposta clara/,
    );
    expect(JSON.stringify(resposta.body)).not.toContain('"status":"ok"');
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

function respostaOllamaStream(trechos) {
  const bytes = new TextEncoder().encode(
    trechos.map((content) => JSON.stringify({ message: { role: "assistant", content }, done: false })).join("\n") + "\n",
  );
  return {
    ok: true,
    status: 200,
    body: new ReadableStream({
      start(controlador) {
        controlador.enqueue(bytes);
        controlador.close();
      },
    }),
  };
}

function lerEventos(texto) {
  return String(texto)
    .split("\n\n")
    .filter(Boolean)
    .map((bloco) => {
      const [linhaEvento, linhaDados] = bloco.split("\n");
      return { evento: linhaEvento.replace("event: ", ""), dados: JSON.parse(linhaDados.replace("data: ", "")) };
    });
}

function postarStream(mensagem, tokenDeAcesso = token) {
  return request(app)
    .post("/api/ia/mensagem/stream")
    .set("Authorization", `Bearer ${tokenDeAcesso}`)
    .buffer(true)
    .parse((res, callback) => {
      let dados = "";
      res.on("data", (pedaco) => (dados += pedaco));
      res.on("end", () => callback(null, dados));
    })
    .send({ mensagem });
}

describe("POST /api/ia/mensagem/stream", () => {
  test("exige autenticação", async () => {
    const resposta = await request(app).post("/api/ia/mensagem/stream").send({ mensagem: "oi" });
    expect(resposta.status).toBe(401);
  });

  test("rejeita mensagem vazia antes de abrir o stream", async () => {
    const resposta = await request(app)
      .post("/api/ia/mensagem/stream")
      .set("Authorization", `Bearer ${token}`)
      .send({ mensagem: "" });
    expect(resposta.status).toBe(400);
  });

  test("transmite os tokens, fecha com o evento fim e persiste a resposta", async () => {
    jest.spyOn(global, "fetch").mockResolvedValueOnce(respostaOllamaStream(["Beber água ", "ajuda ", "muito."]));

    const resposta = await postarStream("por que beber água é importante?");
    const eventos = lerEventos(resposta.body);
    const tokens = eventos.filter((e) => e.evento === "token").map((e) => e.dados.texto);
    const fim = eventos.find((e) => e.evento === "fim");

    expect(resposta.status).toBe(200);
    expect(resposta.headers["content-type"]).toMatch(/text\/event-stream/);
    expect(tokens.join("")).toBe("Beber água ajuda muito.");
    expect(fim.dados.resposta).toBe("Beber água ajuda muito.");
    expect(fim.dados.modoLocal).toBe(true);

    const mensagens = await autenticado(request(app).get("/api/ia/mensagens"));
    expect(mensagens.body.some((m) => m.conteudo === "Beber água ajuda muito.")).toBe(true);
  });

  test("responde a saudação na hora, sem chamar o Ollama", async () => {
    const chamadaOllama = jest.spyOn(global, "fetch");

    const resposta = await postarStream("oi");
    const eventos = lerEventos(resposta.body);

    expect(chamadaOllama).not.toHaveBeenCalled();
    expect(eventos.map((e) => e.evento)).toEqual(["token", "fim"]);
  });

  test("avisa com o evento erro quando o Ollama está fora do ar", async () => {
    jest.spyOn(global, "fetch").mockRejectedValueOnce(new Error("connect ECONNREFUSED"));

    const resposta = await postarStream("como posso dormir melhor?");
    const eventos = lerEventos(resposta.body);
    const erro = eventos.find((e) => e.evento === "erro");

    expect(erro.dados.error).toMatch(/Ollama/);
    expect(eventos.some((e) => e.evento === "fim")).toBe(false);
  });
});
