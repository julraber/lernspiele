# Dein Praktikum bei Flixo

MBI für Klasse 7 und 8, etwa 45 Minuten. Einstiegsspiel zu 2.2.3 Social Media. Die Schülerinnen und Schüler machen ein Praktikum bei der erfundenen Social-Media-App Flixo und erleben die Inhalte der Stunden 16 bis 21, bevor sie im Unterricht drankommen.

## Ablauf

| Abteilung | Stunde | Was passiert | Fachbegriffe |
| --- | --- | --- | --- |
| 1 Entwicklung | 16 | App aus Funktionen bauen, Testlauf, Inhalte sortieren | User Generated Content, Profil, Vernetzung, Interaktion |
| 2 Feed-Team | 17 | Vier Tage lang Mias Feed nach ihren Signalen zusammenstellen, Filterblase erkennen | Algorithmus, Signale, Personalisierung, Verweildauer, Filterblase |
| 3 Klebe-Labor | 18 | Streak, Endlos-Scrollen, Autoplay und Push-Nachrichten am Handy erkennen, Chancen und Risiken sortieren | Suchtmechanismen und die vier Tricks |
| 4 Profil-Studio | 19 | 3 von 7 Momenten aus Noahs Tag posten, Profil und ganzen Tag vergleichen | Selbstdarstellung, Fremdwahrnehmung, Vergleichsdruck, Filter |
| 5 Werbeabteilung | 20 und 21 | Influencer-Posts auf Werbung prüfen, aus Jonas’ Daten ein Nutzerprofil bauen | Kennzeichnung, Schleichwerbung, Tracking, zielgerichtete Werbung |
| Abschluss | | Drei Vorschläge für ein faireres Flixo, Praktikumszeugnis zum Drucken | alle |

Auf dem Praktikumsausweis können die Schülerinnen und Schüler über einen Klick auf das Bild einen eigenen Avatar gestalten (männlich, weiblich oder divers; bei divers stehen alle Möglichkeiten zur Wahl, Hintergrund, Hautfarbe, Oberteil, Frisur, Haarfarbe, Augen, Nase, Lippen, dazu Bart oder Rouge, Lidschatten und Lippenstift). Der Avatar steht auch im Zeugnis. Die Zeichnungen stehen in `js/avatar.js`.

Jede Abteilung schaltet die nächste frei. Bis zu 3 Sterne pro Abteilung (15 insgesamt): 3 Sterne bei höchstens einem Fehler, 2 bei höchstens drei. Für jede geschaffte Abteilung gibt es einen Stempel auf dem Praktikumsausweis.

## Für die Lehrkraft

- Die folgenden Befehle stehen nur hier und nicht im Spiel. Lehrkräfte schalten alles über den Schalter „Alles freischalten“ im Menü oben rechts frei (zu Beginn an). Dann steht bei fehlenden Bildern auch der Dateiname. `?neustart` löscht den Fortschritt.
- Alles wird nur im Browser gespeichert, auch der Name auf dem Ausweis.
- App, Personen, Influencer und Marken sind frei erfunden.

## Bilder

Die Illustrationen liegen in `bilder/`. Welche Dateien es gibt und mit welchen Beschreibungen man sie bei ChatGPT erzeugt, steht in `BILDER.md`. Solange ein Bild fehlt, zeigt das Spiel eine ruhige graue Fläche, es funktioniert also auch ohne Bilder.

## Texte ändern

Alle Texte stehen in `js/content.js`. Danach prüft `node tools/check.mjs`, ob alles zusammenpasst (eine richtige Antwort pro Frage, keine Ausrufezeichen in Interface-Texten, jedes Bild in `BILDER.md` beschrieben) und welche Bilder noch fehlen.

Gestaltung nach den Regeln von [unslop](https://github.com/heydamir/unslop) von Damir Sokolovsky (CC BY 4.0).
