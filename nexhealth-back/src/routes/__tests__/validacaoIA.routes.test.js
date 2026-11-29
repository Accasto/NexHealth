process.env.DB_NAME = process.env.DB_NAME_TEST || "nexhealth_test";

const request = require("supertest");
const { pool } = require("../../db/connection");
const { migrate } = require("../../db/migrate");
const app = require("../../app");
const {
  criarAlimentacao,
  criarAgenda,
  criarEmocional,
} = require("../../services/ferramentasIA");

let token;
let userId;

async function verificarParidade(rota, criarFerramenta, valido, invalido) {
  const respostaApiValida = await request(app)
    .post(`/api/${rota}`)
    .set("Authorization", `Bearer ${token}`)
    .send(valido);
  const respostaFerramentaValida = await criarFerramenta(userId, valido);

  expect(respostaApiValida.status).toBe(201);
  expect(respostaFerramentaValida).not.toHaveProperty("erro");

  const respostaApiInvalida = await request(app)
    .post(`/api/${rota}`)
    .set("Authorization", `Bearer ${token}`)
    .send(invalido);
  const respostaFerramentaInvalida = await criarFerramenta(userId, invalido);

  expect(respostaApiInvalida.status).toBe(400);
  expect(respostaFerramentaInvalida).toHaveProperty("erro");
}

beforeAll(async () => {
  await migrate();
  await pool.query(
    "TRUNCATE alimentacao, saude_emocional, agenda, tentativas_login, users RESTART IDENTITY CASCADE",
  );
  const registro = await request(app).post("/api/auth/register").send({
    name: "Teste de paridade",
    email: "paridade@nexhealth.test",
    password: "SenhaForte1!",
  });
  token = registro.body.accessToken;
  userId = registro.body.user.id;
});

afterAll(async () => {
  await pool.end();
});

test("API e assistente aceitam os mesmos limites de saúde emocional", async () => {
  await verificarParidade(
    "emocional",
    criarEmocional,
    {
      data: "2026-11-28",
      humor: 5,
      estresse: 5,
      nota: "n".repeat(500),
    },
    {
      data: "2026-11-28",
      humor: 6,
      estresse: 5,
    },
  );
});

test("API e assistente aceitam a mesma extensão de descrição alimentar", async () => {
  await verificarParidade(
    "alimentacao",
    criarAlimentacao,
    {
      data: "2026-11-28",
      refeicao: "Almoço",
      descricao: "a".repeat(1000),
    },
    {
      data: "2026-11-28",
      refeicao: "Almoço",
      descricao: "a".repeat(1001),
    },
  );
});

test("API e assistente aceitam os mesmos limites de agenda", async () => {
  await verificarParidade(
    "agenda",
    criarAgenda,
    {
      titulo: "t".repeat(150),
      especialidade: "e".repeat(100),
      data_hora: "2026-12-01T10:00:00",
      local: "l".repeat(150),
      observacoes: "o".repeat(1000),
    },
    {
      titulo: "t".repeat(151),
      data_hora: "2026-12-01T10:00:00",
    },
  );
});
