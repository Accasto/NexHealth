process.env.DB_NAME = process.env.DB_NAME_TEST || "nexhealth_test";

const request = require("supertest");

jest.mock("../../services/passwordResetEmail", () => ({
  sendPasswordResetEmail: jest.fn(),
}));

const { pool } = require("../../db/connection");
const { migrate } = require("../../db/migrate");
const app = require("../../app");
const { limiterSensivel } = require("../../middleware/rateLimiters");
const env = require("../../config/env");
const { sendPasswordResetEmail } = require("../../services/passwordResetEmail");

const SENHA = "SenhaForte1!";

function resetarLimite() {
  limiterSensivel.resetKey("::ffff:127.0.0.1");
  limiterSensivel.resetKey("::1");
  limiterSensivel.resetKey("127.0.0.1");
}

beforeAll(async () => {
  resetarLimite();
  await migrate();
  await pool.query("TRUNCATE reset_senha_tokens, refresh_tokens, tentativas_login, users RESTART IDENTITY CASCADE");
});

beforeEach(() => {
  resetarLimite();
  sendPasswordResetEmail.mockReset().mockResolvedValue(undefined);
});

afterEach(() => {
  jest.restoreAllMocks();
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

  test("bloqueia a conta após cinco tentativas inválidas", async () => {
    for (let tentativa = 0; tentativa < 5; tentativa++) {
      await request(app).post("/api/auth/login").send({
        email: "teste@nexhealth.com",
        password: "Errada1!",
      });
    }

    const resposta = await request(app).post("/api/auth/login").send({
      email: "teste@nexhealth.com",
      password: SENHA,
    });

    expect(resposta.status).toBe(429);
    expect(resposta.body.error).toMatch(/Conta bloqueada/);

    await pool.query(
      "UPDATE users SET bloqueado = FALSE, bloqueado_ate = NULL, tentativas_falhas = 0 WHERE email = $1",
      ["teste@nexhealth.com"],
    );
  });
});

