const DB_KEY = "nexhealth:demo_db";

function hoje(offsetDias = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDias);
  return d.toISOString().slice(0, 10);
}

function seed() {
  const fisica = [0, 1, 2, 3, 4, 5].map((i) => ({
    id: i + 1,
    data: hoje(-i),
    sono_horas: [7.5, 6.5, 8, 7, 6, 7.5][i],
    agua_litros: [1.8, 2.4, 2, 2.6, 1.5, 2.2][i],
    peso_kg: 72 - i * 0.1,
    exercicio_tipo: i % 2 === 0 ? "Corrida" : null,
    exercicio_min: i % 2 === 0 ? 40 + i * 4 : null,
    observacoes: null,
  }));
  const emocional = [0, 1, 2].map((i) => ({
    id: i + 1,
    data: hoje(-i),
    humor: ["bem", "neutro", "otimo"][i],
    estresse: [3, 5, 2][i],
    nota: null,
  }));
  const hora = (dias, h) => {
    const d = new Date();
    d.setDate(d.getDate() + dias);
    d.setHours(h, 0, 0, 0);
    return d.toISOString();
  };
  const agenda = [
    { id: 1, titulo: "Consulta cardiologista", especialidade: "Cardiologia", data_hora: hora(3, 14), local: "Clínica Central", observacoes: null, status: "confirmado" },
    { id: 2, titulo: "Retorno clínico geral", especialidade: "Clínica geral", data_hora: hora(10, 9), local: "UBS Mooca", observacoes: null, status: "agendado" },
  ];
  const alimentacao = [
    {
      id: 1,
      data: hoje(),
      refeicao: "Almoço",
      descricao: "Arroz, feijão, frango grelhado e salada",
      estimativa_nutricional: { calorias_kcal: 620, proteinas_g: 42, carboidratos_g: 70, gorduras_g: 16, fibras_g: 12, observacao: "Valores aproximados (modo demonstração)." },
    },
  ];
  return { seq: 100, fisica, emocional, agenda, alimentacao, ia: [], notificacoes: [], user: { id: 1, name: "Ana Souza", email: "ana@demo.com" } };
}

function lerDb() {
  try {
    const bruto = localStorage.getItem(DB_KEY);
    if (bruto) return JSON.parse(bruto);
  } catch {
    /* ignora */
  }
  return seed();
}

function salvarDb(db) {
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
  } catch {
    /* ignora */
  }
}

function resposta(config, status, data) {
  return { data, status, statusText: String(status), headers: {}, config, request: {} };
}

function erro(config, status, mensagem) {
  const e = new Error(mensagem);
  e.config = config;
  e.response = resposta(config, status, { error: mensagem });
  return e;
}

function corpo(config) {
  if (!config.data) return {};
  return typeof config.data === "string" ? JSON.parse(config.data) : config.data;
}

const COLECOES = ["fisica", "emocional", "agenda", "alimentacao"];

async function demoAdapter(config) {
  await new Promise((r) => setTimeout(r, 120));
  const metodo = (config.method || "get").toLowerCase();
  const url = (config.url || "").replace(/^https?:\/\/[^/]+/, "").replace(/^\/api/, "");
  const partes = url.split("?")[0].split("/").filter(Boolean);
  const db = lerDb();
  const body = corpo(config);

  if (partes[0] === "auth") {
    const acao = partes[1];
    if (acao === "login" || acao === "register") {
      if (acao === "register") db.user = { ...db.user, name: body.name || db.user.name, email: body.email || db.user.email };
      salvarDb(db);
      return resposta(config, 200, { user: db.user, accessToken: "demo", refreshToken: "demo" });
    }
    if (acao === "me") return resposta(config, 200, { user: db.user });
    return resposta(config, 200, { ok: true });
  }

  if (partes[0] === "conta") {
    if (partes[1] === "dados") return resposta(config, 200, db);
    if (partes[1] === "email" && body.novoEmail) {
      db.user.email = body.novoEmail;
      salvarDb(db);
      return resposta(config, 200, { user: db.user });
    }
    if (metodo === "delete") {
      localStorage.removeItem(DB_KEY);
    }
    return resposta(config, 200, { ok: true });
  }

  if (partes[0] === "notificacoes") {
    if (metodo === "post") {
      const rel = {
        id: `rel-${body.data}`,
        tipo: "relatorio_diario_ia",
        data_referencia: body.data,
        titulo: "Relatório diário",
        conteudo: "Você manteve uma boa rotina hoje: sono próximo da meta e boa hidratação. Que tal uma caminhada leve amanhã? (texto de demonstração)",
      };
      db.notificacoes = [rel, ...db.notificacoes.filter((n) => n.id !== rel.id)];
      salvarDb(db);
      return resposta(config, 200, rel);
    }
    return resposta(config, 200, db.notificacoes);
  }

  if (partes[0] === "ia") {
    if (metodo === "get") return resposta(config, 200, db.ia);
    if (metodo === "delete") {
      db.ia = [];
      salvarDb(db);
      return resposta(config, 200, { ok: true });
    }
    const texto = "Estou em modo demonstração: não há IA real aqui. Na versão completa eu leio e registro seus hábitos via Llama 3.2 rodando no servidor.";
    db.ia.push({ role: "user", conteudo: body.mensagem }, { role: "assistant", conteudo: texto });
    salvarDb(db);
    return resposta(config, 200, { resposta: texto, acoes: [], modoLocal: true });
  }

  if (COLECOES.includes(partes[0])) {
    const nome = partes[0];
    const id = partes[1] ? Number(partes[1]) : null;
    const lista = db[nome];
    if (metodo === "get") return resposta(config, 200, [...lista].sort((a, b) => b.id - a.id));
    if (metodo === "post" && partes[2] === "estimativa") {
      const item = lista.find((r) => r.id === id);
      if (!item) throw erro(config, 404, "Registro não encontrado.");
      item.estimativa_nutricional = { calorias_kcal: 450, proteinas_g: 25, carboidratos_g: 50, gorduras_g: 14, fibras_g: 6, observacao: "Estimativa fictícia (modo demonstração)." };
      salvarDb(db);
      return resposta(config, 200, item);
    }
    if (metodo === "post") {
      const item = { ...body, id: ++db.seq, status: body.status || "agendado" };
      if (nome === "alimentacao") item.estimativa_nutricional = null;
      lista.push(item);
      salvarDb(db);
      return resposta(config, 201, item);
    }
    if (metodo === "patch") {
      const item = lista.find((r) => r.id === id);
      if (!item) throw erro(config, 404, "Registro não encontrado.");
      Object.assign(item, body);
      salvarDb(db);
      return resposta(config, 200, item);
    }
    if (metodo === "delete") {
      db[nome] = lista.filter((r) => r.id !== id);
      salvarDb(db);
      return resposta(config, 200, { ok: true });
    }
  }

  throw erro(config, 404, "Rota não disponível no modo demonstração.");
}

export default demoAdapter;
