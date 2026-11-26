const { pool } = require("../db/connection");
const { asyncHandler } = require("../utils/asyncHandler");
const { emitirAtualizacao } = require("../utils/socketEvents");

const listar = asyncHandler(async (req, res) => {
  const resultado = await pool.query(
    "SELECT * FROM alimentacao WHERE user_id = $1 ORDER BY data DESC, id DESC",
    [req.user.id],
  );
  res.json(resultado.rows);
});

const criar = asyncHandler(async (req, res) => {
  const { data, refeicao, descricao } = req.body;

  const resultado = await pool.query(
    `INSERT INTO alimentacao (user_id, data, refeicao, descricao)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [req.user.id, data, refeicao, descricao],
  );

  emitirAtualizacao(req, "alimentacao", "criado", resultado.rows[0]);
  res.status(201).json(resultado.rows[0]);
});

const atualizar = asyncHandler(async (req, res) => {
  const existenteRes = await pool.query(
    "SELECT * FROM alimentacao WHERE id = $1 AND user_id = $2",
    [req.params.id, req.user.id],
  );
  const existente = existenteRes.rows[0];

  if (!existente) {
    return res.status(404).json({ error: "Registro não encontrado." });
  }

  const data = req.body.data !== undefined ? req.body.data : existente.data;
  const refeicao = req.body.refeicao !== undefined ? req.body.refeicao : existente.refeicao;
  const descricao =
    req.body.descricao !== undefined ? req.body.descricao : existente.descricao;

  const resultado = await pool.query(
    `UPDATE alimentacao SET data = $1, refeicao = $2, descricao = $3
     WHERE id = $4 AND user_id = $5
     RETURNING *`,
    [data, refeicao, descricao, req.params.id, req.user.id],
  );

  emitirAtualizacao(req, "alimentacao", "atualizado", resultado.rows[0]);
  res.json(resultado.rows[0]);
});

const remover = asyncHandler(async (req, res) => {
  const existente = await pool.query(
    "SELECT id FROM alimentacao WHERE id = $1 AND user_id = $2",
    [req.params.id, req.user.id],
  );

  if (existente.rows.length === 0) {
    return res.status(404).json({ error: "Registro não encontrado." });
  }

  await pool.query("DELETE FROM alimentacao WHERE id = $1 AND user_id = $2", [
    req.params.id,
    req.user.id,
  ]);
  emitirAtualizacao(req, "alimentacao", "removido", { id: Number(req.params.id) });
  res.status(204).send();
});

module.exports = { listar, criar, atualizar, remover };
