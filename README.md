# Lernspiele

Startseite für alle Lernspiele. Jedes Spiel liegt in einem eigenen Ordner mit einer eigenen `index.html`. Die Seite braucht eine Anmeldung: erst die Schule wählen, dann Kinder mit Klassencode und PIN, Lehrkräfte mit Benutzername und Passwort. Einrichtung in `datenbank/ANLEITUNG.md`.

```
index.html        ← Startseite mit Anmeldung (Texte und Musik stehen oben in dieser Datei)
spiele.js         ← Spieleliste, wird bei jeder Veröffentlichung aus den spiel.json erzeugt
musik.js          ← Senderliste für den Musik-Player, wird aus den Ordnern in musik/ erzeugt
werkzeuge/        ← spieleliste.mjs, das Skript dafür (Build-Befehl bei Cloudflare)
gemeinsam/        ← Anmeldung, Leiste mit Menü und Musik, QR-Codes, Anbindung der Spiele (spiel.js)
lehrkraft/        ← Lehrkraft-Bereich: Klassen, Freischaltungen, Login-Karten, Konto, Schulen und Lehrkräfte
404.html          ← Seite für falsche Links
musik/            ← ein Unterordner pro Musikrichtung, zum Beispiel musik/Gemütlich/
schneeroboter/    ← erstes Spiel (MBI)
woerterwerkstatt/ ← Deutsch, Klasse 5
pronomen-detektive/ ← Deutsch, Klasse 6
satzbahnhof/       ← Deutsch, Klasse 6
flixo-praktikum/   ← MBI, Klasse 7 und 8 (Social Media, Bilder siehe flixo-praktikum/BILDER.md)
einmaleins/        ← Mathe, Meister des 1x1
oberstufenlektorat/ ← Deutsch, Klasse 11 und 12
functions/         ← Server-Schnittstelle für Anmeldung, Klassen und Spielstände (Cloudflare Pages Functions)
datenbank/         ← Tabellen und Einrichtungsanleitung für die Datenbank (ANLEITUNG.md)
```

## Hintergrundmusik

Jeder Unterordner von `musik/` ist ein Sender im Musik-Player, der Ordnername wird angezeigt. Ein neuer Sender: auf GitHub einen Ordner wie `musik/Klassik/` mit zwei, drei MP3-Dateien hochladen. Bei der nächsten Veröffentlichung baut Cloudflare daraus die Datei `musik.js` (dasselbe Skript wie für die Spieleliste), in `index.html` ist nichts einzutragen. Die Lieder eines Senders laufen in der Reihenfolge ihrer Dateinamen nacheinander und danach wieder von vorn, die Sender stehen alphabetisch. Erlaubt sind MP3, M4A, AAC, OGG, Opus und WAV, MP3 ist am sichersten.

Fehlt eine Datei, wird sie übersprungen. Fehlen alle Dateien eines Senders, verschwindet er aus der Auswahl. Fehlen alle, bleibt die Seite still und der Musik-Knopf wird ausgeblendet.

Fährt man mit der Maus über die Note oben in der Leiste, gleitet ein kleiner Player auf: Lautstärke, Pfeile zum Wechseln des Senders und die Note zum An- und Ausschalten. Auf Tablets öffnet ihn der erste Tipp auf die Note. Auf dem Handy stehen Musik, Lautstärke und Sender im Menü. Die Pfeile erscheinen erst, wenn es mindestens zwei Sender gibt.

Die Spiele öffnen sich innerhalb der Startseite, deshalb läuft die Musik beim Wechsel ins Spiel einfach weiter. Nach der Anmeldung ist sie zunächst aus. Ob die Musik an oder aus ist, wie laut und welcher Sender, merkt sich der Browser.

Achte bei der Musik auf die Rechte: Für eine öffentliche Seite eignet sich freie Musik, zum Beispiel unter einer Creative-Commons-Lizenz.

## Neues Spiel hinzufügen

1. Den Ordner des Spiels hochladen, zum Beispiel `bruchrechnen/` mit einer `index.html` darin. Direkt nach `<meta charset="utf-8">` gehört die Zeile `<script src="/gemeinsam/spiel.js"></script>`. Sie sorgt für Anmeldung, Leiste und dafür, dass Spielstände im Local Storage pro Kind auf dem Server gesichert werden. Den Speicher-Schlüssel im Spiel so bilden: `window.Lernspiele?.schluessel ? window.Lernspiele.schluessel('bruch-v1') : 'bruch-v1'`.
2. In denselben Ordner eine Datei `spiel.json` legen. Daraus entsteht die Karte auf der Startseite:

```json
{
  "titel": "Bruchrechen-Rallye",
  "beschreibung": "Brüche kürzen, erweitern und vergleichen.",
  "fach": "Mathe",
  "klassen": [6, 7],
  "dauer": "20 Min",
  "bild": "vorschau.svg",
  "symbol": "rechnen",
  "reihenfolge": 80,
  "sichtbar": true
}
```

Das war alles: Die `index.html` der Startseite bleibt, wie sie ist. Bei jeder Veröffentlichung sucht Cloudflare alle Ordner mit einer `spiel.json` und baut daraus die Datei `spiele.js` (Skript `werkzeuge/spieleliste.mjs`, in Cloudflare als Build-Befehl eingetragen). `spiele.js` nie von Hand bearbeiten, sie wird jedes Mal neu erzeugt.

