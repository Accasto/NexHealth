const { verifyToken } = require("../services/token.service");

function authGuard(req, res, next) {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");

  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ error: "Token não informado." });
  }

  try {
    const payload = verifyToken(token);
    req.user = { id: payload.sub, name: payload.name, email: payload.email };
    next();
  } catch {
    res.status(401).json({ error: "Token inválido ou expirado." });
  }
}

module.exports = { authGuard };
