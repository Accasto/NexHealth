const env = require("../../config/env");
const { estimarNutricao } = require("../nutricao.service");

function respostaOllama(content, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => ({ message: { content } }),
  };
}

describe("estimarNutricao", () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  test("solicita uma estimativa estruturada ao Ollama e normaliza os valores", async () => {
    const fetch = jest.spyOn(global, "fetch").mockResolvedValueOnce(
      respostaOllama(JSON.stringify({
        calorias_kcal: 431.4,
        proteinas_g: 28.36,
        carboidratos_g: 52,
        gorduras_g: 12.25,
        fibras_g: 6.7,
        observacao: "Porções aproximadas.",
      })),
    );

    const estimativa = await estimarNutricao({
      refeicao: "Almoço",
      descricao: "Arroz, feijão e frango grelhado",
    });

    expect(estimativa).toEqual({
      calorias_kcal: 431,
      proteinas_g: 28.4,
      carboidratos_g: 52,
      gorduras_g: 12.3,
      fibras_g: 6.7,
      observacao: "Porções aproximadas.",
    });

    const [url, options] = fetch.mock.calls[0];
    const requestBody = JSON.parse(options.body);
    expect(url).toBe(`${env.ollamaUrl}/api/chat`);
    expect(requestBody.model).toBe(env.ollamaModel);
    expect(requestBody.format).toBe("json");
    expect(requestBody.stream).toBe(false);
    expect(requestBody.messages[1].content).toContain("Arroz, feijão e frango grelhado");
  });

  test("rejeita resposta com valores nutricionais inválidos", async () => {
    jest.spyOn(global, "fetch").mockResolvedValueOnce(
      respostaOllama(JSON.stringify({
        calorias_kcal: -20,
        proteinas_g: 10,
        carboidratos_g: 30,
        gorduras_g: 8,
        fibras_g: 4,
        observacao: "",
      })),
    );

    await expect(
      estimarNutricao({ refeicao: "Jantar", descricao: "Sopa" }),
    ).rejects.toMatchObject({ status: 502 });
  });

  test("retorna erro 502 quando o Ollama falha", async () => {
    jest.spyOn(global, "fetch").mockResolvedValueOnce(respostaOllama("", 500));

    await expect(
      estimarNutricao({ refeicao: "Lanche", descricao: "Maçã" }),
    ).rejects.toMatchObject({ status: 502 });
  });
});
