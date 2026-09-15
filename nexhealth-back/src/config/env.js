const path = require("path");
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
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  dbPath:
    process.env.DB_PATH ||
    path.join(__dirname, "..", "..", "data", "nexhealth.db"),
  corsOrigin: (process.env.CORS_ORIGIN || "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
  geminiApiKey: process.env.GEMINI_API_KEY || "",
};

module.exports = env;
