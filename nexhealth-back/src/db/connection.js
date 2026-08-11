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

    return dbInstance;
}

module.exports = { getDb };
