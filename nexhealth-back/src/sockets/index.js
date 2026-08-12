const { verifyToken } = require("../services/token.service");

function registerSockets(io) {
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;

    if (!token) {
      socket.userId = null;
      return next();
    }

    try {
      const payload = verifyToken(token);
      socket.userId = payload.sub;
    } catch {
      socket.userId = null;
    }

    next();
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
