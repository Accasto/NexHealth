const { pool } = require("../db/connection");

const REFEICOES_VALIDAS = ["Café da manhã", "Almoço", "Lanche", "Jantar", "Ceia"];
const STATUS_AGENDA_VALIDOS = ["agendado", "confirmado", "concluido", "cancelado"];

function erro(mensagem) {
  return { erro: mensagem };
}

function textoValido(valor, max) {
  return typeof valor === "string" && valor.trim().length > 0 && valor.trim().length <= max;
}

function dataValida(valor) {
  return typeof valor === "string" && /^\d{4}-\d{2}-\d{2}$/.test(valor) && !Number.isNaN(Date.parse(valor));
}

function numeroEntre(valor, min, max) {
  const numero = Number(valor);
  return Number.isFinite(numero) && numero >= min && numero <= max ? numero : null;
}

async function listarFisica(userId) {
  const resultado = await pool.query(
    "SELECT * FROM saude_fisica WHERE user_id = $1 ORDER BY data DESC LIMIT 60",
    [userId],
  );
  return resultado.rows;
}

async function criarFisica(userId, dados = {}) {
  if (!dataValida(dados.data)) return erro("data inválida, use o formato AAAA-MM-DD.");

  const sono = dados.sono_horas != null ? numeroEntre(dados.sono_horas, 0, 24) : null;
  const agua = dados.agua_litros != null ? numeroEntre(dados.agua_litros, 0, 100) : null;
  const passos = dados.passos != null ? numeroEntre(dados.passos, 0, 200000) : null;
  const peso = dados.peso_kg != null ? numeroEntre(dados.peso_kg, 0, 500) : null;
  const exercicioMin = dados.exercicio_min != null ? numeroEntre(dados.exercicio_min, 0, 1440) : null;
  const exercicioTipo = dados.exercicio_tipo && textoValido(dados.exercicio_tipo, 60) ? dados.exercicio_tipo.trim() : null;
  const observacoes = dados.observacoes && textoValido(dados.observacoes, 500) ? dados.observacoes.trim() : null;

  const resultado = await pool.query(
    `INSERT INTO saude_fisica
      (user_id, data, sono_horas, agua_litros, passos, peso_kg, exercicio_tipo, exercicio_min, observacoes)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     RETURNING *`,
    [userId, dados.data, sono, agua, passos, peso, exercicioTipo, exercicioMin, observacoes],
  );
  return resultado.rows[0];
}

async function atualizarFisica(userId, id, dados = {}) {
  const existenteRes = await pool.query(
    "SELECT * FROM saude_fisica WHERE id = $1 AND user_id = $2",
    [id, userId],
  );
  const existente = existenteRes.rows[0];
  if (!existente) return erro("registro de saúde física não encontrado.");

  const resultado = await pool.query(
    `UPDATE saude_fisica SET
      data = $1, sono_horas = $2, agua_litros = $3, passos = $4, peso_kg = $5,
      exercicio_tipo = $6, exercicio_min = $7, observacoes = $8
     WHERE id = $9 AND user_id = $10
     RETURNING *`,
    [
      dados.data != null && dataValida(dados.data) ? dados.data : existente.data,
      dados.sono_horas != null ? numeroEntre(dados.sono_horas, 0, 24) : existente.sono_horas,
      dados.agua_litros != null ? numeroEntre(dados.agua_litros, 0, 100) : existente.agua_litros,
      dados.passos != null ? numeroEntre(dados.passos, 0, 200000) : existente.passos,
      dados.peso_kg != null ? numeroEntre(dados.peso_kg, 0, 500) : existente.peso_kg,
      dados.exercicio_tipo && textoValido(dados.exercicio_tipo, 60) ? dados.exercicio_tipo.trim() : existente.exercicio_tipo,
      dados.exercicio_min != null ? numeroEntre(dados.exercicio_min, 0, 1440) : existente.exercicio_min,
      dados.observacoes && textoValido(dados.observacoes, 500) ? dados.observacoes.trim() : existente.observacoes,
      id,
      userId,
    ],
  );
  return resultado.rows[0];
}