describe("refresh, logout e recuperação de senha", () => {
  test("rotaciona o refresh token e rejeita o reuso do mesmo token", async () => {
    const login = await request(app).post("/api/auth/login").send({
      email: "teste@nexhealth.com",
      password: SENHA,
    });

    const primeiro = await request(app).post("/api/auth/refresh").send({
      refreshToken: login.body.refreshToken,
    });
    expect(primeiro.status).toBe(200);
    expect(primeiro.body.refreshToken).toBeDefined();
    expect(primeiro.body.refreshToken).not.toBe(login.body.refreshToken);

    const reuso = await request(app).post("/api/auth/refresh").send({
      refreshToken: login.body.refreshToken,
    });
    expect(reuso.status).toBe(401);
  });

  test("rejeita concorrência: somente uma rotação usando o mesmo token recebe 200", async () => {
    const login = await request(app).post("/api/auth/login").send({
      email: "teste@nexhealth.com",
      password: SENHA,
    });

    const respostas = await Promise.all([
      request(app).post("/api/auth/refresh").send({ refreshToken: login.body.refreshToken }),
      request(app).post("/api/auth/refresh").send({ refreshToken: login.body.refreshToken }),
    ]);

    expect(respostas.map((resposta) => resposta.status).sort()).toEqual([200, 401]);
  });

  test("logout revoga o refresh token", async () => {
    const login = await request(app).post("/api/auth/login").send({
      email: "teste@nexhealth.com",
      password: SENHA,
    });

    const logout = await request(app)
      .post("/api/auth/logout")
      .set("Authorization", `Bearer ${login.body.accessToken}`)
      .send({ refreshToken: login.body.refreshToken });
    expect(logout.status).toBe(204);

    const refresh = await request(app).post("/api/auth/refresh").send({
      refreshToken: login.body.refreshToken,
    });
    expect(refresh.status).toBe(401);
  });

  test("token de recuperação é de uso único e expira após ser usado", async () => {
    const resposta = await request(app).post("/api/auth/esqueci-senha").send({
      email: "teste@nexhealth.com",
    });

    expect(resposta.status).toBe(200);
    expect(sendPasswordResetEmail).toHaveBeenCalledTimes(1);
    expect(sendPasswordResetEmail.mock.calls[0][0].to).toBe("teste@nexhealth.com");
    const link = sendPasswordResetEmail.mock.calls[0][0].link;
    expect(link).toMatch(/\/redefinir-senha\?token=[a-f0-9]{64}$/);
    const tokenPlano = new URL(link).searchParams.get("token");
    expect(tokenPlano).toBeDefined();

    const redefinicao = await request(app).post("/api/auth/redefinir-senha").send({
      token: tokenPlano,
      novaSenha: "NovaSenha3!",
    });
    expect(redefinicao.status).toBe(200);

    const reuso = await request(app).post("/api/auth/redefinir-senha").send({
      token: tokenPlano,
      novaSenha: "OutraSenha4!",
    });
    expect(reuso.status).toBe(400);

    const login = await request(app).post("/api/auth/login").send({
      email: "teste@nexhealth.com",
      password: "NovaSenha3!",
    });
    expect(login.status).toBe(200);
  });

  test("gera link de recuperação com a origem permitida do preview", async () => {
    const origemPreview = "http://localhost:4173";
    const adicionouOrigem = !env.corsOrigin.includes(origemPreview);
    if (adicionouOrigem) env.corsOrigin.push(origemPreview);

    try {
      const resposta = await request(app)
        .post("/api/auth/esqueci-senha")
        .set("Origin", origemPreview)
        .send({ email: "teste@nexhealth.com" });

      expect(resposta.status).toBe(200);
      const link = new URL(sendPasswordResetEmail.mock.calls[0][0].link);
      expect(link.origin).toBe(origemPreview);
      expect(link.pathname).toBe("/redefinir-senha");
      expect(link.searchParams.get("token")).toMatch(/^[a-f0-9]{64}$/);
    } finally {
      if (adicionouOrigem) {
        env.corsOrigin.splice(env.corsOrigin.indexOf(origemPreview), 1);
      }
    }
  });

  test("ignora origem não permitida ao montar link de recuperação", async () => {
    const resposta = await request(app)
      .post("/api/auth/esqueci-senha")
      .set("Origin", "https://origem-nao-permitida.example")
      .send({ email: "teste@nexhealth.com" });

    expect(resposta.status).toBe(200);
    const link = new URL(sendPasswordResetEmail.mock.calls[0][0].link);
    expect(link.origin).toBe(new URL(env.frontendUrl).origin);
    expect(link.pathname).toBe("/redefinir-senha");
  });

  test("não envia e-mail quando o endereço não está cadastrado", async () => {
    const resposta = await request(app).post("/api/auth/esqueci-senha").send({
      email: "desconhecido@nexhealth.com",
    });

    expect(resposta.status).toBe(200);
    expect(resposta.body.mensagem).toMatch(/Se esse e-mail estiver cadastrado/);
    expect(sendPasswordResetEmail).not.toHaveBeenCalled();
  });

  test("não deixa token ativo se o envio do e-mail falhar", async () => {
    sendPasswordResetEmail.mockRejectedValueOnce(new Error("SMTP indisponível"));
    jest.spyOn(console, "error").mockImplementation(() => {});
    const usuario = await pool.query("SELECT id FROM users WHERE email = $1", [
      "teste@nexhealth.com",
    ]);
    await pool.query(
      "DELETE FROM reset_senha_tokens WHERE user_id = $1 AND usado = FALSE",
      [usuario.rows[0].id],
    );

    const resposta = await request(app).post("/api/auth/esqueci-senha").send({
      email: "teste@nexhealth.com",
    });
    expect(resposta.status).toBe(500);

    const tokens = await pool.query(
      "SELECT id FROM reset_senha_tokens WHERE user_id = $1 AND usado = FALSE",
      [usuario.rows[0].id],
    );
    expect(tokens.rows).toHaveLength(0);
  });

  test("rejeita token de recuperação expirado", async () => {
    const tokenPlano = "a".repeat(64);
    const tokenHash = require("crypto").createHash("sha256").update(tokenPlano).digest("hex");
    const usuario = await pool.query("SELECT id FROM users WHERE email = $1", [
      "teste@nexhealth.com",
    ]);
    await pool.query(
      "INSERT INTO reset_senha_tokens (user_id, token_hash, expira_em) VALUES ($1, $2, NOW() - INTERVAL '1 minute')",
      [usuario.rows[0].id, tokenHash],
    );

    const resposta = await request(app).post("/api/auth/redefinir-senha").send({
      token: tokenPlano,
      novaSenha: "NovaSenha5!",
    });
    expect(resposta.status).toBe(400);
  });
});

describe("GET /api/auth/me", () => {
  let token;

  beforeAll(async () => {
    const login = await request(app).post("/api/auth/login").send({
      email: "teste@nexhealth.com",
      password: "NovaSenha3!",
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
