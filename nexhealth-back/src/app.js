const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const env = require("./config/env");
const { notFoundHandler, errorHandler } = require("./middleware/errorHandler");
const fisicaRoutes = require("./routes/fisica.routes");
const authRoutes = require("./routes/auth.routes");

const app = express();

app.use(helmet());
app.use(cors({ origin: env.corsOrigin, credentials: true }));
app.use(express.json());

// Limite geral para uso normal do app (usuários logados navegando)
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 1000,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use("/api", apiLimiter);

// Limite mais rígido só no login, pra travar tentativas de força bruta
// sem penalizar o restante da API
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Muitas tentativas de login. Tente novamente mais tarde." },
});
app.use("/api/auth/login", loginLimiter);

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", ambiente: env.nodeEnv });
});

app.use("/api/fisica", fisicaRoutes);
app.use("/api/auth", authRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
