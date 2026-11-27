process.env.DB_NAME = process.env.DB_NAME_TEST || "nexhealth_test";

const request = require("supertest");
const { pool } = require("../../db/connection");
const { migrate } = require("../../db/migrate");
const app = require("../../app");

const dataRelatorio = new Date().toISOString().slice(0, 10);
let token;
let userId;

function autenticado(req, accessToken = token) {
  return req.set("Authorization", `Bearer ${accessToken}`);
}

function respostaOllama(texto) {
  return {
    ok: true,
    status: 200,
    json: async () => ({ message: { role: "assistant", content: texto } }),
  };
}

beforeAll(async () => {
  await migrate();
  const registro = await request(app).post("/api/auth/register").send({
    name: "Usuário do relatório",
    email: `relatorio-${Date.now()}@nexhealth.com`,
    password: "SenhaForte1!",
  });
  token = registro.body.accessToken;
  userId = registro.body.user.id;
});

afterEach(() => {
  jest.restoreAllMocks();
});

afterAll(async () => {
  await pool.end();
});

describe("/api/notificacoes", () => {
  test("exige autenticação para listar notificações", async () => {
    const resposta = await request(app).get("/api/notificacoes");
    expect(resposta.status).toBe(401);
  });

  test("valida a data do relatório", async () => {
    const resposta = await autenticado(
      request(app).post("/api/notificacoes/relatorio-diario"),
    ).send({ data: "2026-02-30" });

    expect(resposta.status).toBe(400);

    const timeZoneInvalido = await autenticado(
      request(app).post("/api/notificacoes/relatorio-diario"),
    ).send({ data: dataRelatorio, timeZone: "timezone-inexistente" });

    expect(timeZoneInvalido.status).toBe(400);
  });

  test("não chama a IA quando não há registros para a data", async () => {
    const chamadaOllama = jest.spyOn(global, "fetch");
    const resposta = await autenticado(
      request(app).post("/api/notificacoes/relatorio-diario"),
    ).send({ data: dataRelatorio });

    expect(resposta.status).toBe(422);
    expect(resposta.body.error).toMatch(/não há registros/i);
    expect(chamadaOllama).not.toHaveBeenCalled();
  });

  test("gera, persiste e atualiza um único relatório por usuário e dia", async () => {
    await pool.query(
      `INSERT INTO saude_fisica (user_id, data, sono_horas, agua_litros)
       VALUES ($1, $2, 7.5, 2)`,
      [userId, dataRelatorio],
    );
    await pool.query(
      `INSERT INTO agenda (user_id, titulo, data_hora, local)
       VALUES ($1, 'Consulta de rotina', $2, 'Clínica')`,
      [userId, `${dataRelatorio}T14:00:00Z`],
    );
    const chamadaOllama = jest
      .spyOn(global, "fetch")
      .mockResolvedValueOnce(respostaOllama("Você registrou 7,5 horas de sono e 2 litros de água."))
      .mockResolvedValueOnce(respostaOllama("Relatório atualizado com seus registros do dia."));

    const primeira = await autenticado(
      request(app).post("/api/notificacoes/relatorio-diario"),
    ).send({ data: dataRelatorio });
    const segunda = await autenticado(
      request(app).post("/api/notificacoes/relatorio-diario"),
    ).send({ data: dataRelatorio });
    const listagem = await autenticado(request(app).get("/api/notificacoes"));
    const contagem = await pool.query(
      `SELECT COUNT(*)::int AS total
       FROM notificacoes
       WHERE user_id = $1 AND tipo = 'relatorio_diario_ia' AND data_referencia = $2`,
      [userId, dataRelatorio],
    );
    const outroUsuario = await request(app).post("/api/auth/register").send({
      name: "Outro usuário",
      email: `outro-relatorio-${Date.now()}@nexhealth.com`,
      password: "SenhaForte1!",
    });
    const notificacoesDoOutro = await autenticado(
      request(app).get("/api/notificacoes"),
      outroUsuario.body.accessToken,
    );

    expect(primeira.status).toBe(200);
    expect(primeira.body.conteudo).toMatch(/7,5 horas/);
    expect(segunda.status).toBe(200);
    expect(segunda.body.id).toBe(primeira.body.id);
    expect(segunda.body.conteudo).toMatch(/Relatório atualizado/);
    expect(listagem.body).toContainEqual(
      expect.objectContaining({ id: primeira.body.id, tipo: "relatorio_diario_ia" }),
    );
    expect(contagem.rows[0].total).toBe(1);
    expect(chamadaOllama).toHaveBeenCalledTimes(2);
    expect(notificacoesDoOutro.body).toEqual([]);
    const dadosEnviadosAoModelo = JSON.parse(
      JSON.parse(chamadaOllama.mock.calls[0][1].body).messages[1].content,
    );
    expect(dadosEnviadosAoModelo.registros.agenda).toHaveLength(1);
  });
});
