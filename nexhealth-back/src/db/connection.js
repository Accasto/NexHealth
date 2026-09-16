const { Pool } = require("pg");
const env = require("../config/env");

const pool = new Pool({
  host: env.db.host,
  port: env.db.port,
  database: env.db.database,
  user: env.db.user,
  password: env.db.password,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});

pool
  .connect()
  .then((client) => {
    client.release();
    console.log("✅ NexHealth conectado ao PostgreSQL!");
  })
  .catch((err) => console.error("❌ Erro ao conectar ao banco:", err.message));

module.exports = { pool };
