const { verifyToken } = require("../services/token.service");
const { pool } = require("../db/connection");

async function authGuard(req, res, next) {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");

  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ error: "Token não informado." });
  }

  try {
    const payload = verifyToken(token);
    const resultado = await pool.query(
      "SELECT id, name, email FROM users WHERE id = $1",
      [payload.sub],
    );

    if (resultado.rows.length === 0) {
      return res.status(401).json({ error: "Token inválido ou expirado." });
    }

    req.user = resultado.rows[0];
    next();
  } catch {
    res.status(401).json({ error: "Token inválido ou expirado." });
  }
}

module.exports = { authGuard };
