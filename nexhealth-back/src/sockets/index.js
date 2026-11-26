const { verifyToken } = require("../services/token.service");

function registerSockets(io) {
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error("Token não informado."));

    try {
      const payload = verifyToken(token);
      if (!payload.sub) return next(new Error("Token inválido."));
      socket.userId = String(payload.sub);
      return next();
    } catch {
      return next(new Error("Token inválido."));
    }
  });

  io.on("connection", (socket) => {
    if (socket.userId) {
      socket.join(`user:${socket.userId}`);
    }

    console.log("Cliente conectado:", socket.id);

    socket.on("disconnect", () => {
      console.log("Cliente desconectado:", socket.id);
    });
  });
}

module.exports = { registerSockets };
