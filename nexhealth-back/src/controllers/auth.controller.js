const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const { pool } = require("../db/connection");
const env = require("../config/env");
const { asyncHandler } = require("../utils/asyncHandler");
const { signToken } = require("../services/token.service");
const { sendPasswordResetEmail } = require("../services/passwordResetEmail");
const {
  sanitizarInput,
  validarSenhaForte,
  obterErroSenhaFraca,
  verificarBloqueio,
  registrarTentativaLogin,
  emitirRefreshToken,
  rotacionarRefreshToken,
  revogarRefreshToken,
  revogarTodosRefreshTokens,
  BCRYPT_ROUNDS,
} = require("../utils/authSecurity");

const HASH_TEMPO_CONSTANTE = bcrypt.hashSync("comparacao-de-tempo-constante", BCRYPT_ROUNDS);

const registrar = asyncHandler(async (req, res) => {
  const name = sanitizarInput(req.body.name);
  const email = sanitizarInput(req.body.email)?.toLowerCase();
  const { password } = req.body;

  if (!validarSenhaForte(password)) {
    return res.status(400).json({ error: obterErroSenhaFraca() });
  }

  const existente = await pool.query("SELECT id FROM users WHERE email = $1", [email]);
  if (existente.rows.length > 0) {
    return res.status(409).json({ error: "Já existe uma conta com esse e-mail." });
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  const resultado = await pool.query(
    "INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id, name, email",
    [name, email, passwordHash],
  );

  const user = resultado.rows[0];
  const accessToken = signToken(user);
  const refreshToken = await emitirRefreshToken(user.id);

  res.status(201).json({ user, accessToken, refreshToken });
});

const login = asyncHandler(async (req, res) => {
  const email = sanitizarInput(req.body.email)?.toLowerCase();
  const { password } = req.body;
  const ipAddress = req.ip;

  const resultado = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
  if (resultado.rows.length === 0) {
    await bcrypt.compare(password || "", HASH_TEMPO_CONSTANTE);
    await registrarTentativaLogin(null, email, false, ipAddress);
    return res.status(401).json({ error: "E-mail ou senha inválidos." });
  }

  const row = resultado.rows[0];

  const { bloqueado, bloqueado_ate } = await verificarBloqueio(row.id);
  if (bloqueado) {
    const tempoAte = new Date(bloqueado_ate).toLocaleString("pt-BR");
    return res.status(429).json({ error: `Conta bloqueada. Tente novamente após ${tempoAte}.` });
  }

  const senhaValida = await bcrypt.compare(password, row.password_hash);
  if (!senhaValida) {
    await registrarTentativaLogin(row.id, email, false, ipAddress);
    return res.status(401).json({ error: "E-mail ou senha inválidos." });
  }

  await registrarTentativaLogin(row.id, email, true, ipAddress);

  const user = { id: row.id, name: row.name, email: row.email };
  const accessToken = signToken(user);
  const refreshToken = await emitirRefreshToken(user.id);

  res.json({ user, accessToken, refreshToken });
});

const me = asyncHandler(async (req, res) => {
  res.json({ user: req.user });
});

const refresh = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;

  const resultado = await rotacionarRefreshToken(refreshToken);
  if (!resultado) {
    return res.status(401).json({ error: "Sessão expirada. Faça login novamente." });
  }

  const accessToken = signToken(resultado.user);
  res.json({ user: resultado.user, accessToken, refreshToken: resultado.refreshToken });
});

const logout = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;
  if (refreshToken) {
    await revogarRefreshToken(refreshToken);
  }
  res.status(204).send();
});

const esqueciSenha = asyncHandler(async (req, res) => {
  const email = sanitizarInput(req.body.email)?.toLowerCase();
  const MENSAGEM_PADRAO = {
    mensagem: "Se esse e-mail estiver cadastrado, enviamos um link de recuperação.",
  };

  const resultado = await pool.query("SELECT id FROM users WHERE email = $1", [email]);
  if (resultado.rows.length === 0) {
    return res.json(MENSAGEM_PADRAO);
  }

  const userId = resultado.rows[0].id;
  const tokenPlano = crypto.randomBytes(32).toString("hex");
  const tokenHash = crypto.createHash("sha256").update(tokenPlano).digest("hex");
  const expiraEm = new Date(Date.now() + 30 * 60 * 1000);

  await pool.query(
    "INSERT INTO reset_senha_tokens (user_id, token_hash, expira_em) VALUES ($1, $2, $3)",
    [userId, tokenHash, expiraEm],
  );

  const origemFrontend = req.get("origin");
  const frontendUrl = env.corsOrigin.includes(origemFrontend)
    ? origemFrontend
    : env.frontendUrl;
  const link = `${frontendUrl.replace(/\/+$/, "")}/redefinir-senha?token=${tokenPlano}`;
  try {
    await sendPasswordResetEmail({ to: email, link });
  } catch (erroEnvio) {
    await pool.query(
      "DELETE FROM reset_senha_tokens WHERE token_hash = $1 AND usado = FALSE",
      [tokenHash],
    );
    throw erroEnvio;
  }

  res.json(MENSAGEM_PADRAO);
});

const redefinirSenha = asyncHandler(async (req, res) => {
  const { token, novaSenha } = req.body;

  if (!validarSenhaForte(novaSenha)) {
    return res.status(400).json({ error: obterErroSenhaFraca() });
  }

  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
  const resultado = await pool.query(
    `UPDATE reset_senha_tokens
     SET usado = TRUE
     WHERE token_hash = $1 AND usado = FALSE AND expira_em > NOW()
     RETURNING user_id`,
    [tokenHash],
  );

  if (resultado.rows.length === 0) {
    return res.status(400).json({ error: "Link inválido ou expirado. Solicite um novo." });
  }

  const { user_id: userId } = resultado.rows[0];
  const novoHash = await bcrypt.hash(novaSenha, BCRYPT_ROUNDS);

  await pool.query(
    "UPDATE users SET password_hash = $1, tentativas_falhas = 0, bloqueado = FALSE, bloqueado_ate = NULL WHERE id = $2",
    [novoHash, userId],
  );
  await revogarTodosRefreshTokens(userId);

  res.json({ mensagem: "Senha redefinida com sucesso." });
});

module.exports = {
  registrar,
  login,
  me,
  refresh,
  logout,
  esqueciSenha,
  redefinirSenha,
};
