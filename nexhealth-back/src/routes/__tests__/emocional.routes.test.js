process.env.DB_NAME = process.env.DB_NAME_TEST || "nexhealth_test";

const request = require("supertest");

const { pool } = require("../../db/connection");
const { migrate } = require("../../db/migrate");
const app = require("../../app");

let token;

function autenticado(req) {
  return req.set("Authorization", `Bearer ${token}`);
}

beforeAll(async () => {
  await migrate();
  await pool.query(
    "TRUNCATE saude_emocional, tentativas_login, users RESTART IDENTITY CASCADE",
  );

  const registro = await request(app).post("/api/auth/register").send({
    name: "Dono dos Registros",
    email: "emocional@nexhealth.com",
    password: "SenhaForte1!",
  });
  token = registro.body.accessToken;
});

afterAll(async () => {
  await pool.end();
});

describe("POST /api/emocional", () => {
  test("cria um registro com dados válidos", async () => {
    const resposta = await autenticado(
      request(app).post("/api/emocional"),
    ).send({
      data: "2026-08-15",
      humor: 4,
      estresse: 2,
      nota: "Dia tranquilo",
    });

    expect(resposta.status).toBe(201);
    expect(resposta.body.data).toBe("2026-08-15");
    expect(resposta.body.humor).toBe(4);
    expect(resposta.body.nota).toBe("Dia tranquilo");
  });

  test("rejeita requisição sem token", async () => {
    const resposta = await request(app).post("/api/emocional").send({
      data: "2026-08-15",
      humor: 3,
    });

    expect(resposta.status).toBe(401);
  });

  test("rejeita humor fora do intervalo permitido", async () => {
    const resposta = await autenticado(
      request(app).post("/api/emocional"),
    ).send({
      data: "2026-08-15",
      humor: 9,
    });

    expect(resposta.status).toBe(400);
    expect(resposta.body.error).toBe("Dados inválidos.");
  });

  test("rejeita requisição sem o campo humor", async () => {
    const resposta = await autenticado(
      request(app).post("/api/emocional"),
    ).send({
      data: "2026-08-15",
    });

    expect(resposta.status).toBe(400);
  });
});

describe("GET /api/emocional", () => {
  test("lista os registros existentes", async () => {
    const resposta = await autenticado(request(app).get("/api/emocional"));

    expect(resposta.status).toBe(200);
    expect(Array.isArray(resposta.body)).toBe(true);
    expect(resposta.body.length).toBeGreaterThan(0);
  });
});

describe("PATCH /api/emocional/:id", () => {
  let registroId;

  beforeAll(async () => {
    const criado = await autenticado(
      request(app).post("/api/emocional"),
    ).send({
      data: "2026-08-16",
      humor: 3,
    });
    registroId = criado.body.id;
  });

  test("atualiza só o campo enviado, preservando o resto", async () => {
    const resposta = await autenticado(
      request(app).patch(`/api/emocional/${registroId}`),
    ).send({ nota: "Melhorou à tarde" });

    expect(resposta.status).toBe(200);
    expect(resposta.body.nota).toBe("Melhorou à tarde");
    expect(resposta.body.humor).toBe(3);
  });

  test("retorna 404 para um id que não existe", async () => {
    const resposta = await autenticado(
      request(app).patch("/api/emocional/999999"),
    ).send({ humor: 2 });

    expect(resposta.status).toBe(404);
  });
});

describe("DELETE /api/emocional/:id", () => {
  test("remove um registro existente", async () => {
    const criado = await autenticado(
      request(app).post("/api/emocional"),
    ).send({
      data: "2026-08-17",
      humor: 5,
    });

    const remocao = await autenticado(
      request(app).delete(`/api/emocional/${criado.body.id}`),
    );
    expect(remocao.status).toBe(204);

    const listagem = await autenticado(request(app).get("/api/emocional"));
    const aindaExiste = listagem.body.some((r) => r.id === criado.body.id);
    expect(aindaExiste).toBe(false);
  });
});
