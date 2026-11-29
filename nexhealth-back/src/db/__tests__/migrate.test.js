process.env.DB_NAME = process.env.DB_NAME_TEST || "nexhealth_test";

const fs = require("fs");
const path = require("path");
const { pool } = require("../connection");
const { migrate } = require("../migrate");

afterAll(async () => {
  await pool.end();
});

describe("migrate", () => {
  test("database.sql existe e pode ser executado", async () => {
    const sqlPath = path.join(__dirname, "..", "..", "..", "database.sql");
    expect(fs.existsSync(sqlPath)).toBe(true);
    await expect(migrate()).resolves.toBeUndefined();

    const tabela = await pool.query(
      "SELECT to_regclass('public.refresh_tokens') AS nome",
    );
    expect(tabela.rows[0].nome).toBe("refresh_tokens");
  });
});
