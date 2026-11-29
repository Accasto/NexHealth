import http from "node:http";

const PORT = 11435;

function enviar(resposta, status, corpo) {
  resposta.writeHead(status, { "Content-Type": "application/json" });
  resposta.end(JSON.stringify(corpo));
}

const server = http.createServer((requisicao, resposta) => {
  if (requisicao.method === "GET" && requisicao.url === "/health") {
    enviar(resposta, 200, { status: "ok" });
    return;
  }

  if (requisicao.method !== "POST") {
    enviar(resposta, 404, { error: "Rota não encontrada." });
    return;
  }

  let corpo = "";
  requisicao.setEncoding("utf8");
  requisicao.on("data", (parte) => {
    corpo += parte;
  });
  requisicao.on("end", () => {
    const dados = JSON.parse(corpo);

    if (requisicao.url === "/api/generate") {
      enviar(resposta, 200, { response: "" });
      return;
    }

    if (requisicao.url !== "/api/chat") {
      enviar(resposta, 404, { error: "Rota não encontrada." });
      return;
    }

    const ultimaMensagem = dados.messages?.at(-1);
    if (
      ultimaMensagem?.role === "user" &&
      dados.tools?.some(
        (ferramenta) =>
          ferramenta.function?.name === "criar_registro_emocional",
      )
    ) {
      enviar(resposta, 200, {
        message: {
          role: "assistant",
          content: "",
          tool_calls: [
            {
              function: {
                name: "criar_registro_emocional",
                arguments: {
                  data: new Date().toISOString().slice(0, 10),
                  humor: 4,
                  estresse: 2,
                  nota: "Teste E2E do assistente.",
                },
              },
            },
          ],
        },
      });
      return;
    }

    enviar(resposta, 200, {
      message: { role: "assistant", content: "Registrei seu humor e estresse." },
    });
  });
});

server.listen(PORT, "127.0.0.1");
