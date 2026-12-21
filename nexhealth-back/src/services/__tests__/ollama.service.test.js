const env = require("../../config/env");
const {
  chamarOllama,
  aquecerOllama,
  textoVisivelDaResposta,
} = require("../ollama.service");

function resposta(status, body) {
  return {
    ok: status >= 200 && status < 300,
    status,
    text: async () => JSON.stringify(body),
    json: async () => body,
  };
}

const FERRAMENTA = {
  name: "criar_registro_emocional",
  description: "Cria um registro de humor.",
  parameters: {
    type: "object",
    properties: {
      data: { type: "string" },
      humor: { type: "integer" },
    },
    required: ["data", "humor"],
  },
};

describe("chamarOllama", () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  test("devolve o texto quando o modelo não chama nenhuma ferramenta", async () => {
    const requisicao = jest
      .spyOn(global, "fetch")
      .mockResolvedValueOnce(resposta(200, { message: { role: "assistant", content: "Oi! Tudo bem?" } }));

    const resultado = await chamarOllama({
      systemInstruction: "Instrução de teste",
      historico: [{ role: "user", content: "oi" }],
      tools: [],
      executarFerramenta: jest.fn(),
    });

    expect(resultado.texto).toBe("Oi! Tudo bem?");
    expect(resultado.acoes).toEqual([]);
    expect(requisicao).toHaveBeenCalledTimes(1);
    expect(requisicao.mock.calls[0][0]).toBe(`${env.ollamaUrl}/api/chat`);
  });

  test("extrai uma resposta textual quando o modelo a envolve em JSON", async () => {
    const requisicao = jest.spyOn(global, "fetch").mockResolvedValueOnce(
      resposta(200, {
        message: {
          role: "assistant",
          content: '```json\n{"resposta":"Seus registros estão atualizados."}\n```',
        },
      }),
    );

    const resultado = await chamarOllama({
      systemInstruction: "Instrução de teste",
      historico: [],
      tools: [],
      executarFerramenta: jest.fn(),
    });

    expect(resultado.texto).toBe("Seus registros estão atualizados.");
    expect(requisicao).toHaveBeenCalledTimes(1);
  });

  test("pede uma correção curta quando recebe um JSON sem resposta textual", async () => {
    const requisicao = jest
      .spyOn(global, "fetch")
      .mockResolvedValueOnce(
        resposta(200, {
          message: { role: "assistant", content: '{"status":"ok","data":[]}' },
        }),
      )
      .mockResolvedValueOnce(
        resposta(200, {
          message: { role: "assistant", content: "Não encontrei registros recentes." },
        }),
      );

    const resultado = await chamarOllama({
      systemInstruction: "Instrução de teste",
      historico: [],
      tools: [],
      executarFerramenta: jest.fn(),
    });

    expect(resultado.texto).toBe("Não encontrei registros recentes.");
    expect(requisicao).toHaveBeenCalledTimes(2);
    const requisicaoCorretiva = JSON.parse(requisicao.mock.calls[1][1].body);
    expect(requisicaoCorretiva.tools).toBeUndefined();
  });

  test("não exibe JSON bruto se o modelo também falhar ao corrigir o formato", async () => {
    jest
      .spyOn(global, "fetch")
      .mockResolvedValueOnce(
        resposta(200, {
          message: { role: "assistant", content: '{"status":"ok"}' },
        }),
      )
      .mockResolvedValueOnce(
        resposta(200, {
          message: { role: "assistant", content: '{"answer":{}}' },
        }),
      );

    const resultado = await chamarOllama({
      systemInstruction: "Instrução de teste",
      historico: [],
      tools: [],
      executarFerramenta: jest.fn(),
    });

    expect(resultado.texto).toMatch(/Não consegui organizar uma resposta clara/);
    expect(resultado.texto).not.toContain('"status"');
  });

  test("remove blocos de raciocínio interno antes de mostrar o texto", async () => {
    jest.spyOn(global, "fetch").mockResolvedValueOnce(
      resposta(200, {
        message: {
          role: "assistant",
          content: "<think>raciocínio interno</think> Oi! Como posso ajudar?",
        },
      }),
    );

    const resultado = await chamarOllama({
      systemInstruction: "Instrução de teste",
      historico: [],
      tools: [],
      executarFerramenta: jest.fn(),
    });

    expect(resultado.texto).toBe("Oi! Como posso ajudar?");
    expect(resultado.texto).not.toContain("raciocínio interno");
  });

  test("normaliza respostas JSON antigas ao exibi-las no histórico", () => {
    expect(textoVisivelDaResposta('{"answer":"Tudo certo."}')).toBe("Tudo certo.");
    expect(textoVisivelDaResposta('{"status":"ok"}')).toMatch(
      /Não consegui organizar uma resposta clara/,
    );
  });

  test("monta mensagens e ferramentas no formato do Ollama", async () => {
    const requisicao = jest
      .spyOn(global, "fetch")
      .mockResolvedValueOnce(resposta(200, { message: { role: "assistant", content: "ok" } }));

    await chamarOllama({
      systemInstruction: "Instrução de teste",
      historico: [
        { role: "user", content: "bom dia" },
        { role: "assistant", content: "bom dia!" },
        { role: "user", content: "registra meu humor" },
      ],
      tools: [FERRAMENTA],
      executarFerramenta: jest.fn(),
    });

    const corpo = JSON.parse(requisicao.mock.calls[0][1].body);
    expect(corpo.model).toBe(env.ollamaModel);
    expect(corpo.stream).toBe(false);
    expect(corpo.messages.map((m) => m.role)).toEqual(["system", "user", "assistant", "user"]);
    expect(corpo.messages[0].content).toBe("Instrução de teste");
    expect(corpo.tools[0].type).toBe("function");
    expect(corpo.tools[0].function.parameters.type).toBe("object");
    expect(corpo.tools[0].function.parameters.properties.humor.type).toBe("integer");
    expect(corpo.tools[0].function.parameters.required).toEqual(["data", "humor"]);
  });

  test("executa a ferramenta pedida pelo modelo e devolve o resultado a ele", async () => {
    const executarFerramenta = jest.fn().mockResolvedValue({ id: 7, humor: 4 });
    const requisicao = jest
      .spyOn(global, "fetch")
      .mockResolvedValueOnce(
        resposta(200, {
          message: {
            role: "assistant",
            content: "",
            tool_calls: [{ function: { name: "criar_registro_emocional", arguments: { data: "2026-11-03", humor: 4 } } }],
          },
        }),
      )
      .mockResolvedValueOnce(resposta(200, { message: { role: "assistant", content: "Registrei seu humor." } }));

    const resultado = await chamarOllama({
      systemInstruction: "Instrução de teste",
      historico: [{ role: "user", content: "humor 4 hoje" }],
      tools: [FERRAMENTA],
      executarFerramenta,
    });

    expect(executarFerramenta).toHaveBeenCalledWith("criar_registro_emocional", { data: "2026-11-03", humor: 4 });
    expect(resultado.texto).toBe("Registrei seu humor.");
    expect(resultado.acoes).toHaveLength(1);
    expect(resultado.acoes[0].resultado).toEqual({ id: 7, humor: 4 });

    const segundoCorpo = JSON.parse(requisicao.mock.calls[1][1].body);
    const mensagemFerramenta = segundoCorpo.messages[segundoCorpo.messages.length - 1];
    expect(mensagemFerramenta.role).toBe("tool");
    expect(mensagemFerramenta.tool_name).toBe("criar_registro_emocional");
    expect(JSON.parse(mensagemFerramenta.content)).toEqual({ id: 7, humor: 4 });
  });

  test("aceita argumentos da ferramenta enviados como texto JSON", async () => {
    const executarFerramenta = jest.fn().mockResolvedValue({ ok: true });
    jest
      .spyOn(global, "fetch")
      .mockResolvedValueOnce(
        resposta(200, {
          message: {
            role: "assistant",
            content: "",
            tool_calls: [{ function: { name: "criar_registro_emocional", arguments: '{"data":"2026-11-03","humor":5}' } }],
          },
        }),
      )
      .mockResolvedValueOnce(resposta(200, { message: { role: "assistant", content: "Feito." } }));

    await chamarOllama({
      systemInstruction: "Instrução de teste",
      historico: [],
      tools: [FERRAMENTA],
      executarFerramenta,
    });

    expect(executarFerramenta).toHaveBeenCalledWith("criar_registro_emocional", { data: "2026-11-03", humor: 5 });
  });

  test("lança erro quando o Ollama responde com falha", async () => {
    jest.spyOn(global, "fetch").mockResolvedValueOnce(resposta(500, { error: "modelo não encontrado" }));

    await expect(
      chamarOllama({
        systemInstruction: "Instrução de teste",
        historico: [],
        tools: [],
        executarFerramenta: jest.fn(),
      }),
    ).rejects.toThrow("Ollama respondeu 500");
  });

  test("para depois do limite de chamadas de função encadeadas", async () => {
    const chamada = resposta(200, {
      message: {
        role: "assistant",
        content: "",
        tool_calls: [{ function: { name: "criar_registro_emocional", arguments: { data: "2026-11-03", humor: 3 } } }],
      },
    });
    const requisicao = jest.spyOn(global, "fetch").mockResolvedValue(chamada);

    const resultado = await chamarOllama({
      systemInstruction: "Instrução de teste",
      historico: [],
      tools: [FERRAMENTA],
      executarFerramenta: jest.fn().mockResolvedValue({ ok: true }),
    });

    expect(requisicao).toHaveBeenCalledTimes(6);
    expect(resultado.texto).toMatch(/complexa demais/);
  });
  test("executa a ferramenta quando o modelo escreve a chamada como JSON no texto", async () => {
    const executarFerramenta = jest.fn().mockResolvedValue([{ id: 1 }]);
    const requisicao = jest
      .spyOn(global, "fetch")
      .mockResolvedValueOnce(
        resposta(200, {
          message: {
            role: "assistant",
            content: 'Aqui vai: {"name":"criar_registro_emocional","parameters":{"data":"2026-11-03","humor":2}}',
          },
        }),
      )
      .mockResolvedValueOnce(resposta(200, { message: { role: "assistant", content: "Pronto." } }));

    const resultado = await chamarOllama({
      systemInstruction: "Instrução de teste",
      historico: [],
      tools: [FERRAMENTA],
      executarFerramenta,
    });

    expect(executarFerramenta).toHaveBeenCalledWith("criar_registro_emocional", { data: "2026-11-03", humor: 2 });
    expect(resultado.texto).toBe("Pronto.");
    expect(resultado.acoes).toHaveLength(1);

    const segundoCorpo = JSON.parse(requisicao.mock.calls[1][1].body);
    const mensagemAssistente = segundoCorpo.messages.find((m) => m.role === "assistant");
    expect(mensagemAssistente.content).toBe("");
    expect(mensagemAssistente.tool_calls).toHaveLength(1);
  });

  test("não trata como chamada um JSON com nome de função desconhecido", async () => {
    const executarFerramenta = jest.fn();
    jest
      .spyOn(global, "fetch")
      .mockResolvedValueOnce(
        resposta(200, {
          message: { role: "assistant", content: '{"name":"apagar_tudo","parameters":{}}' },
        }),
      )
      .mockResolvedValueOnce(
        resposta(200, {
          message: { role: "assistant", content: "Não posso executar essa ação." },
        }),
      );

    const resultado = await chamarOllama({
      systemInstruction: "Instrução de teste",
      historico: [],
      tools: [FERRAMENTA],
      executarFerramenta,
    });

    expect(executarFerramenta).not.toHaveBeenCalled();
    expect(resultado.acoes).toEqual([]);
    expect(resultado.texto).toBe("Não posso executar essa ação.");
  });
  test("responde sem segunda chamada quando respostaDireta devolve um texto", async () => {
    const requisicao = jest
      .spyOn(global, "fetch")
      .mockResolvedValueOnce(
        resposta(200, {
          message: {
            role: "assistant",
            content: "",
            tool_calls: [{ function: { name: "criar_registro_emocional", arguments: { data: "2026-11-03", humor: 4 } } }],
          },
        }),
      );

    const resultado = await chamarOllama({
      systemInstruction: "Instrução de teste",
      historico: [],
      tools: [FERRAMENTA],
      executarFerramenta: jest.fn().mockResolvedValue({ id: 1 }),
      respostaDireta: () => "Registro criado.",
    });

    expect(requisicao).toHaveBeenCalledTimes(1);
    expect(resultado.texto).toBe("Registro criado.");
    expect(resultado.acoes).toHaveLength(1);
  });

  test("volta ao modelo quando respostaDireta devolve nulo", async () => {
    const requisicao = jest
      .spyOn(global, "fetch")
      .mockResolvedValueOnce(
        resposta(200, {
          message: {
            role: "assistant",
            content: "",
            tool_calls: [{ function: { name: "criar_registro_emocional", arguments: { data: "2026-11-03", humor: 4 } } }],
          },
        }),
      )
      .mockResolvedValueOnce(resposta(200, { message: { role: "assistant", content: "Deu erro, tenta de novo." } }));

    const resultado = await chamarOllama({
      systemInstruction: "Instrução de teste",
      historico: [],
      tools: [FERRAMENTA],
      executarFerramenta: jest.fn().mockResolvedValue({ erro: "data inválida" }),
      respostaDireta: () => null,
    });

    expect(requisicao).toHaveBeenCalledTimes(2);
    expect(resultado.texto).toBe("Deu erro, tenta de novo.");
  });
});

