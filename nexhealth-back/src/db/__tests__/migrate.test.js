const fs = require("fs");
const path = require("path");

jest.mock("../connection", () => ({
  pool: { query: jest.fn().mockResolvedValue({}) },
}));

const { pool } = require("../connection");
const { migrate } = require("../migrate");

describe("migrate", () => {
  test("lê database.sql e executa seu conteúdo no banco", async () => {
    const sqlPath = path.join(__dirname, "..", "..", "..", "database.sql");
    const sql = fs.readFileSync(sqlPath, "utf8");

    await expect(migrate()).resolves.toBeUndefined();

    expect(pool.query).toHaveBeenCalledTimes(1);
    expect(pool.query).toHaveBeenCalledWith(sql);
  });
});
