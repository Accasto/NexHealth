const { pool } = require("../db/connection");
const { asyncHandler } = require("../utils/asyncHandler");
const { gerarRelatorioDiario: gerarTextoRelatorioDiario } = require("../services/relatorioDiario.service");

const listarNotificacoes = asyncHandler(async (req, res) => {
  const resultado = await pool.query(
    `SELECT id, tipo, data_referencia, titulo, conteudo, created_at
     FROM notificacoes
     WHERE user_id = $1
     ORDER BY created_at DESC
     LIMIT 50`,
    [req.user.id],
  );
  res.json(resultado.rows);
});

const gerarRelatorioDiario = asyncHandler(async (req, res) => {
  const { data, timeZone = "UTC" } = req.body;
  const conteudo = await gerarTextoRelatorioDiario(req.user.id, data, timeZone);
  const resultado = await pool.query(
    `INSERT INTO notificacoes (user_id, tipo, data_referencia, titulo, conteudo)
     VALUES ($1, 'relatorio_diario_ia', $2, 'Relatório diário da IA', $3)
     ON CONFLICT (user_id, tipo, data_referencia)
     DO UPDATE SET conteudo = EXCLUDED.conteudo, created_at = NOW()
     RETURNING id, tipo, data_referencia, titulo, conteudo, created_at`,
    [req.user.id, data, conteudo],
  );
  res.json(resultado.rows[0]);
});

module.exports = { listarNotificacoes, gerarRelatorioDiario };
