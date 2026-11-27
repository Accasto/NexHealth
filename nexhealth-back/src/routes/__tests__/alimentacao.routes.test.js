process.env.DB_NAME = process.env.DB_NAME_TEST || "nexhealth_test";

const request = require("supertest");

jest.mock("../../services/nutricao.service", () => ({
  estimarNutricao: jest.fn(),
}));

const { pool } = require("../../db/connection");
const { migrate } = require("../../db/migrate");
const app = require("../../app");
const { estimarNutricao } = require("../../services/nutricao.service");

let token;

function autenticado(req) {
  return req.set("Authorization", `Bearer ${token}`);
}

beforeAll(async () => {
  await migrate();
  await pool.query(
    "TRUNCATE alimentacao, tentativas_login, users RESTART IDENTITY CASCADE",
  );

  const registro = await request(app).post("/api/auth/register").send({
    name: "Dona dos Registros",
    email: "alimentacao@nexhealth.com",
    password: "SenhaForte1!",
  });
  token = registro.body.accessToken;
});

afterAll(async () => {
  await pool.end();
});

afterEach(() => {
  estimarNutricao.mockReset();
});

describe("POST /api/alimentacao", () => {
  test("cria um registro com dados válidos e devolve a data sem hora/fuso", async () => {
    const resposta = await autenticado(
      request(app).post("/api/alimentacao"),
    ).send({
      data: "2026-09-17",
      refeicao: "Almoço",
      descricao: "Arroz, feijão e frango grelhado",
    });

    expect(resposta.status).toBe(201);
    expect(resposta.body.data).toBe("2026-09-17");
    expect(resposta.body.refeicao).toBe("Almoço");
  });

  test("rejeita requisição sem token", async () => {
    const resposta = await request(app).post("/api/alimentacao").send({
      data: "2026-09-17",
      refeicao: "Almoço",
      descricao: "Teste",
    });

    expect(resposta.status).toBe(401);
  });

  test("rejeita refeição fora da lista permitida", async () => {
    const resposta = await autenticado(
      request(app).post("/api/alimentacao"),
    ).send({
      data: "2026-09-17",
      refeicao: "Brunch",
      descricao: "Teste",
    });

    expect(resposta.status).toBe(400);
  });
});

describe("GET /api/alimentacao", () => {
  test("lista só os registros do usuário autenticado", async () => {
    const resposta = await autenticado(request(app).get("/api/alimentacao"));

    expect(resposta.status).toBe(200);
    expect(Array.isArray(resposta.body)).toBe(true);
    expect(resposta.body.length).toBeGreaterThan(0);
  });
});

describe("POST /api/alimentacao/:id/estimativa", () => {
  test("salva e devolve a estimativa nutricional do próprio registro", async () => {
    const refeicao = await autenticado(
      request(app).post("/api/alimentacao"),
    ).send({
      data: "2026-09-20",
      refeicao: "Almoço",
      descricao: "Arroz, feijão e frango grelhado",
    });
    const estimativa = {
      calorias_kcal: 431,
      proteinas_g: 28.4,
      carboidratos_g: 52,
      gorduras_g: 12.3,
      fibras_g: 6.7,
      observacao: "Porções usuais estimadas.",
    };
    estimarNutricao.mockResolvedValue(estimativa);

    const resposta = await autenticado(
      request(app).post(`/api/alimentacao/${refeicao.body.id}/estimativa`),
    );

    expect(resposta.status).toBe(200);
    expect(resposta.body.estimativa_nutricional).toEqual(estimativa);
    expect(estimarNutricao).toHaveBeenCalledWith({
      refeicao: "Almoço",
      descricao: "Arroz, feijão e frango grelhado",
    });

    const atualizacao = await autenticado(
      request(app).patch(`/api/alimentacao/${refeicao.body.id}`),
    ).send({ descricao: "Arroz, feijão e peixe" });
    expect(atualizacao.body.estimativa_nutricional).toBeNull();
  });

  test("não estima uma refeição de outro usuário", async () => {
    const outroUsuario = await request(app).post("/api/auth/register").send({
      name: "Outro usuário",
      email: "outro-alimentacao@nexhealth.com",
      password: "SenhaForte1!",
    });
    const refeicaoDeOutro = await request(app)
      .post("/api/alimentacao")
      .set("Authorization", `Bearer ${outroUsuario.body.accessToken}`)
      .send({
        data: "2026-09-21",
        refeicao: "Jantar",
        descricao: "Sopa de legumes",
      });

    const resposta = await autenticado(
      request(app).post(`/api/alimentacao/${refeicaoDeOutro.body.id}/estimativa`),
    );

    expect(resposta.status).toBe(404);
    expect(estimarNutricao).not.toHaveBeenCalled();
  });
});

describe("PATCH /api/alimentacao/:id", () => {
  let registroId;

  beforeAll(async () => {
    const criado = await autenticado(
      request(app).post("/api/alimentacao"),
    ).send({ data: "2026-09-18", refeicao: "Jantar", descricao: "Sopa" });
    registroId = criado.body.id;
  });

  test("atualiza só o campo enviado, preservando o resto", async () => {
    const resposta = await autenticado(
      request(app).patch(`/api/alimentacao/${registroId}`),
    ).send({ descricao: "Sopa de legumes" });

    expect(resposta.status).toBe(200);
    expect(resposta.body.descricao).toBe("Sopa de legumes");
    expect(resposta.body.refeicao).toBe("Jantar");
  });

  test("retorna 404 para um id que não existe", async () => {
    const resposta = await autenticado(
      request(app).patch("/api/alimentacao/999999"),
    ).send({ descricao: "Teste" });

    expect(resposta.status).toBe(404);
  });
});

describe("DELETE /api/alimentacao/:id", () => {
  test("remove um registro existente", async () => {
    const criado = await autenticado(
      request(app).post("/api/alimentacao"),
    ).send({ data: "2026-09-19", refeicao: "Ceia", descricao: "Chá" });

    const remocao = await autenticado(
      request(app).delete(`/api/alimentacao/${criado.body.id}`),
    );
    expect(remocao.status).toBe(204);

    const listagem = await autenticado(request(app).get("/api/alimentacao"));
    const aindaExiste = listagem.body.some((r) => r.id === criado.body.id);
    expect(aindaExiste).toBe(false);
  });
});
