# Tresorknacker

Mathe, Klasse 5 und 6, etwa 45 Minuten. Die Waschbärin Frieda Falz knackt mit den Kindern die Tresore im alten Bankhaus Primus. Jedes Schloss öffnet sich nur mit Teilbarkeitsregeln, Primzahlen oder Primfaktoren.

## Lernziele

- Teilbarkeit durch 2, 5 und 10 an der Endziffer erkennen
- Teilbarkeit durch 3 und 9 mit der Quersumme prüfen
- Primzahlen bis 100 sicher erkennen (1 ist keine Primzahl, 2 ist eine)
- Zahlen in Primfaktoren zerlegen, in beliebiger Reihenfolge
- Mehrere Eigenschaften kombinieren und Zahlen ausschließen
- Werkstatt: Produkte aus Primfaktoren bilden, Eindeutigkeit der Zerlegung begründen

## Aufbau

| Stockwerk | Thema | Pflicht | Gesamt |
|---|---|---|---|
| 1 Schließfächer | Endziffern: 2, 5, 10 oder keine | 5 | 8 Fächer |
| 2 Zahlenrad | Quersumme: alle passenden Ziffern markieren | 4 | 7 Schlösser |
| 3 Lasergitter | Einziger Weg über Primzahlplatten | 1 | 2 Räume |
| 4 Zahnradwerk | Primfaktorzerlegung mit Zahnrädern (Blender 4, 6, 9) | 4 | 8 Türen |
| 5 Haupttresor | Je ein Rätsel A und B, ausgelost aus 36 Codes | 1 | 1 Tresor |
| Werkstatt | 3 Aufträge und ein eigener Tresor zum Tauschen | – | – |

Ein Stockwerk öffnet sich, sobald die Pflichtaufgaben des darunterliegenden gelöst sind. Lehrkräfte mit „Alles frei“ können sofort überall hin.

Hilfe kommt in drei Stufen: beim ersten Fehler eine Rückmeldung, beim zweiten ein Werkzeug (Endziffern-Lupe, Quersummen-Waage, Prüflupe, Regelkarte, Notizzettel-Filter), beim dritten rechnet Frieda eine ähnliche Aufgabe vor. „Auf Anhieb“ zählt nur der erste Versuch ohne Hilfe. Wer die festen Aufgaben gelöst hat, bekommt neu erzeugte Übungsaufgaben.

Der Werkstattbericht zeigt je Fähigkeit „Sicher“, „Fast sicher“ oder „Noch üben“ (ab 80 % / 50 bis 80 % / darunter auf Anhieb, beim Lasergitter höchstens 1 / 2 bis 4 / ab 5 Laser je Raum), dazu einen eigenen Fehler mit passender Übung. Es gibt keine Rangliste.

## Wo was im Code steht

- `js/aufgaben.js`: alle festen Aufgaben und Texte (Fächer, Schlösser, Laserräume, Türen, Rätsel A und B, Werkstattaufträge)
- `js/mathe.js`: Rechenlogik, Prüfungen, Rückmeldetexte und Zufallsaufgaben. Lösungen werden immer berechnet, nie eingetragen.
- `js/grafik.js`: alle Bilder als SVG (Gewölbe, Tresortür, Zahnräder, Frieda in fünf Haltungen)
- `js/stock1.js` bis `js/stock5.js`, `js/werkstatt.js`, `js/bericht.js`: die Seiten
- `js/maschine.js`: Zahnradmaschine für Stockwerk 4 und die Werkstatt
- `js/speicher.js`: Spielstand im `localStorage` (Schlüssel über `Lernspiele.schluessel('tresorknacker-v1')`) und Meldungen an die Plattform
- `js/ui.js`: gemeinsame Bausteine (Seitenkopf, Friedas Sprechblase, Hilfestufen, Icons)
- `css/style.css`: helles und dunkles Design, Gewölbe und Papier bleiben in beiden gleich
- `tools/test.mjs`: Prüft alle Aufgaben gegen die Regeln. Aufruf: `node tools/test.mjs`

Neue Aufgaben kommen in `js/aufgaben.js`. Der Test meldet, wenn ein Laserraum mehr als einen Weg hat oder ein Rätsel nicht genau eine Lösung.
