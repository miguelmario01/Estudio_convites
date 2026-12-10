-- Esquema para instalação nova. Para base existente, executar migracao-multieventos.sql uma única vez.
CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS events (
 id TEXT PRIMARY KEY, name TEXT NOT NULL, event_type TEXT NOT NULL,
 slug TEXT NOT NULL UNIQUE, config TEXT NOT NULL, timeline TEXT NOT NULL DEFAULT '[]', created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS invites (
 id TEXT PRIMARY KEY, name TEXT NOT NULL, guests INTEGER NOT NULL DEFAULT 1,
 pin TEXT NOT NULL UNIQUE, used_at INTEGER, created_at INTEGER NOT NULL,
 event_id TEXT NOT NULL DEFAULT 'principal'
);
CREATE INDEX IF NOT EXISTS idx_invites_pin ON invites(pin);
CREATE INDEX IF NOT EXISTS idx_invites_event ON invites(event_id);
CREATE TABLE IF NOT EXISTS photos (
 id TEXT PRIMARY KEY, name TEXT NOT NULL, object_key TEXT NOT NULL UNIQUE,
 content_type TEXT NOT NULL, created_at INTEGER NOT NULL,
 event_id TEXT NOT NULL DEFAULT 'principal'
);
CREATE TABLE IF NOT EXISTS rsvps (
 invite_id TEXT PRIMARY KEY, attending INTEGER NOT NULL DEFAULT 1,
 attendees INTEGER NOT NULL DEFAULT 1, note TEXT NOT NULL DEFAULT '', updated_at INTEGER NOT NULL,
 FOREIGN KEY(invite_id) REFERENCES invites(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_rsvps_attending ON rsvps(attending);
INSERT OR IGNORE INTO events(id,name,event_type,slug,config,timeline,created_at)
VALUES('principal','Evento principal','Outro','principal',
'{"theme":0,"ambient":"sparkles","intro":"envelope","wa":"244900000000","title":"Evento principal","sub":"Convidamos-o para uma celebração inesquecível","date":"2027-06-20T16:00","place":"Luanda, Angola"}',
'[]',CAST(strftime('%s','now') AS INTEGER)*1000);
