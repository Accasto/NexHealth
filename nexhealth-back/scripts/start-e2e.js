require("dotenv").config({ quiet: true });

process.env.NODE_ENV = "test";
process.env.DB_NAME = process.env.DB_NAME_TEST || "nexhealth_test";
process.env.PORT = "3334";
process.env.OLLAMA_URL = "http://127.0.0.1:11435";
process.env.OLLAMA_MODEL = "nexhealth-e2e-stub";
process.env.CORS_ORIGIN = "http://localhost:5174";
process.env.FRONTEND_URL = "http://localhost:5174";

require("../src/index");
