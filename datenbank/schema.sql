-- Datenbank der Lernspiele (Cloudflare D1, SQLite)
-- Gemeinsame Anmeldung für alle Spiele: Lehrkräfte, Klassen und Kurse, Kinder, freigeschaltete Spiele.
--
-- Neue Datenbank: diese Datei einmal komplett in die D1-Konsole kopieren und ausführen.
-- Bestehende Datenbank aus der Zeit vor der gemeinsamen Anmeldung: stattdessen neuaufbau.sql ausführen.
--
-- Gespeichert werden nur: Namen der Schulen, Benutzername und Anzeigename der Lehrkräfte, Klassen- oder Kursname
-- mit Abiturjahrgang, Spitzname der Kinder, gehashte Passwörter und PINs, welche Spiele eine
-- Klasse spielen darf, beim Meister des 1x1 die Etagenzahl und pro Tag die Zahl der erledigten
-- Aufgaben und Fehler (nur für Lehrkräfte der Klasse sichtbar) und der Spielstand jedes Spiels.

-- Schulen. Neue Schulen legt nur der Superadmin an.
CREATE TABLE IF NOT EXISTS schulen (
  id          INTEGER PRIMARY KEY,
  name        TEXT    NOT NULL UNIQUE COLLATE NOCASE,
  erstellt_am INTEGER NOT NULL
);
INSERT OR IGNORE INTO schulen (id, name, erstellt_am)
  VALUES (1, 'Staatliches Gymnasium „Wilhelm von Humboldt“ Nordhausen', CAST(strftime('%s', 'now') AS INTEGER) * 1000);

-- Lehrkräfte. Es gibt keine Registrierung: Die erste Lehrkraft entsteht über die Einrichtung und ist
-- Superadmin (ist_superadmin = 1). Alle weiteren legt sie oder ein Schuladmin (ist_admin = 1) an.
CREATE TABLE IF NOT EXISTS lehrkraefte (
  id               INTEGER PRIMARY KEY,
  schule_id        INTEGER NOT NULL DEFAULT 1,   -- gehört zu schulen.id
  benutzername     TEXT    NOT NULL UNIQUE COLLATE NOCASE, -- ab der zweiten Schule mit Vorsatz, z. B. '2:mueller'
  anzeigename      TEXT    NOT NULL,
  passwort_hash    TEXT    NOT NULL,             -- pbkdf2$Runden$Salz$Hash
  ist_admin        INTEGER NOT NULL DEFAULT 0,   -- Schuladmin: verwaltet die Lehrkräfte der eigenen Schule
  ist_superadmin   INTEGER NOT NULL DEFAULT 0,   -- verwaltet alle Schulen und ernennt Schuladmins
  passwort_neu     INTEGER NOT NULL DEFAULT 1,   -- 1 = muss beim nächsten Anmelden ein eigenes Passwort wählen
  fehlversuche     INTEGER NOT NULL DEFAULT 0,
  gesperrt_bis     INTEGER NOT NULL DEFAULT 0,   -- Zeit in Millisekunden
  erstellt_am      INTEGER NOT NULL,
  letzte_anmeldung INTEGER
);
CREATE INDEX IF NOT EXISTS lehrkraefte_schule ON lehrkraefte(schule_id);

