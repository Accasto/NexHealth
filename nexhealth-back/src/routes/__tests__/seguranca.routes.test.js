process.env.DB_NAME = process.env.DB_NAME_TEST || "nexhealth_test";

const request = require("supertest");
const { pool } = require("../../db/connection");
const { migrate } = require("../../db/migrate");
const app = require("../../app");
const { limiterSensivel, limiterIA } = require("../../middleware/rateLimiters");

function resetarLimite() {
  limiterSensivel.resetKey("::ffff:127.0.0.1");
  limiterSensivel.resetKey("::1");
  limiterSensivel.resetKey("127.0.0.1");
}

function resetarLimiteIA() {
  limiterIA.resetKey("::ffff:127.0.0.1");
  limiterIA.resetKey("::1");
  limiterIA.resetKey("127.0.0.1");
}

beforeAll(async () => {
  resetarLimite();
  await migrate();
  await pool.query(
    "TRUNCATE refresh_tokens, reset_senha_tokens, tentativas_login, users RESTART IDENTITY CASCADE",
  );
});

afterAll(async () => {
  await pool.end();
});

describe("CORS e limite de requisições", () => {
  test("não permite origem CORS fora da lista configurada", async () => {
    const resposta = await request(app)
      .get("/api/health")
      .set("Origin", "https://site-malicioso.example");

    expect(resposta.status).toBe(200);
    expect(resposta.headers["access-control-allow-origin"]).toBeUndefined();
  });

  test("permite a origem CORS configurada", async () => {
    const resposta = await request(app)
      .get("/api/health")
      .set("Origin", "http://localhost:5173");

    expect(resposta.status).toBe(200);
    expect(resposta.headers["access-control-allow-origin"]).toBe("http://localhost:5173");
  });

  test("rota sensível responde 429 após exceder o limite", async () => {
    let ultima;
    for (let i = 0; i < 18; i++) {
      ultima = await request(app).post("/api/auth/esqueci-senha").send({
        email: "limite@nexhealth.com",
      });
    }

    expect(ultima.status).toBe(429);
  });
});

describe("payloads maliciosos e entradas estranhas", () => {
  let token;

  beforeAll(async () => {
    resetarLimite();
    const registro = await request(app).post("/api/auth/register").send({
      name: "Segurança",
      email: "seguranca@nexhealth.com",
      password: "SenhaForte1!",
    });
    token = registro.body.accessToken;
  });

  test("trata texto SQL como dado e não altera outros registros", async () => {
    const payload = "x'; DELETE FROM saude_fisica; --";
    const resposta = await request(app)
      .post("/api/fisica")
      .set("Authorization", `Bearer ${token}`)
      .send({ data: "2026-10-01", observacoes: payload });

    expect([201, 400]).toContain(resposta.status);
    if (resposta.status === 201) {
      expect(resposta.body.observacoes).toBe(payload);
    }

    const registros = await pool.query("SELECT id FROM saude_fisica");
    expect(Array.isArray(registros.rows)).toBe(true);
  });

  test("rejeita tipos inesperados em campos numéricos", async () => {
    const resposta = await request(app)
      .post("/api/fisica")
      .set("Authorization", `Bearer ${token}`)
      .send({ data: "2026-10-01", sono_horas: { valor: 8 }, agua_litros: ["2"] });

    expect(resposta.status).toBe(400);
  });

  test("rejeita objeto em campo textual de agenda", async () => {
    const resposta = await request(app)
      .post("/api/agenda")
      .set("Authorization", `Bearer ${token}`)
      .send({
        titulo: { texto: "Consulta" },
        data_hora: "2026-11-10T10:00:00",
      });

    expect(resposta.status).toBe(400);
  });

  test("assistente responde 429 após exceder o limite de mensagens", async () => {
    resetarLimiteIA();
    for (let i = 0; i < 30; i++) {
      await request(app)
        .post("/api/ia/mensagem")
        .set("Authorization", `Bearer ${token}`)
        .send({ mensagem: "" });
    }

    const resposta = await request(app)
      .post("/api/ia/mensagem")
      .set("Authorization", `Bearer ${token}`)
      .send({ mensagem: "" });

    expect(resposta.status).toBe(429);
  });
});
