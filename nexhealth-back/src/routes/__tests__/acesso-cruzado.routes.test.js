process.env.DB_NAME = process.env.DB_NAME_TEST || "nexhealth_test";

const request = require("supertest");
const { pool } = require("../../db/connection");
const { migrate } = require("../../db/migrate");
const app = require("../../app");
const { limiterSensivel } = require("../../middleware/rateLimiters");

const SENHA = "SenhaForte1!";
let tokenA;
let tokenB;

beforeAll(async () => {
  limiterSensivel.resetKey("::ffff:127.0.0.1");
  limiterSensivel.resetKey("::1");
  limiterSensivel.resetKey("127.0.0.1");
  await migrate();
  await pool.query(
    "TRUNCATE refresh_tokens, reset_senha_tokens, tentativas_login, users RESTART IDENTITY CASCADE",
  );

  const usuarioA = await request(app).post("/api/auth/register").send({
    name: "Usuário A",
    email: "acesso-a@nexhealth.com",
    password: SENHA,
  });
  tokenA = usuarioA.body.accessToken;

  const usuarioB = await request(app).post("/api/auth/register").send({
    name: "Usuário B",
    email: "acesso-b@nexhealth.com",
    password: SENHA,
  });
  tokenB = usuarioB.body.accessToken;

  const fisicaB = await request(app).post("/api/fisica").set("Authorization", `Bearer ${tokenB}`).send({
    data: "2026-10-01",
    peso_kg: 70,
  });
  expect(fisicaB.status).toBe(201);
  const alimentacaoB = await request(app).post("/api/alimentacao").set("Authorization", `Bearer ${tokenB}`).send({
    data: "2026-10-01",
    refeicao: "Almoço",
    descricao: "Refeição privada",
  });
  expect(alimentacaoB.status).toBe(201);
  const emocionalB = await request(app).post("/api/emocional").set("Authorization", `Bearer ${tokenB}`).send({
    data: "2026-10-01",
    humor: 4,
  });
  expect(emocionalB.status).toBe(201);
  const agendaB = await request(app).post("/api/agenda").set("Authorization", `Bearer ${tokenB}`).send({
    titulo: "Consulta privada",
    data_hora: "2026-11-10T10:00:00",
  });
  expect(agendaB.status).toBe(201);
});

afterAll(async () => {
  await pool.end();
});

describe("acesso cruzado REST", () => {
  test.each([
    ["física", "/api/fisica", { peso_kg: 60 }],
    ["alimentação", "/api/alimentacao", { descricao: "Alterado" }],
    ["emocional", "/api/emocional", { humor: 1 }],
    ["agenda", "/api/agenda", { titulo: "Alterado" }],
  ])("impede usuário A de alterar registro %s do usuário B", async (_nome, rota, payload) => {
    const listagem = await request(app)
      .get(rota)
      .set("Authorization", `Bearer ${tokenB}`);
    const id = listagem.body[0].id;
    const resposta = await request(app).patch(`${rota}/${id}`)
      .set("Authorization", `Bearer ${tokenA}`)
      .send(payload);
    expect(resposta.status).toBe(404);
  });

  test.each([
    ["física", "/api/fisica"],
    ["alimentação", "/api/alimentacao"],
    ["emocional", "/api/emocional"],
    ["agenda", "/api/agenda"],
  ])("impede usuário A de apagar registro %s do usuário B", async (_nome, rota) => {
    const listagem = await request(app)
      .get(rota)
      .set("Authorization", `Bearer ${tokenB}`);
    const id = listagem.body[0].id;
    const resposta = await request(app)
      .delete(`${rota}/${id}`)
      .set("Authorization", `Bearer ${tokenA}`);
    expect(resposta.status).toBe(404);
  });

  test("listagens de A não incluem dados de B", async () => {
    for (const rota of ["/api/fisica", "/api/alimentacao", "/api/emocional", "/api/agenda"]) {
      const resposta = await request(app)
        .get(rota)
        .set("Authorization", `Bearer ${tokenA}`);
      expect(resposta.status).toBe(200);
      expect(resposta.body).toEqual([]);
    }
  });

  test("exportação da conta não inclui dados de outro usuário", async () => {
    const resposta = await request(app)
      .get("/api/conta/dados")
      .set("Authorization", `Bearer ${tokenA}`);

    expect(resposta.status).toBe(200);
    expect(resposta.body.titular.email).toBe("acesso-a@nexhealth.com");
    expect(resposta.body.saudeFisica).toEqual([]);
    expect(resposta.body.saudeEmocional).toEqual([]);
    expect(resposta.body.agenda).toEqual([]);
  });
});
