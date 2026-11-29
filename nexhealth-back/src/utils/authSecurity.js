const crypto = require("crypto");
const { pool } = require("../db/connection");
const env = require("../config/env");

const MINUTOS_BLOQUEIO = 15;
const TENTATIVAS_MAXIMAS = 5;
const DIAS_RETENCAO_TENTATIVAS = 90;
const BCRYPT_ROUNDS = 12;
const REGEX_SIMBOLO = /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/;

function sanitizarInput(valor) {
  if (typeof valor !== "string") return valor;
  return valor.trim().substring(0, 255);
}

function validarSenhaForte(senha) {
  if (!senha || typeof senha !== "string") return false;
  if (senha.length < 6 || senha.length > 16) return false;

  return (
    /[A-Z]/.test(senha) &&
    /[a-z]/.test(senha) &&
    /\d/.test(senha) &&
    REGEX_SIMBOLO.test(senha)
  );
}

function obterErroSenhaFraca() {
  return "A senha deve ter entre 6 e 16 caracteres, com maiúscula, minúscula, número e símbolo (!@#$%^&*).";
}

async function verificarBloqueio(userId) {
  const resultado = await pool.query(
    "SELECT bloqueado, bloqueado_ate FROM users WHERE id = $1",
    [userId],
  );
  if (resultado.rows.length === 0) return { bloqueado: false };

  const { bloqueado, bloqueado_ate } = resultado.rows[0];
  if (bloqueado && new Date(bloqueado_ate) > new Date()) {
    return { bloqueado: true, bloqueado_ate };
  }

  if (bloqueado) {
    await pool.query(
      "UPDATE users SET bloqueado = FALSE, bloqueado_ate = NULL, tentativas_falhas = 0 WHERE id = $1",
      [userId],
    );
  }

  return { bloqueado: false };
}

async function registrarTentativaLogin(userId, email, sucesso, ipAddress) {
  await pool.query(
    `INSERT INTO tentativas_login (user_id, email, ip_address, sucesso)
     VALUES ($1, $2, $3, $4)`,
    [userId, email, ipAddress, sucesso],
  );

  if (!userId) return;

  if (!sucesso) {
    const resultado = await pool.query(
      `UPDATE users SET tentativas_falhas = tentativas_falhas + 1, ultima_tentativa = NOW()
       WHERE id = $1
       RETURNING tentativas_falhas`,
      [userId],
    );

    if (resultado.rows[0].tentativas_falhas >= TENTATIVAS_MAXIMAS) {
      const bloqueadoAte = new Date(Date.now() + MINUTOS_BLOQUEIO * 60 * 1000);
      await pool.query(
        "UPDATE users SET bloqueado = TRUE, bloqueado_ate = $1 WHERE id = $2",
        [bloqueadoAte, userId],
      );
    }
  } else {
    await pool.query(
      "UPDATE users SET tentativas_falhas = 0, ultima_tentativa = NOW() WHERE id = $1",
      [userId],
    );
  }
}

async function purgarTentativasAntigas() {
  const resultado = await pool.query(
    `DELETE FROM tentativas_login
     WHERE created_at < NOW() - INTERVAL '${DIAS_RETENCAO_TENTATIVAS} days'`,
  );
  return resultado.rowCount;
}

function hashToken(tokenPlano) {
  return crypto.createHash("sha256").update(tokenPlano).digest("hex");
}

async function emitirRefreshToken(userId) {
  const tokenPlano = crypto.randomBytes(40).toString("hex");
  const expiraEm = new Date(Date.now() + env.refreshTokenDias * 24 * 60 * 60 * 1000);

  await pool.query(
    "INSERT INTO refresh_tokens (user_id, token_hash, expira_em) VALUES ($1, $2, $3)",
    [userId, hashToken(tokenPlano), expiraEm],
  );

  return tokenPlano;
}

async function rotacionarRefreshToken(tokenPlano) {
  const tokenHash = hashToken(tokenPlano);
  const client = await pool.connect();

  try {
    await client.query("BEGIN");
    const resultado = await client.query(
      `SELECT rt.id, rt.user_id, u.name, u.email
       FROM refresh_tokens rt
       JOIN users u ON u.id = rt.user_id
       WHERE rt.token_hash = $1 AND rt.revogado = FALSE AND rt.expira_em > NOW()
       FOR UPDATE OF rt`,
      [tokenHash],
    );

    if (resultado.rows.length === 0) {
      await client.query("ROLLBACK");
      return null;
    }

    const { id: tokenId, user_id: userId, name, email } = resultado.rows[0];
    await client.query("UPDATE refresh_tokens SET revogado = TRUE WHERE id = $1", [tokenId]);

    const novoTokenPlano = crypto.randomBytes(40).toString("hex");
    const expiraEm = new Date(Date.now() + env.refreshTokenDias * 24 * 60 * 60 * 1000);
    await client.query(
      "INSERT INTO refresh_tokens (user_id, token_hash, expira_em) VALUES ($1, $2, $3)",
      [userId, hashToken(novoTokenPlano), expiraEm],
    );
    await client.query("COMMIT");

    return { user: { id: userId, name, email }, refreshToken: novoTokenPlano };
  } catch (erro) {
    await client.query("ROLLBACK");
    throw erro;
  } finally {
    client.release();
  }
}

async function revogarRefreshToken(tokenPlano) {
  await pool.query(
    "UPDATE refresh_tokens SET revogado = TRUE WHERE token_hash = $1",
    [hashToken(tokenPlano)],
  );
}

async function purgarRefreshTokensAntigos() {
  const resultado = await pool.query(
    "DELETE FROM refresh_tokens WHERE revogado = TRUE OR expira_em < NOW()",
  );
  return resultado.rowCount;
}

async function revogarTodosRefreshTokens(userId) {
  await pool.query(
    "UPDATE refresh_tokens SET revogado = TRUE WHERE user_id = $1 AND revogado = FALSE",
    [userId],
  );
}

async function buscarUsuarioComSenha(userId) {
  const resultado = await pool.query(
    "SELECT password_hash FROM users WHERE id = $1",
    [userId],
  );
  return resultado.rows[0] || null;
}

module.exports = {
  sanitizarInput,
  validarSenhaForte,
  obterErroSenhaFraca,
  verificarBloqueio,
  registrarTentativaLogin,
  purgarTentativasAntigas,
  DIAS_RETENCAO_TENTATIVAS,
  BCRYPT_ROUNDS,
  emitirRefreshToken,
  rotacionarRefreshToken,
  revogarRefreshToken,
  revogarTodosRefreshTokens,
  purgarRefreshTokensAntigos,
  buscarUsuarioComSenha,
};
