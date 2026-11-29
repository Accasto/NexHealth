jest.mock("../../db/connection", () => ({
  pool: { query: jest.fn() },
}));
jest.mock("../ollama.service", () => ({
  chamarOllama: jest.fn(),
}));

const { pool } = require("../../db/connection");
const { chamarOllama } = require("../ollama.service");
const { gerarRelatorioDiario } = require("../relatorioDiario.service");

describe("gerarRelatorioDiario", () => {
  beforeEach(() => {
    pool.query.mockReset();
    chamarOllama.mockReset();
  });

  test("retorna 422 e não chama o modelo quando não há registros", async () => {
    pool.query.mockResolvedValue({ rows: [] });

    await expect(gerarRelatorioDiario(7, "2026-10-01")).rejects.toMatchObject({
      status: 422,
    });
    expect(pool.query).toHaveBeenCalledTimes(4);
    expect(chamarOllama).not.toHaveBeenCalled();
  });

  test("envia ao modelo todos os registros do dia e devolve o texto", async () => {
    pool.query
      .mockResolvedValueOnce({ rows: [{ sono_horas: 8 }] })
      .mockResolvedValueOnce({ rows: [{ refeicao: "Almoço", descricao: "Sopa" }] })
      .mockResolvedValueOnce({ rows: [{ humor: 4 }] })
      .mockResolvedValueOnce({ rows: [{ titulo: "Consulta" }] });
    chamarOllama.mockResolvedValue({ texto: "Você registrou uma boa noite de sono." });

    await expect(
      gerarRelatorioDiario(7, "2026-10-01", "America/Sao_Paulo"),
    ).resolves.toBe("Você registrou uma boa noite de sono.");

    expect(pool.query.mock.calls[3][1]).toEqual([7, "America/Sao_Paulo", "2026-10-01"]);
    const entrada = chamarOllama.mock.calls[0][0];
    const registros = JSON.parse(entrada.historico[0].content).registros;
    expect(registros).toEqual({
      fisica: [{ sono_horas: 8 }],
      alimentacao: [{ refeicao: "Almoço", descricao: "Sopa" }],
      emocional: [{ humor: 4 }],
      agenda: [{ titulo: "Consulta" }],
    });
    expect(entrada.tools).toEqual([]);
  });

  test("converte falha do modelo em erro 502 preservando a causa", async () => {
    const causa = new Error("Ollama indisponível");
    pool.query
      .mockResolvedValueOnce({ rows: [{ sono_horas: 8 }] })
      .mockResolvedValue({ rows: [] });
    chamarOllama.mockRejectedValue(causa);

    await expect(gerarRelatorioDiario(7, "2026-10-01")).rejects.toMatchObject({
      status: 502,
      cause: causa,
    });
  });
});