-- Klassen und Kurse. Sie hängen am Abiturjahrgang: Die 6.2 im Schuljahr 2026/27 ist intern
-- der Jahrgang 2033, Zug 2. Am 1. August zählt die Anzeige von selbst eine Stufe hoch.
CREATE TABLE IF NOT EXISTS klassen (
  id           INTEGER PRIMARY KEY,
  schule_id    INTEGER NOT NULL DEFAULT 1,       -- gehört zu schulen.id
  art          TEXT    NOT NULL CHECK (art IN ('klasse', 'kurs')),
  abi_jahr     INTEGER NOT NULL,
  zug          TEXT,                             -- bei Klassen, z. B. '2' oder 'a'
  kursname     TEXT,                             -- bei Kursen, z. B. 'De eA 1'
  schluessel   TEXT    NOT NULL UNIQUE,          -- vereinheitlicht gegen doppelte Klassen, z. B. '2033-2', ab der zweiten Schule mit Vorsatz '2:2033-2'
  code         TEXT    NOT NULL UNIQUE,          -- Klassencode für die Kinder, z. B. K7B4QZ
  erstellt_von INTEGER REFERENCES lehrkraefte(id) ON DELETE SET NULL,
  erstellt_am  INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS klassen_schule ON klassen(schule_id);

-- Welche Lehrkräfte zu einer Klasse gehören. Jede Lehrkraft darf jeder Klasse beitreten.
CREATE TABLE IF NOT EXISTS klasse_lehrkraefte (
  klasse_id    INTEGER NOT NULL REFERENCES klassen(id) ON DELETE CASCADE,
  lehrkraft_id INTEGER NOT NULL REFERENCES lehrkraefte(id) ON DELETE CASCADE,
  seit         INTEGER NOT NULL,
  PRIMARY KEY (klasse_id, lehrkraft_id)
);
CREATE INDEX IF NOT EXISTS klasse_lehrkraefte_lk ON klasse_lehrkraefte(lehrkraft_id);

-- Freigeschaltete Spiele pro Klasse, mit Einstellungen des Spiels (JSON)
CREATE TABLE IF NOT EXISTS klasse_spiele (
  klasse_id     INTEGER NOT NULL REFERENCES klassen(id) ON DELETE CASCADE,
  spiel         TEXT    NOT NULL,                -- Ordnername, z. B. 'satzbahnhof'
  freigeschaltet INTEGER NOT NULL DEFAULT 1,
  von           INTEGER REFERENCES lehrkraefte(id) ON DELETE SET NULL,
  am            INTEGER NOT NULL,
  einstellungen TEXT    NOT NULL DEFAULT '{}',
  PRIMARY KEY (klasse_id, spiel)
);

-- Schülerinnen und Schüler: nur Spitzname und PIN-Hash, dazu die Etagen im Meister des 1x1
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

-- Spielstände der Kinder, damit es auf jedem Gerät an derselben Stelle weitergeht
CREATE TABLE IF NOT EXISTS spielstaende (
  schueler_id INTEGER NOT NULL REFERENCES schueler(id) ON DELETE CASCADE,
  spiel       TEXT    NOT NULL,                  -- Ordnername, z. B. 'satzbahnhof'
  daten       TEXT    NOT NULL,                  -- Fortschritt des Spiels (JSON)
  geaendert   INTEGER NOT NULL,
  PRIMARY KEY (schueler_id, spiel)
);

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

-- Meister des 1x1: erledigte Aufgaben und Fehler pro Kind, Tag und 1x1 (nach 400 Tagen gelöscht)
CREATE TABLE IF NOT EXISTS tagesstatistik (
  schueler_id INTEGER NOT NULL REFERENCES schueler(id) ON DELETE CASCADE,
  tag         TEXT    NOT NULL,
  modus       TEXT    NOT NULL,
  aufgaben    INTEGER NOT NULL DEFAULT 0,
  fehler      INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (schueler_id, tag, modus)
);

-- Oberstufenlektorat: unbekannte Antworten, anonym (ohne Namen, Klasse oder Konto)
CREATE TABLE IF NOT EXISTS lektorat_antworten (
  aufgabe TEXT    NOT NULL,
  antwort TEXT    NOT NULL,
  anzahl  INTEGER NOT NULL DEFAULT 1,
  zuerst  INTEGER NOT NULL,
  zuletzt INTEGER NOT NULL,
  PRIMARY KEY (aufgabe, antwort)
);

-- Fortschritt je Kind und Spiel, wie das Spiel ihn selbst zusammenfasst
CREATE TABLE IF NOT EXISTS fortschritt (
  schueler_id INTEGER NOT NULL REFERENCES schueler(id) ON DELETE CASCADE,
  spiel       TEXT    NOT NULL,
  geloest     INTEGER NOT NULL DEFAULT 0,   -- gelöste Level oder Aufgaben
  gesamt      INTEGER NOT NULL DEFAULT 0,
  sterne      INTEGER NOT NULL DEFAULT 0,
  sterne_max  INTEGER NOT NULL DEFAULT 0,
  stand       TEXT    NOT NULL DEFAULT '',  -- z. B. „Level 7: Slalom“
  geaendert   INTEGER NOT NULL,
  PRIMARY KEY (schueler_id, spiel)
);

-- Versuche und Fehler je Kind und Aufgabe. Wird am 1. August gelöscht.
CREATE TABLE IF NOT EXISTS aufgaben_statistik (
  schueler_id INTEGER NOT NULL REFERENCES schueler(id) ON DELETE CASCADE,
  spiel       TEXT    NOT NULL,
  aufgabe     TEXT    NOT NULL,
  titel       TEXT    NOT NULL DEFAULT '',
  versuche    INTEGER NOT NULL DEFAULT 0,
  fehler      INTEGER NOT NULL DEFAULT 0,
  geloest     INTEGER NOT NULL DEFAULT 0,
  zuletzt     INTEGER NOT NULL,
  PRIMARY KEY (schueler_id, spiel, aufgabe)
);

-- Falsch gewählte Antworten aus festen Auswahllisten (kein Freitext). Wird am 1. August gelöscht.
CREATE TABLE IF NOT EXISTS antwort_statistik (
  schueler_id INTEGER NOT NULL REFERENCES schueler(id) ON DELETE CASCADE,
  spiel       TEXT    NOT NULL,
  aufgabe     TEXT    NOT NULL,
  antwort     TEXT    NOT NULL,
  anzahl      INTEGER NOT NULL DEFAULT 1,
  zuletzt     INTEGER NOT NULL,
  PRIMARY KEY (schueler_id, spiel, aufgabe, antwort)
);
