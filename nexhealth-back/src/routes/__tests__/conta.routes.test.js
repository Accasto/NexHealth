process.env.DB_NAME = process.env.DB_NAME_TEST || "nexhealth_test";

const request = require("supertest");
const app = require("../../app");
const { pool } = require("../../db/connection");
const { migrate } = require("../../db/migrate");

const SENHA = "SenhaForte1!";
const NOVA_SENHA = "OutraSenha2@";

let token;
let userId;

beforeAll(async () => {
    await migrate();
    await pool.query("TRUNCATE tentativas_login, users RESTART IDENTITY CASCADE");

    const registro = await request(app).post("/api/auth/register").send({
        name: "Titular Teste",
        email: "titular@nexhealth.com",
        password: SENHA,
    });

    token = registro.body.accessToken;
    userId = registro.body.user.id;

    await request(app)
        .post("/api/fisica")
        .set("Authorization", `Bearer ${token}`)
        .send({ data: "2026-09-16", sono_horas: 7, agua_litros: 2 });
});

afterAll(async () => {
    await pool.end();
});

describe("GET /api/conta/dados", () => {
    test("exige autenticação", async () => {
        const resposta = await request(app).get("/api/conta/dados");
        expect(resposta.status).toBe(401);
    });

    test("devolve os dados do titular junto com os registros", async () => {
        const resposta = await request(app)
            .get("/api/conta/dados")
            .set("Authorization", `Bearer ${token}`);

        expect(resposta.status).toBe(200);
        expect(resposta.body.titular.email).toBe("titular@nexhealth.com");
        expect(resposta.body.saudeFisica.length).toBeGreaterThan(0);
    });

    test("não expõe o hash da senha na exportação", async () => {
        const resposta = await request(app)
            .get("/api/conta/dados")
            .set("Authorization", `Bearer ${token}`);

        expect(JSON.stringify(resposta.body)).not.toContain("password_hash");
    });
});

describe("PATCH /api/conta/senha", () => {
    test("recusa quando a senha atual está errada", async () => {
        const resposta = await request(app)
            .patch("/api/conta/senha")
            .set("Authorization", `Bearer ${token}`)
            .send({ senhaAtual: "SenhaErrada1!", novaSenha: NOVA_SENHA });

        expect(resposta.status).toBe(401);
    });

    test("recusa nova senha que não atende à política", async () => {
        const resposta = await request(app)
            .patch("/api/conta/senha")
            .set("Authorization", `Bearer ${token}`)
            .send({ senhaAtual: SENHA, novaSenha: "123456" });

        expect(resposta.status).toBe(400);
    });

    test("altera a senha e permite login com a nova", async () => {
        const alteracao = await request(app)
            .patch("/api/conta/senha")
            .set("Authorization", `Bearer ${token}`)
            .send({ senhaAtual: SENHA, novaSenha: NOVA_SENHA });

        expect(alteracao.status).toBe(200);

        const login = await request(app).post("/api/auth/login").send({
            email: "titular@nexhealth.com",
            password: NOVA_SENHA,
        });

        expect(login.status).toBe(200);
        token = login.body.accessToken;
    });
});

describe("DELETE /api/conta", () => {
    test("recusa exclusão com senha incorreta", async () => {
        const resposta = await request(app)
            .delete("/api/conta")
            .set("Authorization", `Bearer ${token}`)
            .send({ password: "SenhaErrada1!" });

        expect(resposta.status).toBe(401);
    });

    test("exclui a conta e apaga os registros vinculados", async () => {
        const resposta = await request(app)
            .delete("/api/conta")
            .set("Authorization", `Bearer ${token}`)
            .send({ password: NOVA_SENHA });

        expect(resposta.status).toBe(204);

        const usuario = await pool.query("SELECT id FROM users WHERE id = $1", [
            userId,
        ]);
        expect(usuario.rows.length).toBe(0);

        const registros = await pool.query(
            "SELECT id FROM saude_fisica WHERE user_id = $1",
            [userId],
        );
        expect(registros.rows.length).toBe(0);
    });
});
