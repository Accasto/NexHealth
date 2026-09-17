const { pool } = require("../db/connection");

function sanitizarInput(valor) {
  if (typeof valor !== "string") return valor;
  return valor
    .trim()
    .replace(/[<>"']/g, "")
    .substring(0, 255);
}

// Exigências: 8+ caracteres, maiúscula, minúscula, número, símbolo
function validarSenhaForte(senha) {
  if (!senha || typeof senha !== "string") return false;
  if (senha.length < 8) return false;

  const temMaiuscula = /[A-Z]/.test(senha);
  const temMinuscula = /[a-z]/.test(senha);
  const temNumero = /\d/.test(senha);
  const temSimbolo = /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(senha);

  return temMaiuscula && temMinuscula && temNumero && temSimbolo;
}

function obterErroSenhaFraca() {
  return "A senha deve ter 8+ caracteres, com maiúscula, minúscula, número e símbolo (!@#$%^&*).";
}

// Verifica se a conta está bloqueada; desbloqueia sozinho se o tempo já passou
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

  if (bloqueado && new Date(bloqueado_ate) <= new Date()) {
    await pool.query(
      "UPDATE users SET bloqueado = FALSE, bloqueado_ate = NULL, tentativas_falhas = 0 WHERE id = $1",
      [userId],
    );
  }

  return { bloqueado: false };
}

// Registra a tentativa e bloqueia por 15 minutos após 5 falhas seguidas
async function registrarTentativaLogin(userId, email, sucesso, ipAddress) {
  await pool.query(
    `INSERT INTO tentativas_login (user_id, email, ip_address, sucesso)
     VALUES ($1, $2, $3, $4)`,
    [userId, email, ipAddress, sucesso],
  );

  if (!userId) return; // usuário nem existe, nada a bloquear

  if (!sucesso) {
    await pool.query(
      "UPDATE users SET tentativas_falhas = tentativas_falhas + 1, ultima_tentativa = NOW() WHERE id = $1",
      [userId],
    );

    const resultado = await pool.query(
      "SELECT tentativas_falhas FROM users WHERE id = $1",
      [userId],
    );

    if (resultado.rows[0].tentativas_falhas >= 5) {
      const bloqueadoAte = new Date(Date.now() + 15 * 60 * 1000);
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

const DIAS_RETENCAO_TENTATIVAS = 90;

async function purgarTentativasAntigas() {
  const resultado = await pool.query(
    `DELETE FROM tentativas_login
     WHERE created_at < NOW() - INTERVAL '${DIAS_RETENCAO_TENTATIVAS} days'`,
  );
  return resultado.rowCount;
}

module.exports = {
  sanitizarInput,
  validarSenhaForte,
  obterErroSenhaFraca,
  verificarBloqueio,
  registrarTentativaLogin,
  purgarTentativasAntigas,
  DIAS_RETENCAO_TENTATIVAS,
};
