const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const env = require("./config/env");
const { notFoundHandler, errorHandler } = require("./middleware/errorHandler");
const fisicaRoutes = require("./routes/fisica.routes");
const alimentacaoRoutes = require("./routes/alimentacao.routes");
const emocionalRoutes = require("./routes/emocional.routes");
const agendaRoutes = require("./routes/agenda.routes");
const iaRoutes = require("./routes/ia.routes");
const authRoutes = require("./routes/auth.routes");
const contaRoutes = require("./routes/conta.routes");
const notificacoesRoutes = require("./routes/notificacoes.routes");

const app = express();

if (env.isProduction) {
  app.set("trust proxy", 1);
}

app.use(helmet());
app.use(cors({ origin: env.corsOrigin, credentials: true }));
app.use(express.json());

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 1000,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use("/api", apiLimiter);

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", ambiente: env.nodeEnv });
});

app.use("/api/fisica", fisicaRoutes);
app.use("/api/alimentacao", alimentacaoRoutes);
app.use("/api/emocional", emocionalRoutes);
app.use("/api/agenda", agendaRoutes);
app.use("/api/ia", iaRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/conta", contaRoutes);
app.use("/api/notificacoes", notificacoesRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