- `bild` ist der Name des Vorschaubilds im Spielordner. Ohne Bild zeigt die Karte das `symbol`: roboter, rechnen, buch, sprache, globus, karte, labor, atom, code, musik, kunst, geschichte, idee oder spiel.
- `reihenfolge` legt die Position auf der Startseite fest, kleine Zahlen zuerst. Die vorhandenen Spiele haben 10, 20, … 70.
- Ausblenden: `"sichtbar": false`.
- Fun Games: `"fach": "Fun Games"`. Solche Spiele für zwischendurch stehen nicht in der Übersicht. Lehrkräfte finden sie mit „Schabernack“ in der Spielesuche. Kinder brauchen das Codewort, das eine Lehrkraft in der Klasse unter „Fun Games“ vergibt.
- In JSON stehen alle Texte in doppelten Anführungszeichen und nach dem letzten Eintrag kommt kein Komma. Ist die Datei fehlerhaft, fehlt nur dieses eine Spiel, die übrige Seite läuft weiter.
- Lokal ausprobieren: `node werkzeuge/spieleliste.mjs` erzeugt `spiele.js` auf dem eigenen Rechner.

Für das dunkle Design braucht das Spiel zusätzlich `<script src="/gemeinsam/thema.js"></script>` direkt nach `spiel.js` und am Ende seines Stylesheets einen Block `html.dunkel { … }`, der die Farb-Variablen für dunkle Flächen setzt. Vorlage: das Ende von `satzbahnhof/css/style.css`. Bilder und Spielinhalte bleiben hell.

Damit Lehrkräfte Fortschritt und Fehler sehen, meldet das Spiel drei Dinge über `window.Lernspiele` (bei Lehrkräften passiert dabei nichts):

- `Lernspiele.falsch(aufgabe, titel, antwort)` bei jeder falschen Antwort. `aufgabe` ist eine feste Kennung wie `level-3`, `titel` ein lesbarer Name. `antwort` nur bei festen Antwortmöglichkeiten (zum Beispiel „Dativobjekt“), nie bei selbst getipptem Text.
- `Lernspiele.geloest(aufgabe, titel)`, wenn die Aufgabe gelöst ist.
- `Lernspiele.fortschritt({ geloest, gesamt, sterne, sterneMax, stand })` beim Öffnen und nach jedem Speichern, zum Beispiel `{ geloest: 4, gesamt: 22, stand: 'Level 5: Slalom' }`.

Beispiele: `schneeroboter/js/app.js` und `schneeroboter/js/store.js`.

3. Unten auf „Commit changes“ klicken. Nach etwa einer Minute ist das Spiel auf der Seite. Lehrkräfte sehen es sofort, Kinder erst, wenn es für ihre Klasse freigeschaltet ist.

Mögliche Symbole: `roboter`, `rechnen`, `buch`, `sprache`, `globus`, `karte`, `labor`, `atom`, `code`, `musik`, `kunst`, `geschichte`, `idee`, `spiel`. Statt eines Symbols geht auch ein Bild: `bild: 'bruchrechnen/vorschau.png'` (Seitenverhältnis 2 : 1).

Ein Spiel vorübergehend ausblenden: `sichtbar: false`.

## Link nur für eine Klasse

Die Filter stehen in der Adresse. `…/?klasse=6` zeigt nur Spiele für Klasse 6, `…/?klasse=9&fach=Mathe` nur Mathe für Klasse 9. Nicht verwechseln mit `…/?code=K7B4QZ`: Diese Adresse steckt im QR-Code der Login-Karten und führt direkt zur Namensauswahl einer Klasse.

Wenn ein eingetragener Ordner online nicht gefunden wird, zeigt die Karte einen roten Hinweis.

## Impressum, Datenschutz und Sicherheit

- `rechtliches.html` enthält Impressum und Datenschutzerklärung. Oben in der Datei stehen im Block `ANGABEN` Name, Anschrift und E-Mail. Solange dort noch eckige Klammern stehen, sind die Stellen auf der Seite gelb markiert.
- Verlinkt ist die Seite unter der Anmeldung, oben links in der Übersicht und unten im Menü. Sie ist ohne Anmeldung erreichbar.
- `_headers` enthält Sicherheitsregeln für Cloudflare Pages. Strenge Regeln gelten für die Übersicht, `rechtliches.html`, `gemeinsam/`, `lehrkraft/` und die Spiele, die in `_headers` aufgeführt sind. Neue Spiele in anderen Ordnern sind davon nicht betroffen. Die Seite kann nicht in fremde Seiten eingebettet werden.
- Konten, Klassen und Spielstände liegen in einer Cloudflare-D1-Datenbank. Anleitung und Datenschutz-Hinweise stehen in `datenbank/ANLEITUNG.md`.
- Das Online-Duell lässt sich in `schneeroboter/js/duel.js` mit `ONLINE_DUELL = false` ausblenden. Dann kannst du in `rechtliches.html` den Abschnitt „Online-Duell zu zweit“ löschen.
