const { getDb } = require("../db/connection");
const { asyncHandler } = require("../utils/asyncHandler");

const DEMO_USER_ID = 1;
const CAMPOS = [
  "data",
  "sono_horas",
  "agua_litros",
  "passos",
  "peso_kg",
  "exercicio_tipo",
  "exercicio_min",
  "observacoes",
];

const listar = asyncHandler(async (req, res) => {
  const db = await getDb();
  const registros = await db.all(
    "SELECT * FROM saude_fisica WHERE user_id = ? ORDER BY data DESC",
    DEMO_USER_ID,
  );
  res.json(registros);
});

const criar = asyncHandler(async (req, res) => {
  const {
    data,
    sono_horas,
    agua_litros,
    passos,
    peso_kg,
    exercicio_tipo,
    exercicio_min,
    observacoes,
  } = req.body;

  const db = await getDb();
  const result = await db.run(
    `INSERT INTO saude_fisica
      (user_id, data, sono_horas, agua_litros, passos, peso_kg, exercicio_tipo, exercicio_min, observacoes)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    DEMO_USER_ID,
    data,
    sono_horas ?? null,
    agua_litros ?? null,
    passos ?? null,
    peso_kg ?? null,
    exercicio_tipo ?? null,
    exercicio_min ?? null,
    observacoes ?? null,
  );

  const registro = await db.get(
    "SELECT * FROM saude_fisica WHERE id = ?",
    result.lastID,
  );

  res.status(201).json(registro);
});

const atualizar = asyncHandler(async (req, res) => {
  const db = await getDb();
  const existente = await db.get(
    "SELECT * FROM saude_fisica WHERE id = ? AND user_id = ?",
    req.params.id,
    DEMO_USER_ID,
  );

  if (!existente) {
    return res.status(404).json({ error: "Registro não encontrado." });
  }

  const atualizado = {};
  for (const campo of CAMPOS) {
    atualizado[campo] =
      req.body[campo] !== undefined ? req.body[campo] : existente[campo];
  }

  await db.run(
    `UPDATE saude_fisica SET
      data = ?, sono_horas = ?, agua_litros = ?, passos = ?, peso_kg = ?,
      exercicio_tipo = ?, exercicio_min = ?, observacoes = ?
     WHERE id = ?`,
    atualizado.data,
    atualizado.sono_horas,
    atualizado.agua_litros,
    atualizado.passos,
    atualizado.peso_kg,
    atualizado.exercicio_tipo,
    atualizado.exercicio_min,
    atualizado.observacoes,
    req.params.id,
  );

  const registro = await db.get(
    "SELECT * FROM saude_fisica WHERE id = ?",
    req.params.id,
  );

  res.json(registro);
});

const remover = asyncHandler(async (req, res) => {
  const db = await getDb();
  const registro = await db.get(
    "SELECT id FROM saude_fisica WHERE id = ? AND user_id = ?",
    req.params.id,
    DEMO_USER_ID,
  );

  if (!registro) {
    return res.status(404).json({ error: "Registro não encontrado." });
  }

  await db.run("DELETE FROM saude_fisica WHERE id = ?", req.params.id);
  res.status(204).send();
});

module.exports = { listar, criar, atualizar, remover };