describe("aquecerOllama", () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  test("pede ao Ollama que carregue o modelo e o mantenha na memória", async () => {
    const requisicao = jest.spyOn(global, "fetch").mockResolvedValueOnce(resposta(200, { done: true }));

    const pronto = await aquecerOllama();

    expect(pronto).toBe(true);
    expect(requisicao.mock.calls[0][0]).toBe(`${env.ollamaUrl}/api/generate`);
    const corpo = JSON.parse(requisicao.mock.calls[0][1].body);
    expect(corpo.model).toBe(env.ollamaModel);
    expect(corpo.keep_alive).toBe(env.ollamaKeepAlive);
    expect(corpo.options.num_ctx).toBe(env.ollamaNumCtx);
  });

  test("devolve falso sem lançar erro quando o Ollama não está no ar", async () => {
    jest.spyOn(global, "fetch").mockRejectedValueOnce(new Error("conexão recusada"));
    await expect(aquecerOllama()).resolves.toBe(false);
  });

});

function respostaEmStream(linhas, fatiar = 1) {
  const texto = linhas.map((linha) => JSON.stringify(linha)).join("\n") + "\n";
  const bytes = new TextEncoder().encode(texto);
  return {
    ok: true,
    status: 200,
    body: new ReadableStream({
      start(controlador) {
        for (let i = 0; i < bytes.length; i += fatiar) controlador.enqueue(bytes.slice(i, i + fatiar));
        controlador.close();
      },
    }),
  };
}

