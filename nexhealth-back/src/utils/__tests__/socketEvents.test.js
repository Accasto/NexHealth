const { emitirAtualizacao } = require("../socketEvents");

describe("emitirAtualizacao", () => {
  test("não faz nada sem instancia do Socket.io", () => {
    const req = {
      app: { get: jest.fn(() => null) },
      user: { id: 7 },
    };

    expect(() => emitirAtualizacao(req, "fisica", "criado", { id: 1 })).not.toThrow();
  });

  test("emite o evento na room do usuário", () => {
    const emit = jest.fn();
    const io = {
      to: jest.fn(() => ({ emit })),
    };
    const req = {
      app: { get: jest.fn(() => io) },
      user: { id: 7 },
    };

    emitirAtualizacao(req, "agenda", "atualizado", { id: 12 });

    expect(io.to).toHaveBeenCalledWith("user:7");
    expect(emit).toHaveBeenCalledWith(
      "dados:atualizados",
      expect.objectContaining({
        area: "agenda",
        acao: "atualizado",
        registro: { id: 12 },
        at: expect.any(String),
      }),
    );
  });
});
