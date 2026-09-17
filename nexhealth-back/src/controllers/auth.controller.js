const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const { pool } = require("../db/connection");
const env = require("../config/env");
const { asyncHandler } = require("../utils/asyncHandler");
const { signToken } = require("../services/token.service");
const {
  sanitizarInput,
  validarSenhaForte,
  obterErroSenhaFraca,
  verificarBloqueio,
  registrarTentativaLogin,
} = require("../utils/authSecurity");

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

  const passwordHash = await bcrypt.hash(password, 12);
  const resultado = await pool.query(
    "INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id, name, email",
    [name, email, passwordHash],
  );

  const user = resultado.rows[0];
  const token = signToken(user);

  res.status(201).json({ user, token });
});

const login = asyncHandler(async (req, res) => {
  const email = sanitizarInput(req.body.email)?.toLowerCase();
  const { password } = req.body;
  const ipAddress = req.ip;

  const resultado = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
  if (resultado.rows.length === 0) {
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
  const token = signToken(user);

  res.json({ user, token });
});

const me = asyncHandler(async (req, res) => {
  res.json({ user: req.user });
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

  const link = `${env.frontendUrl}/redefinir-senha?token=${tokenPlano}`;
  
  console.log(`Link de recuperação de senha para ${email}: ${link}`);

  res.json(MENSAGEM_PADRAO);
});

const redefinirSenha = asyncHandler(async (req, res) => {
  const { token, novaSenha } = req.body;

  if (!validarSenhaForte(novaSenha)) {
    return res.status(400).json({ error: obterErroSenhaFraca() });
  }

  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
  const resultado = await pool.query(
    `SELECT id, user_id FROM reset_senha_tokens
     WHERE token_hash = $1 AND usado = FALSE AND expira_em > NOW()`,
    [tokenHash],
  );

  if (resultado.rows.length === 0) {
    return res.status(400).json({ error: "Link inválido ou expirado. Solicite um novo." });
  }

  const { id: tokenId, user_id: userId } = resultado.rows[0];
  const novoHash = await bcrypt.hash(novaSenha, 12);

  await pool.query(
    "UPDATE users SET password_hash = $1, tentativas_falhas = 0, bloqueado = FALSE, bloqueado_ate = NULL WHERE id = $2",
    [novoHash, userId],
  );
  await pool.query("UPDATE reset_senha_tokens SET usado = TRUE WHERE id = $1", [tokenId]);

  res.json({ mensagem: "Senha redefinida com sucesso." });
});

module.exports = { registrar, login, me, esqueciSenha, redefinirSenha };
