process.env.DB_PATH = require("path").join(
  __dirname,
  "..",
  "..",
  "..",
  "data",
  "test-auth.db",
);

const fs = require("fs");
const request = require("supertest");

if (fs.existsSync(process.env.DB_PATH)) {
    fs.unlinkSync(process.env.DB_PATH);
}

const { migrate } = require("../../db/migrate");
const app = require("../../app");

beforeAll(async () => {
    await migrate();
});

describe("POST /api/auth/register", () => {
    test("cria uma conta com dados válidos", async () => {
        const resposta = await request(app).post("/api/auth/register").send({
            name: "Usuária Teste",
            email: "teste@nexhealth.com",
            password: "123456",
        });

        expect(resposta.status).toBe(201);
        expect(resposta.body.user.email).toBe("teste@nexhealth.com");
        expect(resposta.body.token).toBeDefined();
    });

    test("rejeita e-mail já cadastrado", async () => {
        const resposta = await request(app).post("/api/auth/register").send({
            name: "Outra pessoa",
            email: "teste@nexhealth.com",
            password: "outrasenha",
        });

        expect(resposta.status).toBe(409);
    });
});

describe("POST /api/auth/login", () => {
    test("loga com credenciais corretas", async () => {
        const resposta = await request(app).post("/api/auth/login").send({
            email: "teste@nexhealth.com",
            password: "123456",
        });

        expect(resposta.status).toBe(200);
        expect(resposta.body.token).toBeDefined();
    });

    test("rejeita senha errada", async () => {
        const resposta = await request(app).post("/api/auth/login").send({
            email: "teste@nexhealth.com",
            password: "senhaerrada",
        });

        expect(resposta.status).toBe(401);
    });

    test("rejeita e-mail que não existe", async () => {
        const resposta = await request(app).post("/api/auth/login").send({
            email: "naoexiste@nexhealth.com",
            password: "123456",
        });

        expect(resposta.status).toBe(401);
    });
});

describe("GET /api/auth/me", () => {
    let token;

    beforeAll(async () => {
        const login = await request(app).post("/api/auth/login").send({
            email: "teste@nexhealth.com",
            password: "123456",
        });
        token = login.body.token;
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
