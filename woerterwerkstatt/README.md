# Die Wörterwerkstatt

Deutsch für Klasse 5, etwa 45 Minuten. Mia, Ben und Lea machen einen Ausflug zur Burg. In jeder Szene bestimmen die Kinder ein markiertes Wort und verändern es dann nach einem Auftrag. Das Bild passt sich an: Aus drei Hunden wird einer, aus „gestern“ wird „jetzt“, ein Turm wird höher.

## Inhalt

| Kapitel | Ort | Was geübt wird |
| --- | --- | --- |
| 1 Verben | Wald | Tempus, Person, Numerus bestimmen und Verben umformen |
| 2 Substantive | Wiese | Kasus, Numerus, Genus bestimmen und Substantive umformen |
| 3 Adjektive | Burghof | Steigerbarkeit und Steigerungsstufe, Türme vergleichen, sortieren |
| 4 Pronomen | Burgzimmer | Pronomenart bestimmen, Bezug im Bild antippen, Pronomen einsetzen |
| 5 Burgfest | Abend | alles gemischt |

24 Szenen mit je zwei Schritten (Bestimmen, Verändern). Dazu kommen:

- **Merkzettel** mit den Regeln zu jedem Kapitel
- **Geschichtenbuch**: alle geschafften Szenen als zusammenhängende Geschichte, auch zum Ausdrucken
- **Satzbaukasten** für alle, die früher fertig sind (wird nach Kapitel 2 frei): Wer, wann, welches Verb, wie viele Hunde. Satz und Bild entstehen sofort.

Für jede Szene gibt es bis zu drei Sterne: einen fürs Schaffen und je einen, wenn ein Schritt beim ersten Versuch stimmt. Nach zwei Fehlversuchen kann man sich die Lösung zeigen lassen.

## Für die Lehrkraft

- Lehrkräfte schalten alles über den Schalter „Alles freischalten“ im Menü oben rechts frei (zu Beginn an).
- `…/woerterwerkstatt/?neustart` löscht den Fortschritt in diesem Browser.
- Der Fortschritt wird nur im Browser gespeichert, nichts verlässt das Gerät.

## Dateien

- `js/scenes.js`: alle Sätze, Aufträge, Antworten, Tipps und der Merkzettel. Hier lassen sich Texte ändern.
- `js/art.js`: alle Zeichnungen (Figuren, Tiere, Orte) als SVG
- `js/stage.js`: die Bühne, die zwischen zwei Bildern weich überblendet
- `js/app.js`: Ablauf, Startseite, Geschichtenbuch
- `js/baukasten.js`: Satzbaukasten mit Verbformen
- `tools/check.mjs`: prüft nach Änderungen alle Szenen. Aufruf mit Node: `node tools/check.mjs`
