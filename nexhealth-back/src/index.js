const http = require("http");
const { Server } = require("socket.io");
const app = require("./app");
const env = require("./config/env");
const { aquecerOllama } = require("./services/ollama.service");
const { migrate } = require("./db/migrate");
const { registerSockets } = require("./sockets");
const {
    purgarTentativasAntigas,
    purgarRefreshTokensAntigos,
} = require("./utils/authSecurity");

async function purgarERelatar(fn, rotulo) {
    const removidos = await fn();
    if (removidos > 0) {
        console.log(`Retencao: ${removidos} ${rotulo} removido(s).`);
    }
}

async function start() {
    await migrate();

    await purgarERelatar(purgarTentativasAntigas, "registro(s) antigo(s) de tentativa de login");
    await purgarERelatar(purgarRefreshTokensAntigos, "refresh token(s) antigo(s)");

    const server = http.createServer(app);
    const io = new Server(server, {
        cors: { origin: env.corsOrigin, credentials: true },
    });

    registerSockets(io);

    app.set("io", io);

    server.listen(env.port, () => {
        console.log(`NexHealth API rodando na porta ${env.port} (${env.nodeEnv})`);
        aquecerOllama().then((pronto) => {
            if (pronto) console.log(`Ollama pronto com o modelo ${env.ollamaModel}.`);
        });
    });
}

start().catch((error) => {
    console.error("Falha ao iniciar o servidor:", error);
    process.exit(1);
});
