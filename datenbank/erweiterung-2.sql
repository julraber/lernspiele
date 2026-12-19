-- Erweiterung 2 für „Meister des 1x1“ (Dezember 2026)
-- Für eine Datenbank, die schon mit schema.sql angelegt wurde. Einmal in der D1-Konsole ausführen.
-- Neu: Die Lehrkraft wählt pro Klasse, welches 1x1 geübt wird, und sieht eine Fehlerauswertung pro Tag.

-- Welches 1x1 die Klasse übt: 'beide', 'klein' oder 'gross'
ALTER TABLE klassen ADD COLUMN modus TEXT NOT NULL DEFAULT 'beide';
-- 1 = beim großen 1x1 kommen auch Aufgaben aus dem kleinen 1x1 vor
ALTER TABLE klassen ADD COLUMN gross_mit_klein INTEGER NOT NULL DEFAULT 0;

-- Erledigte Aufgaben und Fehler pro Kind, Tag und 1x1. Nur für die Lehrkraft sichtbar,
-- wird nach 400 Tagen automatisch gelöscht.
CREATE TABLE IF NOT EXISTS tagesstatistik (
  schueler_id INTEGER NOT NULL REFERENCES schueler(id) ON DELETE CASCADE,
  tag         TEXT    NOT NULL,                -- z. B. 2026-12-19
  modus       TEXT    NOT NULL,                -- 'klein' oder 'gross'
  aufgaben    INTEGER NOT NULL DEFAULT 0,      -- richtig und falsch zusammen
  fehler      INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (schueler_id, tag, modus)
);
CREATE INDEX IF NOT EXISTS tagesstatistik_tag ON tagesstatistik(tag);
