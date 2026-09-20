process.env.DB_NAME = process.env.DB_NAME_TEST || "nexhealth_test";

const request = require("supertest");

const { pool } = require("../../db/connection");
const { migrate } = require("../../db/migrate");
const app = require("../../app");

const SENHA = "SenhaForte1!";

beforeAll(async () => {
  await migrate();
  await pool.query("TRUNCATE tentativas_login, users RESTART IDENTITY CASCADE");
});

afterAll(async () => {
  await pool.end();
});

describe("POST /api/auth/register", () => {
  test("cria uma conta com dados válidos", async () => {
    const resposta = await request(app).post("/api/auth/register").send({
      name: "Usuária Teste",
      email: "teste@nexhealth.com",
      password: SENHA,
    });

    expect(resposta.status).toBe(201);
    expect(resposta.body.user.email).toBe("teste@nexhealth.com");
    expect(resposta.body.accessToken).toBeDefined();
  });

  test("rejeita senha fraca", async () => {
    const resposta = await request(app).post("/api/auth/register").send({
      name: "Senha Fraca",
      email: "fraca@nexhealth.com",
      password: "123456",
    });

    expect(resposta.status).toBe(400);
  });

  test("rejeita e-mail já cadastrado", async () => {
    const resposta = await request(app).post("/api/auth/register").send({
      name: "Outra pessoa",
      email: "teste@nexhealth.com",
      password: SENHA,
    });

    expect(resposta.status).toBe(409);
  });
});

describe("POST /api/auth/login", () => {
  test("loga com credenciais corretas", async () => {
    const resposta = await request(app).post("/api/auth/login").send({
      email: "teste@nexhealth.com",
      password: SENHA,
    });

    expect(resposta.status).toBe(200);
    expect(resposta.body.accessToken).toBeDefined();
  });

  test("rejeita senha errada", async () => {
    const resposta = await request(app).post("/api/auth/login").send({
      email: "teste@nexhealth.com",
      password: "SenhaErrada1!",
    });

    expect(resposta.status).toBe(401);
  });

  test("rejeita e-mail que não existe", async () => {
    const resposta = await request(app).post("/api/auth/login").send({
      email: "naoexiste@nexhealth.com",
      password: SENHA,
    });

    expect(resposta.status).toBe(401);
  });
});

describe("GET /api/auth/me", () => {
  let token;

  beforeAll(async () => {
    const login = await request(app).post("/api/auth/login").send({
      email: "teste@nexhealth.com",
      password: SENHA,
    });
    token = login.body.accessToken;
  });

  test("retorna os dados do usuário com token válido", async () => {
    const resposta = await request(app)
      .get("/api/auth/me")
      .set("Authorization", `Bearer ${token}`);

    expect(resposta.status).toBe(200);
    expect(resposta.body.user.email).toBe("teste@nexhealth.com");
  });

  test("rejeita sem token", async () => {
    const resposta = await request(app).get("/api/auth/me");
    expect(resposta.status).toBe(401);
  });

  test("rejeita token inválido", async () => {
    const resposta = await request(app)
      .get("/api/auth/me")
      .set("Authorization", "Bearer token.invalido.aqui");

    expect(resposta.status).toBe(401);
  });
});
