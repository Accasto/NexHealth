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
    "TRUNCATE agenda, tentativas_login, users RESTART IDENTITY CASCADE",
  );

  const registro = await request(app).post("/api/auth/register").send({
    name: "Dono da Agenda",
    email: "agenda@nexhealth.com",
    password: "SenhaForte1!",
  });
  token = registro.body.accessToken;
});

afterAll(async () => {
  await pool.end();
});

describe("POST /api/agenda", () => {
  test("cria um agendamento com dados válidos", async () => {
    const resposta = await autenticado(request(app).post("/api/agenda")).send({
      titulo: "Consulta cardiologista",
      especialidade: "Cardiologia",
      data_hora: "2026-11-10T14:30:00",
      local: "Hospital Santa Vida",
    });

    expect(resposta.status).toBe(201);
    expect(resposta.body.titulo).toBe("Consulta cardiologista");
    expect(resposta.body.status).toBe("agendado");
  });

  test("rejeita requisição sem token", async () => {
    const resposta = await request(app).post("/api/agenda").send({
      titulo: "Consulta",
      data_hora: "2026-11-10T14:30:00",
    });

    expect(resposta.status).toBe(401);
  });

  test("rejeita sem titulo", async () => {
    const resposta = await autenticado(request(app).post("/api/agenda")).send({
      data_hora: "2026-11-10T14:30:00",
    });

    expect(resposta.status).toBe(400);
  });

  test("rejeita status inválido", async () => {
    const resposta = await autenticado(request(app).post("/api/agenda")).send({
      titulo: "Consulta",
      data_hora: "2026-11-10T14:30:00",
      status: "inexistente",
    });

    expect(resposta.status).toBe(400);
  });
});

describe("GET /api/agenda", () => {
  test("lista os agendamentos existentes", async () => {
    const resposta = await autenticado(request(app).get("/api/agenda"));

    expect(resposta.status).toBe(200);
    expect(Array.isArray(resposta.body)).toBe(true);
    expect(resposta.body.length).toBeGreaterThan(0);
  });
});

describe("PATCH /api/agenda/:id", () => {
  let agendamentoId;

  beforeAll(async () => {
    const criado = await autenticado(request(app).post("/api/agenda")).send({
      titulo: "Retorno clínico geral",
      data_hora: "2026-11-15T09:00:00",
    });
    agendamentoId = criado.body.id;
  });

  test("atualiza só o campo enviado, preservando o resto", async () => {
    const resposta = await autenticado(
      request(app).patch(`/api/agenda/${agendamentoId}`),
    ).send({ status: "confirmado" });

    expect(resposta.status).toBe(200);
    expect(resposta.body.status).toBe("confirmado");
    expect(resposta.body.titulo).toBe("Retorno clínico geral");
  });

  test("retorna 404 para um id que não existe", async () => {
    const resposta = await autenticado(
      request(app).patch("/api/agenda/999999"),
    ).send({ status: "cancelado" });

    expect(resposta.status).toBe(404);
  });
});

describe("DELETE /api/agenda/:id", () => {
  test("remove um agendamento existente", async () => {
    const criado = await autenticado(request(app).post("/api/agenda")).send({
      titulo: "Exame de rotina",
      data_hora: "2026-12-01T10:00:00",
    });

    const remocao = await autenticado(
      request(app).delete(`/api/agenda/${criado.body.id}`),
    );
    expect(remocao.status).toBe(204);

    const listagem = await autenticado(request(app).get("/api/agenda"));
    const aindaExiste = listagem.body.some((a) => a.id === criado.body.id);
    expect(aindaExiste).toBe(false);
  });
});
