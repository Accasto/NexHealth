const path = require("path");
const fs = require("fs");
const sqlite3 = require("sqlite3");
const { open } = require("sqlite");
const env = require("../config/env");

let dbInstance = null;

async function getDb() {
  if (dbInstance) return dbInstance;

  fs.mkdirSync(path.dirname(env.dbPath), { recursive: true });

  dbInstance = await open({
    filename: env.dbPath,
    driver: sqlite3.Database,
  });

  await dbInstance.exec("PRAGMA foreign_keys = ON;");
  await dbInstance.exec("PRAGMA journal_mode = WAL;");
  await dbInstance.exec("PRAGMA busy_timeout = 5000;");

  return dbInstance;
}

module.exports = { getDb };
