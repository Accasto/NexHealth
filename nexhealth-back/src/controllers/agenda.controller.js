const { pool } = require("../db/connection");
const { asyncHandler } = require("../utils/asyncHandler");
const { emitirAtualizacao } = require("../utils/socketEvents");

const CAMPOS = ["titulo", "especialidade", "data_hora", "local", "observacoes", "status"];

const listar = asyncHandler(async (req, res) => {
  const resultado = await pool.query(
    "SELECT * FROM agenda WHERE user_id = $1 ORDER BY data_hora ASC",
    [req.user.id],
  );
  res.json(resultado.rows);
});

const criar = asyncHandler(async (req, res) => {
  const { titulo, especialidade, data_hora, local, observacoes, status } = req.body;

  const resultado = await pool.query(
    `INSERT INTO agenda
      (user_id, titulo, especialidade, data_hora, local, observacoes, status)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING *`,
    [
      req.user.id,
      titulo,
      especialidade ?? null,
      data_hora,
      local ?? null,
      observacoes ?? null,
      status || "agendado",
    ],
  );

  emitirAtualizacao(req, "agenda", "criado", resultado.rows[0]);
  res.status(201).json(resultado.rows[0]);
});

const atualizar = asyncHandler(async (req, res) => {
  const existenteRes = await pool.query(
    "SELECT * FROM agenda WHERE id = $1 AND user_id = $2",
    [req.params.id, req.user.id],
  );
  const existente = existenteRes.rows[0];

  if (!existente) {
    return res.status(404).json({ error: "Agendamento não encontrado." });
  }

  const atualizado = {};
  for (const campo of CAMPOS) {
    atualizado[campo] = req.body[campo] !== undefined ? req.body[campo] : existente[campo];
  }

  const resultado = await pool.query(
    `UPDATE agenda SET
      titulo = $1, especialidade = $2, data_hora = $3, local = $4, observacoes = $5, status = $6
     WHERE id = $7 AND user_id = $8
     RETURNING *`,
    [
      atualizado.titulo,
      atualizado.especialidade,
      atualizado.data_hora,
      atualizado.local,
      atualizado.observacoes,
      atualizado.status,
      req.params.id,
      req.user.id,
    ],
  );

  emitirAtualizacao(req, "agenda", "atualizado", resultado.rows[0]);
  res.json(resultado.rows[0]);
});

const remover = asyncHandler(async (req, res) => {
  const existente = await pool.query(
    "SELECT id FROM agenda WHERE id = $1 AND user_id = $2",
    [req.params.id, req.user.id],
  );

  if (existente.rows.length === 0) {
    return res.status(404).json({ error: "Agendamento não encontrado." });
  }

  await pool.query("DELETE FROM agenda WHERE id = $1 AND user_id = $2", [
    req.params.id,
    req.user.id,
  ]);
  emitirAtualizacao(req, "agenda", "removido", { id: Number(req.params.id) });
  res.status(204).send();
});

module.exports = { listar, criar, atualizar, remover };
