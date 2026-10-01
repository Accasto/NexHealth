const { Pool, types } = require("pg");
const env = require("../config/env");

types.setTypeParser(1082, (val) => val);
types.setTypeParser(1700, (val) => (val === null ? null : parseFloat(val)));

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
    console.log("Conectou no Postgre");
  })
  .catch((err) => console.error("❌ Erro ao conectar ao banco:", err.message));

module.exports = { pool };
