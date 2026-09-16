const bcrypt = require("bcryptjs");
const { pool } = require("../db/connection");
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

module.exports = { registrar, login, me };
