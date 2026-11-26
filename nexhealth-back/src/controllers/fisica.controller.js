const { pool } = require("../db/connection");
const { asyncHandler } = require("../utils/asyncHandler");
const { emitirAtualizacao } = require("../utils/socketEvents");

const CAMPOS = [
  "data",
  "sono_horas",
  "agua_litros",
  "peso_kg",
  "exercicio_tipo",
  "exercicio_min",
  "observacoes",
];

const listar = asyncHandler(async (req, res) => {
  const resultado = await pool.query(
    "SELECT * FROM saude_fisica WHERE user_id = $1 ORDER BY data DESC",
    [req.user.id],
  );
  res.json(resultado.rows);
});

const criar = asyncHandler(async (req, res) => {
  const {
    data,
    sono_horas,
    agua_litros,
    peso_kg,
    exercicio_tipo,
    exercicio_min,
    observacoes,
  } = req.body;

  const resultado = await pool.query(
    `INSERT INTO saude_fisica
      (user_id, data, sono_horas, agua_litros, peso_kg, exercicio_tipo, exercicio_min, observacoes)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     RETURNING *`,
    [
      req.user.id,
      data,
      sono_horas ?? null,
      agua_litros ?? null,
      peso_kg ?? null,
      exercicio_tipo ?? null,
      exercicio_min ?? null,
      observacoes ?? null,
    ],
  );

  emitirAtualizacao(req, "fisica", "criado", resultado.rows[0]);
  res.status(201).json(resultado.rows[0]);
});

const atualizar = asyncHandler(async (req, res) => {
  const existenteRes = await pool.query(
    "SELECT * FROM saude_fisica WHERE id = $1 AND user_id = $2",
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
    `UPDATE saude_fisica SET
      data = $1, sono_horas = $2, agua_litros = $3, peso_kg = $4,
      exercicio_tipo = $5, exercicio_min = $6, observacoes = $7
     WHERE id = $8 AND user_id = $9
     RETURNING *`,
    [
      atualizado.data,
      atualizado.sono_horas,
      atualizado.agua_litros,
      atualizado.peso_kg,
      atualizado.exercicio_tipo,
      atualizado.exercicio_min,
      atualizado.observacoes,
      req.params.id,
      req.user.id,
    ],
  );

  emitirAtualizacao(req, "fisica", "atualizado", resultado.rows[0]);
  res.json(resultado.rows[0]);
});

const remover = asyncHandler(async (req, res) => {
  const existente = await pool.query(
    "SELECT id FROM saude_fisica WHERE id = $1 AND user_id = $2",
    [req.params.id, req.user.id],
  );

  if (existente.rows.length === 0) {
    return res.status(404).json({ error: "Registro não encontrado." });
  }

  await pool.query("DELETE FROM saude_fisica WHERE id = $1 AND user_id = $2", [
    req.params.id,
    req.user.id,
  ]);
  emitirAtualizacao(req, "fisica", "removido", { id: Number(req.params.id) });
  res.status(204).send();
});

module.exports = { listar, criar, atualizar, remover };