async function removerFisica(userId, id) {
  const existente = await pool.query(
    "SELECT id FROM saude_fisica WHERE id = $1 AND user_id = $2",
    [id, userId],
  );
  if (existente.rows.length === 0) return erro("registro de saúde física não encontrado.");
  await pool.query("DELETE FROM saude_fisica WHERE id = $1 AND user_id = $2", [id, userId]);
  return { removido: true };
}

async function listarAlimentacao(userId) {
  const resultado = await pool.query(
    "SELECT * FROM alimentacao WHERE user_id = $1 ORDER BY data DESC, id DESC LIMIT 60",
    [userId],
  );
  return resultado.rows;
}

async function criarAlimentacao(userId, dados = {}) {
  if (!dataValida(dados.data)) return erro("data inválida, use o formato AAAA-MM-DD.");
  if (!REFEICOES_VALIDAS.includes(dados.refeicao)) {
    return erro(`refeicao deve ser uma de: ${REFEICOES_VALIDAS.join(", ")}.`);
  }
  if (!textoValido(dados.descricao, 1000)) return erro("descricao deve ter entre 1 e 1000 caracteres.");

  const resultado = await pool.query(
    `INSERT INTO alimentacao (user_id, data, refeicao, descricao)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [userId, dados.data, dados.refeicao, dados.descricao.trim()],
  );
  return resultado.rows[0];
}

async function atualizarAlimentacao(userId, id, dados = {}) {
  const existenteRes = await pool.query(
    "SELECT * FROM alimentacao WHERE id = $1 AND user_id = $2",
    [id, userId],
  );
  const existente = existenteRes.rows[0];
  if (!existente) return erro("registro de alimentação não encontrado.");

  const resultado = await pool.query(
    `UPDATE alimentacao SET data = $1, refeicao = $2, descricao = $3
     WHERE id = $4 AND user_id = $5
     RETURNING *`,
    [
      dados.data != null && dataValida(dados.data) ? dados.data : existente.data,
      dados.refeicao != null && REFEICOES_VALIDAS.includes(dados.refeicao) ? dados.refeicao : existente.refeicao,
      dados.descricao != null && textoValido(dados.descricao, 1000) ? dados.descricao.trim() : existente.descricao,
      id,
      userId,
    ],
  );
  return resultado.rows[0];
}

async function removerAlimentacao(userId, id) {
  const existente = await pool.query(
    "SELECT id FROM alimentacao WHERE id = $1 AND user_id = $2",
    [id, userId],
  );
  if (existente.rows.length === 0) return erro("registro de alimentação não encontrado.");
  await pool.query("DELETE FROM alimentacao WHERE id = $1 AND user_id = $2", [id, userId]);
  return { removido: true };
}

async function listarEmocional(userId) {
  const resultado = await pool.query(
    "SELECT * FROM saude_emocional WHERE user_id = $1 ORDER BY data DESC LIMIT 60",
    [userId],
  );
  return resultado.rows;
}

async function criarEmocional(userId, dados = {}) {
  if (!dataValida(dados.data)) return erro("data inválida, use o formato AAAA-MM-DD.");
  const humor = numeroEntre(dados.humor, 1, 5);
  if (humor == null) return erro("humor deve ser um número entre 1 e 5.");
  const estresse = dados.estresse != null ? numeroEntre(dados.estresse, 1, 5) : null;
  const nota = dados.nota && textoValido(dados.nota, 500) ? dados.nota.trim() : null;

  const resultado = await pool.query(
    `INSERT INTO saude_emocional (user_id, data, humor, estresse, nota)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [userId, dados.data, humor, estresse, nota],
  );
  return resultado.rows[0];
}

async function atualizarEmocional(userId, id, dados = {}) {
  const existenteRes = await pool.query(
    "SELECT * FROM saude_emocional WHERE id = $1 AND user_id = $2",
    [id, userId],
  );
  const existente = existenteRes.rows[0];
  if (!existente) return erro("registro de saúde emocional não encontrado.");

  const resultado = await pool.query(
    `UPDATE saude_emocional SET data = $1, humor = $2, estresse = $3, nota = $4
     WHERE id = $5 AND user_id = $6
     RETURNING *`,
    [
      dados.data != null && dataValida(dados.data) ? dados.data : existente.data,
      dados.humor != null ? (numeroEntre(dados.humor, 1, 5) ?? existente.humor) : existente.humor,
      dados.estresse != null ? numeroEntre(dados.estresse, 1, 5) : existente.estresse,
      dados.nota && textoValido(dados.nota, 500) ? dados.nota.trim() : existente.nota,
      id,
      userId,
    ],
  );
  return resultado.rows[0];
}

