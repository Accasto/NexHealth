const { Pool, types } = require("pg");
const env = require("../config/env");

// Por padrão o driver "pg" converte colunas DATE em objeto Date do JS.
// Ao virar JSON, esse objeto ganha hora e fuso (ex: "2026-09-17T00:00:00.000Z"),
// quebrando qualquer código no front que espera "AAAA-MM-DD" puro (como o
// r.data.split("-") usado nas telas de física e alimentação). OID 1082 = date.
types.setTypeParser(1082, (val) => val);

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
