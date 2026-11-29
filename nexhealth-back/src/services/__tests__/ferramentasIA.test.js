jest.mock("../../db/connection", () => ({
  pool: { query: jest.fn() },
}));

const { pool } = require("../../db/connection");
const {
  criarFisica,
  atualizarFisica,
  criarAlimentacao,
  atualizarAlimentacao,
  criarEmocional,
  atualizarEmocional,
  criarAgenda,
  atualizarAgenda,
} = require("../ferramentasIA");

describe("validações das ferramentas do assistente", () => {
  beforeEach(() => {
    pool.query.mockReset();
  });

  test("rejeita uma data física que não existe no calendário", async () => {
    await expect(criarFisica(7, { data: "2026-02-30" })).resolves.toMatchObject({
      erro: expect.stringContaining("data inválida"),
    });
    expect(pool.query).not.toHaveBeenCalled();
  });

  test.each([
    ["sono_horas", 24.1],
    ["agua_litros", 20.1],
    ["peso_kg", 400.1],
    ["exercicio_min", 1441],
  ])("rejeita %s acima do limite da API", async (campo, valor) => {
    await expect(
      criarFisica(7, { data: "2026-10-01", [campo]: valor }),
    ).resolves.toHaveProperty("erro");
    expect(pool.query).not.toHaveBeenCalled();
  });

  test("aceita limites físicos válidos e normaliza os textos antes de gravar", async () => {
    const registro = { id: 12, user_id: 7 };
    pool.query.mockResolvedValueOnce({ rows: [registro] });

    await expect(
      criarFisica(7, {
        data: "2026-10-01",
        sono_horas: 24,
        agua_litros: 20,
        peso_kg: 400,
        exercicio_min: 1440,
        exercicio_tipo: " caminhada ",
        observacoes: " bem ",
      }),
    ).resolves.toBe(registro);

    expect(pool.query.mock.calls[0][1]).toEqual([
      7,
      "2026-10-01",
      24,
      20,
      400,
      "caminhada",
      1440,
      "bem",
    ]);
  });

  test("rejeita valores não numéricos em campos físicos", async () => {
    await expect(
      criarFisica(7, { data: "2026-10-01", sono_horas: true }),
    ).resolves.toHaveProperty("erro");
    expect(pool.query).not.toHaveBeenCalled();
  });

  test("rejeita atualização física fora dos limites antes de consultar o banco", async () => {
    await expect(
      atualizarFisica(7, 12, { agua_litros: 21 }),
    ).resolves.toHaveProperty("erro");
    expect(pool.query).not.toHaveBeenCalled();
  });

  test("permite limpar campo físico opcional com null", async () => {
    pool.query
      .mockResolvedValueOnce({
        rows: [{ id: 12, data: "2026-10-01", agua_litros: 2 }],
      })
      .mockResolvedValueOnce({ rows: [{ id: 12, agua_litros: null }] });

    await atualizarFisica(7, 12, { agua_litros: null });

    expect(pool.query.mock.calls[1][1][2]).toBeNull();
  });

  test("rejeita refeição desconhecida e data inválida na alimentação", async () => {
    await expect(
      criarAlimentacao(7, {
        data: "2026-10-01",
        refeicao: "Madrugada",
        descricao: "Lanche",
      }),
    ).resolves.toHaveProperty("erro");
    await expect(
      criarAlimentacao(7, {
        data: "2026-04-31",
        refeicao: "Lanche",
        descricao: "Lanche",
      }),
    ).resolves.toHaveProperty("erro");
    expect(pool.query).not.toHaveBeenCalled();
  });

  test("rejeita atualização de alimentação com descrição vazia", async () => {
    await expect(
      atualizarAlimentacao(7, 12, { descricao: "  " }),
    ).resolves.toHaveProperty("erro");
    expect(pool.query).not.toHaveBeenCalled();
  });

  test("rejeita estresse fora do intervalo e notas com tipo inválido", async () => {
    await expect(
      criarEmocional(7, { data: "2026-10-01", humor: 3, estresse: 6 }),
    ).resolves.toHaveProperty("erro");
    await expect(
      criarEmocional(7, { data: "2026-10-01", humor: 3, nota: { texto: "x" } }),
    ).resolves.toHaveProperty("erro");
    expect(pool.query).not.toHaveBeenCalled();
  });

  test("rejeita humor fracionário ao atualizar saúde emocional", async () => {
    await expect(
      atualizarEmocional(7, 12, { humor: 3.5 }),
    ).resolves.toHaveProperty("erro");
    expect(pool.query).not.toHaveBeenCalled();
  });

  test("permite limpar o nível de estresse opcional com null", async () => {
    pool.query
      .mockResolvedValueOnce({
        rows: [{ id: 12, data: "2026-10-01", humor: 3, estresse: 2 }],
      })
      .mockResolvedValueOnce({ rows: [{ id: 12, estresse: null }] });

    await atualizarEmocional(7, 12, { estresse: null });

    expect(pool.query.mock.calls[1][1][2]).toBeNull();
  });

  test("rejeita status e data-hora inválidos na agenda", async () => {
    const dadosBase = {
      titulo: "Consulta",
      data_hora: "2026-11-10T10:00:00",
    };

    await expect(
      criarAgenda(7, { ...dadosBase, status: "pendente" }),
    ).resolves.toHaveProperty("erro");
    await expect(
      criarAgenda(7, { ...dadosBase, data_hora: "2026-02-30T10:00:00" }),
    ).resolves.toHaveProperty("erro");
    expect(pool.query).not.toHaveBeenCalled();
  });

  test("rejeita status inválido ao atualizar agenda", async () => {
    await expect(
      atualizarAgenda(7, 12, { status: "pendente" }),
    ).resolves.toHaveProperty("erro");
    expect(pool.query).not.toHaveBeenCalled();
  });

  test("permite limpar local opcional de um agendamento com null", async () => {
    pool.query
      .mockResolvedValueOnce({
        rows: [{ id: 12, titulo: "Consulta", data_hora: "2026-11-10T10:00:00Z", local: "Clínica" }],
      })
      .mockResolvedValueOnce({ rows: [{ id: 12, local: null }] });

    await atualizarAgenda(7, 12, { local: null });

    expect(pool.query.mock.calls[1][1][3]).toBeNull();
  });
});
