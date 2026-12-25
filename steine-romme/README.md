# SteineRommé

Legespiel für 2 bis 4 Personen, gegen den Computer oder online gegeneinander. Wer zuerst alle Steine vom eigenen Brett gelegt hat, gewinnt die Runde.

Das Spiel gehört zu den Fun Games (`"fach": "Fun Games"` in der `spiel.json`) und steht deshalb nicht in der Übersicht. Lehrkräfte finden es mit „Schabernack“ in der Spielesuche. Kinder brauchen das Codewort, das eine Lehrkraft für ihre Klasse vergeben hat, und nur solange die Fun Games dort eingeschaltet sind. Schaltet die Lehrkraft aus, schließt sich das Spiel, und der Server nimmt keine Züge mehr an.

## Inhalt

- 106 Steine: 1 bis 13 in vier Farben, jeder Stein zweimal, dazu 2 Joker
- Serien (eine Farbe, aufeinanderfolgend) und Reihen (eine Ziffer, verschiedene Farben), jeweils mindestens 3 Steine
- Beginnserie mit mindestens 30 Punkten. Beim Start der Partie wird festgelegt, ob Joker dabei mitzählen (Voreinstellung: nein). Danach darf der ganze Tisch umgebaut werden
- 2 Minuten je Zug. Danach bleibt der Umbau liegen, alle Steine ohne vollständige Gruppe kommen aufs Brett, dazu 3 Strafsteine
- Wertung über mehrere Runden, ein Joker auf dem Brett zählt 25 Punkte
- Das Brett hat zwei Reihen, die Steine stehen hinter einer Leiste. Erst füllt sich die obere, dann die untere Reihe, umstecken geht jederzeit
- Seit dem eigenen letzten Zug neu gelegte Steine leuchten schwach, umgelegte haben einen feinen Rand
- Die obere Leiste lässt sich im Spiel aus- und einblenden, am Handy ist sie dort von Anfang an ausgeblendet
- Gegen 1 bis 3 Computer in zwei Spielstärken. Die Partie wird auf dem Gerät gespeichert, die Uhr hält im Hintergrund an
- Online mit Lobby und vierstelligem Code. Mitspielen können nur Konten derselben Schule. Wer weg ist, wird vom Computer vertreten

Die vollständigen Regeln stehen im Spiel unter „Regeln“ (`js/anleitung.js`).

## Lernziele

- Folgen und Mengen erkennen, Zahlen im Kopf addieren
- mehrere Schritte vorausplanen und umordnen
- Regeln einhalten und miteinander spielen

## Aufbau

| Datei | Aufgabe |
| --- | --- |
| `js/regeln.js` | Steine, gültige Gruppen, Punkte |
| `js/partie.js` | Ablauf einer Partie: austeilen, legen, ziehen, Zeit, Wertung |
| `js/computer.js` | Computergegner |
| `js/legehilfe.js` | Einsortieren beim Ablegen, Größe der Steine, Verteilung der Gruppen auf dem Tisch |
| `js/tisch.js` | Spielfeld: ziehen, antippen, Tastatur, Uhr |
| `js/quellen.js` | Partie auf dem Gerät oder über den Server |
| `js/app.js` | Startseite, Lobby, Wertung |
| `js/steine.js`, `js/anleitung.js` | Aussehen der Steine, Regelfenster |
| `bilder/` | Vorder- und Rückseite der Steine, 300 × 400 Pixel |
| `/functions/api/steine-romme/[[pfad]].js` | Server für Partien zu mehreren |

Der Server benutzt dieselben Regeln aus `js/`. Er prüft jeden Zug selbst und verrät niemandem fremde Steine. Die Tabelle `steine_partien` legt er beim ersten Aufruf an. Gespeichert werden Namen und Spielstand, unbenutzte Partien werden nach 3 Stunden gelöscht.

## Anpassen

- **Zahlen der Regeln** (Zeit, Beginnserie, Strafsteine, Plätze): Konstanten oben in `js/regeln.js` und `js/partie.js`
- **Aussehen der Steine:** `bilder/stein-vorn.webp` und `bilder/stein-hinten.webp` ersetzen, Seitenverhältnis 3:4, Hintergrund durchsichtig. Die eingeprägten Ziffern und den Joker-Stern zeichnet `js/steine.js`, Farben und Rillenbreite stehen in `css/style.css`
- **Tisch und Brett:** `bilder/filz.webp`, `bilder/brett.webp` (die Rille muss genau in der Mitte liegen) und `bilder/leiste.webp` (ohne Rand zugeschnitten). Wie hell der Filz am Rand ist, bestimmt `--rand-hell` in `css/style.css`
- **Rückmeldungen:** Das Spiel meldet absichtlich nichts an die Auswertung für Lehrkräfte, es ist kein Lernspiel

## Tests

```
node steine-romme/tests/regeln.test.mjs
node steine-romme/tests/legehilfe.test.mjs
node steine-romme/tests/partien.test.mjs 10 einfach
node steine-romme/tests/partien.test.mjs 6 stark
node steine-romme/tests/server.test.mjs
```
