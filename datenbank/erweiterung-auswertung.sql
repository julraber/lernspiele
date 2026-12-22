-- Auswertung für Lehrkräfte: Fortschritt und Fehler aus allen Spielen (Dezember 2026)
-- Einmal komplett in die D1-Konsole kopieren und ausführen. Zweimal ausführen schadet nicht.
-- Es wird nichts gelöscht, nur drei Tabellen kommen dazu.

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
