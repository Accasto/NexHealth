const fs = require("fs");
const path = require("path");
const { pool } = require("./connection");

async function migrate() {
  const sqlPath = path.join(__dirname, "..", "..", "database.sql");
  const sql = fs.readFileSync(sqlPath, "utf8");
  await pool.query(sql);
  console.log("Migração concluída.");
}

if (require.main === module) {
  migrate()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error("Falha na migração:", error);
      process.exit(1);
    });
}

module.exports = { migrate };
