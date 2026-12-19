-- Datenbank für „Meister des 1x1“ (Cloudflare D1, SQLite)
-- Einmal komplett in die D1-Konsole kopieren und ausführen. Mehrfaches Ausführen schadet nicht.
--
-- Gespeichert werden nur: Benutzername und Anzeigename der Lehrkräfte, Klassenname,
-- Spitzname der Kinder, gehashte Passwörter und PINs, die Etagenzahl und pro Tag
-- die Zahl der erledigten Aufgaben und Fehler (nur für die Lehrkraft sichtbar).
--
-- Bestehende Datenbank von vor Dezember 2026? Dann stattdessen erweiterung-2.sql ausführen.

-- Lehrkräfte. Es gibt keine Registrierung: Die erste Lehrkraft entsteht über die Einrichtung,
-- alle weiteren legt eine Lehrkraft mit Verwaltungsrecht (ist_admin = 1) an.
CREATE TABLE IF NOT EXISTS lehrkraefte (
  id               INTEGER PRIMARY KEY,
  benutzername     TEXT    NOT NULL UNIQUE COLLATE NOCASE,
  anzeigename      TEXT    NOT NULL,
  passwort_hash    TEXT    NOT NULL,             -- pbkdf2$Runden$Salz$Hash
  ist_admin        INTEGER NOT NULL DEFAULT 0,
  passwort_neu     INTEGER NOT NULL DEFAULT 1,   -- 1 = muss beim nächsten Anmelden ein eigenes Passwort wählen
  fehlversuche     INTEGER NOT NULL DEFAULT 0,
  gesperrt_bis     INTEGER NOT NULL DEFAULT 0,   -- Zeit in Millisekunden
  erstellt_am      INTEGER NOT NULL,
  letzte_anmeldung INTEGER
);

-- Klassen gehören genau einer Lehrkraft
CREATE TABLE IF NOT EXISTS klassen (
  id           INTEGER PRIMARY KEY,
  lehrkraft_id INTEGER NOT NULL REFERENCES lehrkraefte(id) ON DELETE CASCADE,
  name         TEXT    NOT NULL,
  code         TEXT    NOT NULL UNIQUE,          -- z. B. TURM-7B4K
  rangliste    INTEGER NOT NULL DEFAULT 1,       -- 1 = Skyline für die Kinder sichtbar
  erstellt_am  INTEGER NOT NULL,
  modus        TEXT    NOT NULL DEFAULT 'beide', -- welches 1x1: 'beide', 'klein' oder 'gross'
  gross_mit_klein INTEGER NOT NULL DEFAULT 0     -- 1 = beim großen 1x1 auch Aufgaben aus dem kleinen
);
CREATE INDEX IF NOT EXISTS klassen_lehrkraft ON klassen(lehrkraft_id);

-- Schülerinnen und Schüler: nur Spitzname, PIN-Hash und Etagen
CREATE TABLE IF NOT EXISTS schueler (
  id            INTEGER PRIMARY KEY,
  klasse_id     INTEGER NOT NULL REFERENCES klassen(id) ON DELETE CASCADE,
  name          TEXT    NOT NULL,
  pin_hash      TEXT    NOT NULL,                -- hmac$Salz$Hash
  etagen_klein  INTEGER NOT NULL DEFAULT 0,
  etagen_gross  INTEGER NOT NULL DEFAULT 0,
  -- Schutz gegen automatisches Hochzählen: ein Guthaben, das sich mit der Zeit auffüllt
  guthaben      REAL    NOT NULL DEFAULT 30,
  guthaben_zeit INTEGER NOT NULL DEFAULT 0,
  fehlversuche  INTEGER NOT NULL DEFAULT 0,
  gesperrt_bis  INTEGER NOT NULL DEFAULT 0,
  erstellt_am   INTEGER NOT NULL,
  UNIQUE (klasse_id, name)
);
CREATE INDEX IF NOT EXISTS schueler_klasse ON schueler(klasse_id);

-- Angemeldete Geräte. Gespeichert wird nur ein Hash des Schlüssels.
CREATE TABLE IF NOT EXISTS sitzungen (
  token_hash TEXT    PRIMARY KEY,
  art        TEXT    NOT NULL CHECK (art IN ('lehrkraft', 'schueler')),
  konto_id   INTEGER NOT NULL,
  laeuft_ab  INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS sitzungen_konto ON sitzungen(art, konto_id);

-- Bremse gegen zu viele Versuche von einer Adresse (Klassencodes raten, Anmelden)
CREATE TABLE IF NOT EXISTS drosselung (
  schluessel    TEXT    PRIMARY KEY,
  fenster_start INTEGER NOT NULL,
  anzahl        INTEGER NOT NULL
);

-- Erledigte Aufgaben und Fehler pro Kind, Tag und 1x1 (nur für die Lehrkraft, nach 400 Tagen gelöscht)
CREATE TABLE IF NOT EXISTS tagesstatistik (
  schueler_id INTEGER NOT NULL REFERENCES schueler(id) ON DELETE CASCADE,
  tag         TEXT    NOT NULL,
  modus       TEXT    NOT NULL,
  aufgaben    INTEGER NOT NULL DEFAULT 0,
  fehler      INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (schueler_id, tag, modus)
);
CREATE INDEX IF NOT EXISTS tagesstatistik_tag ON tagesstatistik(tag);
