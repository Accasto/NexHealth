function emitirAtualizacao(req, area, acao, registro) {
  const io = req.app?.get("io");
  if (!io) return;

  io.to(`user:${req.user.id}`).emit("dados:atualizados", {
    area,
    acao,
    registro,
    at: new Date().toISOString(),
  });
}

module.exports = { emitirAtualizacao };
