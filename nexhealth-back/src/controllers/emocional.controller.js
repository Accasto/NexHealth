const { pool } = require("../db/connection");
const { asyncHandler } = require("../utils/asyncHandler");
const { emitirAtualizacao } = require("../utils/socketEvents");

const CAMPOS = ["data", "humor", "estresse", "nota"];

const listar = asyncHandler(async (req, res) => {
  const resultado = await pool.query(
    "SELECT * FROM saude_emocional WHERE user_id = $1 ORDER BY data DESC",
    [req.user.id],
  );
  res.json(resultado.rows);
});

const criar = asyncHandler(async (req, res) => {
  const { data, humor, estresse, nota } = req.body;

  const resultado = await pool.query(
    `INSERT INTO saude_emocional
      (user_id, data, humor, estresse, nota)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [req.user.id, data, humor, estresse ?? null, nota ?? null],
  );

  emitirAtualizacao(req, "emocional", "criado", resultado.rows[0]);
  res.status(201).json(resultado.rows[0]);
});

const atualizar = asyncHandler(async (req, res) => {
  const existenteRes = await pool.query(
    "SELECT * FROM saude_emocional WHERE id = $1 AND user_id = $2",
    [req.params.id, req.user.id],
  );
  const existente = existenteRes.rows[0];

  if (!existente) {
    return res.status(404).json({ error: "Registro não encontrado." });
  }

  const atualizado = {};
  for (const campo of CAMPOS) {
    atualizado[campo] = req.body[campo] !== undefined ? req.body[campo] : existente[campo];
  }

  const resultado = await pool.query(
    `UPDATE saude_emocional SET
      data = $1, humor = $2, estresse = $3, nota = $4
     WHERE id = $5 AND user_id = $6
     RETURNING *`,
    [
      atualizado.data,
      atualizado.humor,
      atualizado.estresse,
      atualizado.nota,
      req.params.id,
      req.user.id,
    ],
  );

  emitirAtualizacao(req, "emocional", "atualizado", resultado.rows[0]);
  res.json(resultado.rows[0]);
});

const remover = asyncHandler(async (req, res) => {
  const existente = await pool.query(
    "SELECT id FROM saude_emocional WHERE id = $1 AND user_id = $2",
    [req.params.id, req.user.id],
  );

  if (existente.rows.length === 0) {
    return res.status(404).json({ error: "Registro não encontrado." });
  }

  await pool.query("DELETE FROM saude_emocional WHERE id = $1 AND user_id = $2", [
    req.params.id,
    req.user.id,
  ]);
  emitirAtualizacao(req, "emocional", "removido", { id: Number(req.params.id) });
  res.status(204).send();
});

module.exports = { listar, criar, atualizar, remover };