const pedaco = (content, extra = {}) => ({ message: { role: "assistant", content, ...extra }, done: false });

describe("chamarOllama em stream", () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  test("emite os tokens conforme chegam e devolve o texto completo", async () => {
    const requisicao = jest
      .spyOn(global, "fetch")
      .mockResolvedValueOnce(respostaEmStream([pedaco("Olá"), pedaco(", tudo"), pedaco(" bem?"), { done: true }], 7));
    const eventos = [];

    const resultado = await chamarOllama({
      systemInstruction: "Instrução",
      historico: [{ role: "user", content: "oi" }],
      tools: [],
      executarFerramenta: jest.fn(),
      aoEvento: (evento) => eventos.push(evento),
    });

    expect(JSON.parse(requisicao.mock.calls[0][1].body).stream).toBe(true);
    expect(eventos.map((e) => e.texto).join("")).toBe("Olá, tudo bem?");
    expect(eventos.every((e) => e.tipo === "token")).toBe(true);
    expect(resultado.texto).toBe("Olá, tudo bem?");
  });

  test("não transmite respostas que começam como JSON e devolve só o texto interpretado", async () => {
    jest
      .spyOn(global, "fetch")
      .mockResolvedValueOnce(respostaEmStream([pedaco('{"resposta":'), pedaco('"Tudo certo."}'), { done: true }]));
    const eventos = [];

    const resultado = await chamarOllama({
      systemInstruction: "Instrução",
      historico: [{ role: "user", content: "oi" }],
      tools: [],
      executarFerramenta: jest.fn(),
      aoEvento: (evento) => eventos.push(evento),
    });

    expect(eventos).toEqual([]);
    expect(resultado.texto).toBe("Tudo certo.");
  });

  test("executa a ferramenta, manda reiniciar o texto já transmitido e segue o fluxo normal", async () => {
    jest.spyOn(global, "fetch").mockResolvedValueOnce(
      respostaEmStream([
        pedaco("Vou registrar"),
        pedaco("", { tool_calls: [{ function: { name: "criar_registro_emocional", arguments: { data: "2026-09-01", humor: 4 } } }] }),
        { done: true },
      ]),
    );
    const executarFerramenta = jest.fn().mockResolvedValue({ id: 1 });
    const eventos = [];

    const resultado = await chamarOllama({
      systemInstruction: "Instrução",
      historico: [{ role: "user", content: "humor 4" }],
      tools: [FERRAMENTA],
      executarFerramenta,
      respostaDireta: () => "Registro criado.",
      aoEvento: (evento) => eventos.push(evento),
    });

    expect(executarFerramenta).toHaveBeenCalledWith("criar_registro_emocional", { data: "2026-09-01", humor: 4 });
    expect(eventos.map((e) => e.tipo)).toEqual(["token", "reiniciar"]);
    expect(resultado.texto).toBe("Registro criado.");
  });

  test("propaga o erro que o Ollama manda no meio do stream", async () => {
    jest.spyOn(global, "fetch").mockResolvedValueOnce(respostaEmStream([pedaco("Oi"), { error: "modelo caiu" }]));

    await expect(
      chamarOllama({
        systemInstruction: "Instrução",
        historico: [{ role: "user", content: "oi" }],
        tools: [],
        executarFerramenta: jest.fn(),
        aoEvento: () => {},
      }),
    ).rejects.toThrow(/modelo caiu/);
  });
});