async function removerEmocional(userId, id) {
  const existente = await pool.query(
    "SELECT id FROM saude_emocional WHERE id = $1 AND user_id = $2",
    [id, userId],
  );
  if (existente.rows.length === 0) return erro("registro de saúde emocional não encontrado.");
  await pool.query("DELETE FROM saude_emocional WHERE id = $1 AND user_id = $2", [id, userId]);
  return { removido: true };
}

async function listarAgenda(userId) {
  const resultado = await pool.query(
    "SELECT * FROM agenda WHERE user_id = $1 ORDER BY data_hora ASC LIMIT 60",
    [userId],
  );
  return resultado.rows;
}

async function criarAgenda(userId, dados = {}) {
  if (!textoValido(dados.titulo, 150)) return erro("titulo deve ter entre 1 e 150 caracteres.");
  if (typeof dados.data_hora !== "string" || Number.isNaN(Date.parse(dados.data_hora))) {
    return erro("data_hora inválida, use um formato de data e hora ISO (AAAA-MM-DDTHH:mm).");
  }
  const status = STATUS_AGENDA_VALIDOS.includes(dados.status) ? dados.status : "agendado";

  const resultado = await pool.query(
    `INSERT INTO agenda (user_id, titulo, especialidade, data_hora, local, observacoes, status)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING *`,
    [
      userId,
      dados.titulo.trim(),
      dados.especialidade && textoValido(dados.especialidade, 100) ? dados.especialidade.trim() : null,
      dados.data_hora,
      dados.local && textoValido(dados.local, 150) ? dados.local.trim() : null,
      dados.observacoes && textoValido(dados.observacoes, 1000) ? dados.observacoes.trim() : null,
      status,
    ],
  );
  return resultado.rows[0];
}

async function atualizarAgenda(userId, id, dados = {}) {
  const existenteRes = await pool.query(
    "SELECT * FROM agenda WHERE id = $1 AND user_id = $2",
    [id, userId],
  );
  const existente = existenteRes.rows[0];
  if (!existente) return erro("agendamento não encontrado.");

  const resultado = await pool.query(
    `UPDATE agenda SET
      titulo = $1, especialidade = $2, data_hora = $3, local = $4, observacoes = $5, status = $6
     WHERE id = $7 AND user_id = $8
     RETURNING *`,
    [
      dados.titulo && textoValido(dados.titulo, 150) ? dados.titulo.trim() : existente.titulo,
      dados.especialidade && textoValido(dados.especialidade, 100) ? dados.especialidade.trim() : existente.especialidade,
      dados.data_hora && !Number.isNaN(Date.parse(dados.data_hora)) ? dados.data_hora : existente.data_hora,
      dados.local && textoValido(dados.local, 150) ? dados.local.trim() : existente.local,
      dados.observacoes && textoValido(dados.observacoes, 1000) ? dados.observacoes.trim() : existente.observacoes,
      STATUS_AGENDA_VALIDOS.includes(dados.status) ? dados.status : existente.status,
      id,
      userId,
    ],
  );
  return resultado.rows[0];
}

async function removerAgenda(userId, id) {
  const existente = await pool.query(
    "SELECT id FROM agenda WHERE id = $1 AND user_id = $2",
    [id, userId],
  );
  if (existente.rows.length === 0) return erro("agendamento não encontrado.");
  await pool.query("DELETE FROM agenda WHERE id = $1 AND user_id = $2", [id, userId]);
  return { removido: true };
}

module.exports = {
  listarFisica,
  criarFisica,
  atualizarFisica,
  removerFisica,
  listarAlimentacao,
  criarAlimentacao,
  atualizarAlimentacao,
  removerAlimentacao,
  listarEmocional,
  criarEmocional,
  atualizarEmocional,
  removerEmocional,
  listarAgenda,
  criarAgenda,
  atualizarAgenda,
  removerAgenda,
};
