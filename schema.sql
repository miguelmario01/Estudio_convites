-- Executar uma vez na base de dados D1 do projeto.
CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
-- Eventos independentes (cada anfitrião tem página e gestão próprias).
CREATE TABLE IF NOT EXISTS events (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  type TEXT NOT NULL,
  honoree TEXT NOT NULL,
  title TEXT NOT NULL,
  date TEXT NOT NULL DEFAULT '',
  place TEXT NOT NULL DEFAULT '',
  guests_limit INTEGER NOT NULL DEFAULT 500,
  theme INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS invites (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  guests INTEGER NOT NULL DEFAULT 1,
  pin TEXT NOT NULL UNIQUE,
  used_at INTEGER,
  created_at INTEGER NOT NULL,
  event_id TEXT
);
CREATE INDEX IF NOT EXISTS idx_invites_pin ON invites(pin);
CREATE TABLE IF NOT EXISTS photos (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  object_key TEXT NOT NULL UNIQUE,
  content_type TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  event_id TEXT
);

-- RSVP: tabela adicional, não altera nem apaga convites existentes.
CREATE TABLE IF NOT EXISTS rsvps (
  invite_id TEXT PRIMARY KEY,
  attending INTEGER NOT NULL DEFAULT 1,
  attendees INTEGER NOT NULL DEFAULT 1,
  note TEXT NOT NULL DEFAULT '',
  updated_at INTEGER NOT NULL,
  FOREIGN KEY(invite_id) REFERENCES invites(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_rsvps_attending ON rsvps(attending);
