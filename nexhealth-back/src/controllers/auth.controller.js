const bcrypt = require("bcryptjs");
const { getDb } = require("../db/connection");
const { asyncHandler } = require("../utils/asyncHandler");
const { signToken } = require("../services/token.service");

const registrar = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  const db = await getDb();

  const existente = await db.get("SELECT id FROM users WHERE email = ?", email);
  if (existente) {
    return res
      .status(409)
      .json({ error: "Já existe uma conta com esse e-mail." });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const result = await db.run(
    "INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)",
    name,
    email,
    passwordHash,
  );

  const user = { id: result.lastID, name, email };
  const token = signToken(user);

  res.status(201).json({ user, token });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const db = await getDb();

  const row = await db.get("SELECT * FROM users WHERE email = ?", email);
  if (!row) {
    return res.status(401).json({ error: "E-mail ou senha inválidos." });
  }

  const senhaValida = await bcrypt.compare(password, row.password_hash);
  if (!senhaValida) {
    return res.status(401).json({ error: "E-mail ou senha inválidos." });
  }

  const user = { id: row.id, name: row.name, email: row.email };
  const token = signToken(user);

  res.json({ user, token });
});

const me = asyncHandler(async (req, res) => {
  res.json({ user: req.user });
});

module.exports = { registrar, login, me };
