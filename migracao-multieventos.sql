-- MIGRAÇÃO SEGURA: executar UMA ÚNICA VEZ na base D1 existente.
-- Não apaga convites, confirmações, fotos ou definições.
CREATE TABLE IF NOT EXISTS events (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  event_type TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  config TEXT NOT NULL,
  timeline TEXT NOT NULL DEFAULT '[]',
  created_at INTEGER NOT NULL
);

-- Estas duas colunas devem ser adicionadas apenas uma vez.
ALTER TABLE invites ADD COLUMN event_id TEXT NOT NULL DEFAULT 'principal';
ALTER TABLE photos ADD COLUMN event_id TEXT NOT NULL DEFAULT 'principal';

-- O evento antigo passa a ser o evento principal; todos os dados existentes
-- continuam associados a ele sem alterar os IDs ou os PINs.
INSERT OR IGNORE INTO events(id,name,event_type,slug,config,timeline,created_at)
SELECT 'principal',
       COALESCE(json_extract(value,'$.title'),'Evento principal'),
       COALESCE(json_extract(value,'$.eventType'),'Outro'),
       'principal', value,
       COALESCE((SELECT value FROM settings WHERE key='timeline'),'[]'),
       CAST(strftime('%s','now') AS INTEGER)*1000
FROM settings WHERE key='config';

-- Se a instalação ainda não tinha configurações, cria uma base inicial.
INSERT OR IGNORE INTO events(id,name,event_type,slug,config,timeline,created_at)
VALUES('principal','Evento principal','Outro','principal',
'{"theme":0,"ambient":"sparkles","intro":"envelope","wa":"244900000000","title":"Evento principal","sub":"Convidamos-o para uma celebração inesquecível","date":"2027-06-20T16:00","place":"Luanda, Angola"}',
'[]',CAST(strftime('%s','now') AS INTEGER)*1000);
