const env = require("../../config/env");
const { chamarGemini } = require("../gemini.service");

function resposta(status, body) {
  return {
    ok: status >= 200 && status < 300,
    status,
    text: async () => JSON.stringify(body),
    json: async () => body,
  };
}

describe("chamarGemini", () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  test("usa o modelo alternativo quando o principal responde 503", async () => {
    const requisicao = jest
      .spyOn(global, "fetch")
      .mockResolvedValueOnce(resposta(503, { error: { status: "UNAVAILABLE" } }))
      .mockResolvedValueOnce(
        resposta(200, {
          candidates: [{ content: { parts: [{ text: "Registrado." }] } }],
        }),
      );

    const resultado = await chamarGemini({
      apiKey: "chave-de-teste",
      systemInstruction: "Instrução de teste",
      historico: [{ role: "user", parts: [{ text: "bom dia" }] }],
      tools: [],
      executarFerramenta: jest.fn(),
    });

    expect(resultado.texto).toBe("Registrado.");
    expect(requisicao).toHaveBeenCalledTimes(2);
    expect(requisicao.mock.calls[0][0]).toContain(`/models/${env.geminiModel}:`);
    expect(requisicao.mock.calls[1][0]).toContain(`/models/${env.geminiFallbackModel}:`);
  });

  test("não repete a chamada em outros erros do Gemini", async () => {
    const requisicao = jest
      .spyOn(global, "fetch")
      .mockResolvedValueOnce(resposta(400, { error: { status: "INVALID_ARGUMENT" } }));

    await expect(
      chamarGemini({
        apiKey: "chave-de-teste",
        systemInstruction: "Instrução de teste",
        historico: [],
        tools: [],
        executarFerramenta: jest.fn(),
      }),
    ).rejects.toThrow("Gemini respondeu 400");

    expect(requisicao).toHaveBeenCalledTimes(1);
  });
});
