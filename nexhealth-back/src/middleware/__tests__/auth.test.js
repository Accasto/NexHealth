const { authGuard } = require("../auth");
const { verifyToken } = require("../../services/token.service");
const { pool } = require("../../db/connection");

jest.mock("../../services/token.service");
jest.mock("../../db/connection", () => ({ pool: { query: jest.fn() } }));

describe("Auth Middleware", () => {
  let req;
  let res;
  let next;

  beforeEach(() => {
    req = {
      headers: {},
    };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    next = jest.fn();
    jest.clearAllMocks();
  });

  test("retorna 401 quando não há header Authorization", async () => {
    await authGuard(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      error: "Token não informado.",
    });
    expect(next).not.toHaveBeenCalled();
  });

  test("retorna 401 quando Authorization header não começa com Bearer", async () => {
    req.headers.authorization = "Basic token123";

    await authGuard(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  test("retorna 401 quando token é inválido", async () => {
    req.headers.authorization = "Bearer token_invalido";
    verifyToken.mockImplementation(() => {
      throw new Error("Token inválido ou expirado.");
    });

    await authGuard(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      error: "Token inválido ou expirado.",
    });
    expect(next).not.toHaveBeenCalled();
  });

  test("retorna 401 quando o usuário do token não existe mais no banco", async () => {
    req.headers.authorization = "Bearer token_valido";
    verifyToken.mockReturnValue({ sub: 999 });
    pool.query.mockResolvedValue({ rows: [] });

    await authGuard(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  test("chama next com os dados atuais do usuário buscados no banco", async () => {
    const payload = { sub: 1, name: "Nome Velho", email: "velho@test.com" };
    const usuarioAtual = { id: 1, name: "Nome Novo", email: "novo@test.com" };
    req.headers.authorization = "Bearer token_valido";
    verifyToken.mockReturnValue(payload);
    pool.query.mockResolvedValue({ rows: [usuarioAtual] });

    await authGuard(req, res, next);

    expect(pool.query).toHaveBeenCalledWith(expect.any(String), [1]);
    expect(next).toHaveBeenCalled();
    expect(req.user).toEqual(usuarioAtual);
    expect(res.status).not.toHaveBeenCalled();
  });

  test("extrai o id do token corretamente para consultar o banco", async () => {
    const payload = { sub: 42, name: "Test", email: "user@example.com" };
    req.headers.authorization = "Bearer abc123def456";
    verifyToken.mockReturnValue(payload);
    pool.query.mockResolvedValue({
      rows: [{ id: 42, name: "Test", email: "user@example.com" }],
    });

    await authGuard(req, res, next);

    expect(verifyToken).toHaveBeenCalledWith("abc123def456");
    expect(req.user.id).toBe(42);
    expect(next).toHaveBeenCalled();
  });

  test("trata Authorization header case-insensitive", async () => {
    const payload = { sub: 1, name: "Test", email: "test@test.com" };
    req.headers.authorization = "Bearer token123";
    verifyToken.mockReturnValue(payload);
    pool.query.mockResolvedValue({
      rows: [{ id: 1, name: "Test", email: "test@test.com" }],
    });

    await authGuard(req, res, next);

    expect(next).toHaveBeenCalled();
  });
});
