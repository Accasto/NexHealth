import api, { TOKEN_KEY, baseURL } from "./api";

function lerBloco(bloco) {
  let evento = "message";
  const dados = [];
  for (const linha of bloco.split("\n")) {
    if (linha.startsWith("event:")) evento = linha.slice(6).trim();
    else if (linha.startsWith("data:")) dados.push(linha.slice(5).trim());
  }
  return dados.length ? { evento, dados: JSON.parse(dados.join("\n")) } : null;
}

async function enviarSemStream(mensagem) {
  const { data } = await api.post("/ia/mensagem", { mensagem });
  return data;
}

export async function enviarMensagemIA(mensagem, { aoToken, aoReiniciar }) {
  const resposta = await fetch(`${baseURL}/ia/mensagem/stream`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${localStorage.getItem(TOKEN_KEY)}`,
    },
    body: JSON.stringify({ mensagem }),
  });

  if (resposta.status === 401 || !resposta.body) return enviarSemStream(mensagem);

  if (!resposta.ok) {
    const corpo = await resposta.json().catch(() => ({}));
    throw new Error(corpo.error || "Não foi possível completar a requisição.");
  }

  const leitor = resposta.body.getReader();
  const decodificador = new TextDecoder();
  let pendente = "";
  let final = null;

  function tratar(bloco) {
    const evento = lerBloco(bloco);
    if (!evento) return;
    if (evento.evento === "token") aoToken(evento.dados.texto);
    else if (evento.evento === "reiniciar") aoReiniciar();
    else if (evento.evento === "fim") final = evento.dados;
    else if (evento.evento === "erro") throw new Error(evento.dados.error);
  }

  for (;;) {
    const { done, value } = await leitor.read();
    if (done) break;
    pendente += decodificador.decode(value, { stream: true });
    const blocos = pendente.split("\n\n");
    pendente = blocos.pop();
    blocos.forEach(tratar);
  }
  if (pendente.trim()) tratar(pendente);

  if (!final) throw new Error("A conexão com o assistente foi interrompida.");
  return final;
}
