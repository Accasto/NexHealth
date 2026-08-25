const { getDb } = require("./connection");

const statements = [
  `CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS agenda (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    titulo TEXT NOT NULL,
    especialidade TEXT,
    data_hora TEXT NOT NULL,
    local TEXT,
    observacoes TEXT,
    status TEXT NOT NULL DEFAULT 'agendado',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS saude_fisica (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    data TEXT NOT NULL,
    sono_horas REAL,
    agua_litros REAL,
    passos INTEGER,
    peso_kg REAL,
    exercicio_tipo TEXT,
    exercicio_min INTEGER,
    observacoes TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS saude_emocional (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    data TEXT NOT NULL,
    humor INTEGER NOT NULL,
    estresse INTEGER,
    nota TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS ia_mensagens (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
    conteudo TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE INDEX IF NOT EXISTS idx_agenda_user ON agenda(user_id)`,
  `CREATE INDEX IF NOT EXISTS idx_saude_fisica_user ON saude_fisica(user_id)`,
  `CREATE INDEX IF NOT EXISTS idx_saude_emocional_user ON saude_emocional(user_id)`,
  `CREATE INDEX IF NOT EXISTS idx_ia_mensagens_user ON ia_mensagens(user_id)`,
];

async function ensureFisicaColumns(db) {
  const columns = await db.all("PRAGMA table_info(saude_fisica)");
  const existing = new Set(columns.map((column) => column.name));

  const missing = [
    ["exercicio_tipo", "TEXT"],
    ["exercicio_min", "INTEGER"],
  ];

  for (const [name, type] of missing) {
    if (!existing.has(name)) {
      await db.exec(`ALTER TABLE saude_fisica ADD COLUMN ${name} ${type}`);
    }
  }
}

async function seedDemoUser(db) {
  await db.run(
    `INSERT OR IGNORE INTO users (id, name, email, password_hash)
     VALUES (1, 'Usuário Demo', 'demo@nexhealth.local', 'sem-senha-fase-atual')`,
  );
}

async function migrate() {
  const db = await getDb();
  for (const statement of statements) {
    await db.exec(statement);
  }
  await ensureFisicaColumns(db);
  await seedDemoUser(db);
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
