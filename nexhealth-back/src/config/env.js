require("dotenv").config({ quiet: true });

function required(name, fallback) {
  const value = process.env[name] ?? fallback;
  if (value === undefined) {
    throw new Error(`Variável de ambiente ausente: ${name}`);
  }
  return value;
}

const isProduction = process.env.NODE_ENV === "production";

const env = {
  nodeEnv: process.env.NODE_ENV || "development",
  isProduction,
  port: Number(process.env.PORT) || 3333,
  jwtSecret: required(
    "JWT_SECRET",
    isProduction ? undefined : "dev-secret-troque-em-producao",
  ),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "30m",
  refreshTokenDias: Number(process.env.REFRESH_TOKEN_DIAS) || 30,
  db: {
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT) || 5432,
    database: process.env.DB_NAME || "nexhealth",
    user: process.env.DB_USER || "postgres",
    password: process.env.DB_PASSWORD || "",
  },
  corsOrigin: (process.env.CORS_ORIGIN || "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
  geminiApiKey: process.env.GEMINI_API_KEY || "",
  geminiModel: process.env.GEMINI_MODEL || "gemini-3.8-flash",
  geminiFallbackModel: process.env.GEMINI_FALLBACK_MODEL || "gemini-2.5-flash",
  geminiTimeoutMs: Number(process.env.GEMINI_TIMEOUT_MS) || 15000,
  geminiCooldownMs: process.env.GEMINI_COOLDOWN_MS === undefined ? 300000 : Number(process.env.GEMINI_COOLDOWN_MS),
  ollamaEnabled: process.env.OLLAMA_ENABLED !== "false",
  ollamaUrl: (process.env.OLLAMA_URL || "http://localhost:11434").replace(/\/+$/, ""),
  ollamaModel: process.env.OLLAMA_MODEL || "llama3.2:3b",
  ollamaNumCtx: Number(process.env.OLLAMA_NUM_CTX) || 4096,
  ollamaKeepAlive: process.env.OLLAMA_KEEP_ALIVE || "30m",
  ollamaTimeoutMs: Number(process.env.OLLAMA_TIMEOUT_MS) || 120000,
  frontendUrl: process.env.FRONTEND_URL || "http://localhost:5173",
};

module.exports = env;
