CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    tentativas_falhas INTEGER NOT NULL DEFAULT 0,
    ultima_tentativa TIMESTAMPTZ,
    bloqueado BOOLEAN NOT NULL DEFAULT FALSE,
    bloqueado_ate TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS tentativas_login (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users (id) ON DELETE CASCADE,
    email VARCHAR(150),
    ip_address VARCHAR(45),
    sucesso BOOLEAN NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS agenda (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    titulo VARCHAR(150) NOT NULL,
    especialidade VARCHAR(100),
    data_hora TIMESTAMPTZ NOT NULL,
    local VARCHAR(150),
    observacoes TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'agendado',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS saude_fisica (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    data DATE NOT NULL,
    sono_horas NUMERIC(4, 2),
    agua_litros NUMERIC(4, 2),
    peso_kg NUMERIC(5, 2),
    exercicio_tipo VARCHAR(60),
    exercicio_min INTEGER,
    observacoes VARCHAR(500),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS saude_emocional (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    data DATE NOT NULL,
    humor INTEGER NOT NULL,
    estresse INTEGER,
    nota TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ia_mensagens (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    role VARCHAR(10) NOT NULL CHECK (role IN ('user', 'assistant')),
    conteudo TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS reset_senha_tokens (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    token_hash VARCHAR(64) NOT NULL,
    expira_em TIMESTAMPTZ NOT NULL,
    usado BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS alimentacao (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    data DATE NOT NULL,
    refeicao VARCHAR(30) NOT NULL,
    descricao TEXT NOT NULL,
    estimativa_nutricional JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE alimentacao
    ADD COLUMN IF NOT EXISTS estimativa_nutricional JSONB;

CREATE TABLE IF NOT EXISTS refresh_tokens (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    token_hash VARCHAR(64) NOT NULL UNIQUE,
    revogado BOOLEAN NOT NULL DEFAULT FALSE,
    expira_em TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS notificacoes (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    tipo VARCHAR(50) NOT NULL,
    data_referencia DATE NOT NULL,
    titulo VARCHAR(120) NOT NULL,
    conteudo TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (user_id, tipo, data_referencia)
);

CREATE INDEX IF NOT EXISTS idx_tentativas_login_user ON tentativas_login (user_id);

CREATE INDEX IF NOT EXISTS idx_agenda_user ON agenda (user_id);

CREATE INDEX IF NOT EXISTS idx_saude_fisica_user ON saude_fisica (user_id);

CREATE INDEX IF NOT EXISTS idx_saude_emocional_user ON saude_emocional (user_id);

CREATE INDEX IF NOT EXISTS idx_ia_mensagens_user ON ia_mensagens (user_id);

CREATE INDEX IF NOT EXISTS idx_reset_tokens_user ON reset_senha_tokens (user_id);

CREATE INDEX IF NOT EXISTS idx_alimentacao_user ON alimentacao (user_id);

CREATE INDEX IF NOT EXISTS idx_refresh_tokens_user ON refresh_tokens (user_id);

CREATE INDEX IF NOT EXISTS idx_notificacoes_user_created
    ON notificacoes (user_id, created_at DESC);