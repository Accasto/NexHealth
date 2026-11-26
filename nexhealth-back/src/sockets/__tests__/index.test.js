const { registerSockets } = require("../index");
const { verifyToken } = require("../../services/token.service");

jest.mock("../../services/token.service");

function criarIoMock() {
  let middleware;
  let connectionHandler;

  return {
    use: jest.fn((handler) => {
      middleware = handler;
    }),
    on: jest.fn((event, handler) => {
      if (event === "connection") connectionHandler = handler;
    }),
    getMiddleware: () => middleware,
    getConnectionHandler: () => connectionHandler,
  };
}

describe("Socket.io", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("recusa conexão sem token", () => {
    const io = criarIoMock();
    registerSockets(io);

    const socket = { handshake: { auth: {} } };
    const next = jest.fn();
    io.getMiddleware()(socket, next);

    expect(next).toHaveBeenCalledWith(expect.objectContaining({
      message: "Token não informado.",
    }));
  });

  test("recusa conexão com token inválido", () => {
    const io = criarIoMock();
    registerSockets(io);
    verifyToken.mockImplementation(() => {
      throw new Error("Token inválido");
    });

    const socket = { handshake: { auth: { token: "token-invalido" } } };
    const next = jest.fn();
    io.getMiddleware()(socket, next);

    expect(next).toHaveBeenCalledWith(expect.objectContaining({
      message: "Token inválido.",
    }));
  });

  test("aceita token válido e associa o id ao socket", () => {
    const io = criarIoMock();
    registerSockets(io);
    verifyToken.mockReturnValue({ sub: 42 });

    const socket = { handshake: { auth: { token: "token-valido" } } };
    const next = jest.fn();
    io.getMiddleware()(socket, next);

    expect(verifyToken).toHaveBeenCalledWith("token-valido");
    expect(socket.userId).toBe("42");
    expect(next).toHaveBeenCalledWith();
  });

  test("coloca o usuário autenticado na room exclusiva", () => {
    const io = criarIoMock();
    registerSockets(io);

    const handlers = {};
    const socket = {
      id: "socket-1",
      userId: "42",
      join: jest.fn(),
      on: jest.fn((event, handler) => {
        handlers[event] = handler;
      }),
    };

    io.getConnectionHandler()(socket);

    expect(socket.join).toHaveBeenCalledWith("user:42");
    expect(socket.on).toHaveBeenCalledWith("disconnect", expect.any(Function));
    expect(typeof handlers.disconnect).toBe("function");
  });

  test("não cria room para socket sem usuário autenticado", () => {
    const io = criarIoMock();
    registerSockets(io);

    const socket = {
      id: "socket-anonimo",
      userId: null,
      join: jest.fn(),
      on: jest.fn(),
    };

    io.getConnectionHandler()(socket);

    expect(socket.join).not.toHaveBeenCalled();
  });
});
