const http = require("node:http");
const { Server } = require("socket.io");
const { io: criarCliente } = require("socket.io-client");
const { registerSockets } = require("../index");
const { signToken } = require("../../services/token.service");

let server;
let io;
const clientes = [];

function esperarConexao(cliente) {
  return new Promise((resolve, reject) => {
    cliente.once("connect", resolve);
    cliente.once("connect_error", reject);
  });
}

function esperarEvento(cliente, evento) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(
      () => reject(new Error(`Tempo esgotado aguardando ${evento}.`)),
      5000,
    );
    cliente.once(evento, (dados) => {
      clearTimeout(timer);
      resolve(dados);
    });
  });
}

beforeEach(async () => {
  server = http.createServer();
  io = new Server(server);
  registerSockets(io);

  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
});

afterEach(async () => {
  clientes.splice(0).forEach((cliente) => cliente.close());
  await new Promise((resolve) => io.close(resolve));
});

test("sincroniza uma atualização entre dois clientes autenticados do mesmo usuário", async () => {
  const token = signToken({
    id: 42,
    name: "Usuário de teste",
    email: "socket@nexhealth.test",
  });
  const endereco = `http://127.0.0.1:${server.address().port}`;
  const primeiro = criarCliente(endereco, {
    auth: { token },
    reconnection: false,
  });
  const segundo = criarCliente(endereco, {
    auth: { token },
    reconnection: false,
  });
  clientes.push(primeiro, segundo);

  await Promise.all([esperarConexao(primeiro), esperarConexao(segundo)]);

  const eventosRecebidos = Promise.all([
    esperarEvento(primeiro, "dados:atualizados"),
    esperarEvento(segundo, "dados:atualizados"),
  ]);
  const atualizacao = {
    area: "fisica",
    acao: "criado",
    registro: { id: 81, agua_litros: 2 },
  };
  io.to("user:42").emit("dados:atualizados", atualizacao);

  await expect(eventosRecebidos).resolves.toEqual([atualizacao, atualizacao]);
});
