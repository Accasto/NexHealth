process.env.DB_NAME = process.env.DB_NAME_TEST || "nexhealth_test";

const request = require("supertest");

const { pool } = require("../../db/connection");
const { migrate } = require("../../db/migrate");
const app = require("../../app");
const { criarFisica } = require("../../services/ferramentasIA");

let token;

function autenticado(req) {
  return req.set("Authorization", `Bearer ${token}`);
}

beforeAll(async () => {
  await migrate();
  await pool.query(
    "TRUNCATE saude_fisica, tentativas_login, users RESTART IDENTITY CASCADE",
  );

  const registro = await request(app).post("/api/auth/register").send({
    name: "Dono dos Registros",
    email: "fisica@nexhealth.com",
    password: "SenhaForte1!",
  });
  token = registro.body.accessToken;
});

afterAll(async () => {
  await pool.end();
});

describe("POST /api/fisica", () => {
  test("cria um registro com dados válidos", async () => {
    const resposta = await autenticado(request(app).post("/api/fisica")).send({
      data: "2026-08-15",
      sono_horas: 7.5,
      agua_litros: 1.8,
      exercicio_tipo: "Corrida",
      exercicio_min: 25,
    });

    expect(resposta.status).toBe(201);
    expect(resposta.body.data).toBe("2026-08-15");
    expect(Number(resposta.body.sono_horas)).toBe(7.5);
    expect(resposta.body.exercicio_tipo).toBe("Corrida");
  });

  test("rejeita requisição sem token", async () => {
    const resposta = await request(app).post("/api/fisica").send({
      data: "2026-08-15",
      sono_horas: 7,
    });

    expect(resposta.status).toBe(401);
  });

  test("rejeita sono_horas fora do intervalo permitido", async () => {
    const resposta = await autenticado(request(app).post("/api/fisica")).send({
      data: "2026-08-15",
      sono_horas: 30,
    });

    expect(resposta.status).toBe(400);
    expect(resposta.body.error).toBe("Dados inválidos.");
  });

  test("rejeita requisição sem o campo data", async () => {
    const resposta = await autenticado(request(app).post("/api/fisica")).send({
      sono_horas: 7,
    });

    expect(resposta.status).toBe(400);
  });
});

describe("GET /api/fisica", () => {
  test("lista os registros existentes", async () => {
    const resposta = await autenticado(request(app).get("/api/fisica"));

    expect(resposta.status).toBe(200);
    expect(Array.isArray(resposta.body)).toBe(true);
    expect(resposta.body.length).toBeGreaterThan(0);
  });
});

describe("PATCH /api/fisica/:id", () => {
  let registroId;

  beforeAll(async () => {
    const criado = await autenticado(request(app).post("/api/fisica")).send({
      data: "2026-08-16",
      sono_horas: 6,
      agua_litros: 1,
    });
    registroId = criado.body.id;
  });

  test("atualiza só o campo enviado, preservando o resto", async () => {
    const resposta = await autenticado(
      request(app).patch(`/api/fisica/${registroId}`),
    ).send({ agua_litros: 2.5 });

    expect(resposta.status).toBe(200);
    expect(Number(resposta.body.agua_litros)).toBe(2.5);
    expect(Number(resposta.body.sono_horas)).toBe(6);
  });

  test("retorna 404 para um id que não existe", async () => {
    const resposta = await autenticado(
      request(app).patch("/api/fisica/999999"),
    ).send({ agua_litros: 1 });

    expect(resposta.status).toBe(404);
  });
});

describe("limites equivalentes da API e da ferramenta do assistente", () => {
  test.each([
    ["agua_litros", 20, 20.1],
    ["peso_kg", 400, 400.1],
    ["sono_horas", 24, 24.1],
    ["exercicio_min", 1440, 1441],
    ["exercicio_tipo", "t".repeat(60), "t".repeat(61)],
    ["observacoes", "o".repeat(500), "o".repeat(501)],
  ])("aplica o mesmo limite de %s", async (campo, limite, acimaDoLimite) => {
    const usuario = await pool.query("SELECT id FROM users WHERE email = $1", [
      "fisica@nexhealth.com",
    ]);
    const userId = usuario.rows[0].id;
    const dadosValidos = { data: "2026-08-20", [campo]: limite };

    const respostaApi = await autenticado(request(app).post("/api/fisica")).send(dadosValidos);
    const respostaAssistente = await criarFisica(userId, dadosValidos);

    expect(respostaApi.status).toBe(201);
    expect(respostaAssistente).not.toHaveProperty("erro");

    const dadosInvalidos = { data: "2026-08-21", [campo]: acimaDoLimite };
    const respostaApiInvalida = await autenticado(request(app).post("/api/fisica")).send(dadosInvalidos);
    const respostaAssistenteInvalida = await criarFisica(userId, dadosInvalidos);

    expect(respostaApiInvalida.status).toBe(400);
    expect(respostaAssistenteInvalida).toHaveProperty("erro");
  });
});

describe("DELETE /api/fisica/:id", () => {
  test("remove um registro existente", async () => {
    const criado = await autenticado(request(app).post("/api/fisica")).send({
      data: "2026-08-17",
      sono_horas: 8,
    });

    const remocao = await autenticado(
      request(app).delete(`/api/fisica/${criado.body.id}`),
    );
    expect(remocao.status).toBe(204);

    const listagem = await autenticado(request(app).get("/api/fisica"));
    const aindaExiste = listagem.body.some((r) => r.id === criado.body.id);
    expect(aindaExiste).toBe(false);
  });
});
