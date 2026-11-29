const {
  sanitizarInput,
  validarSenhaForte,
  obterErroSenhaFraca,
  purgarTentativasAntigas,
  purgarRefreshTokensAntigos,
  revogarTodosRefreshTokens,
} = require("../authSecurity");

describe("authSecurity", () => {
  test("sanitiza texto removendo espaços e limitando o tamanho", () => {
    expect(sanitizarInput("  nome  ".repeat(100))).toHaveLength(255);
    expect(sanitizarInput("  Ana  ")).toBe("Ana");
    expect(sanitizarInput(42)).toBe(42);
  });

  test("valida política completa de senha", () => {
    expect(validarSenhaForte("Senha1!")).toBe(true);
    expect(validarSenhaForte("senha1!")).toBe(false);
    expect(validarSenhaForte("SENHA1!")).toBe(false);
    expect(validarSenhaForte("SenhaA!")).toBe(false);
    expect(validarSenhaForte("Senha1")).toBe(false);
    expect(validarSenhaForte("Aa1!")).toBe(false);
    expect(validarSenhaForte("A".repeat(16) + "1!")).toBe(false);
  });

  test("fornece mensagem clara para senha fraca", () => {
    expect(obterErroSenhaFraca()).toMatch(/6 e 16/);
  });

  test("funções de limpeza exigem a instância real do banco", async () => {
    expect(typeof purgarTentativasAntigas).toBe("function");
    expect(typeof purgarRefreshTokensAntigos).toBe("function");
    expect(typeof revogarTodosRefreshTokens).toBe("function");
  });
});
