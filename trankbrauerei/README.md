# Trankbrauerei

Lernspiel für Mathe, Klasse 5 und 6: Brüche kürzen, erweitern und addieren. Braumeisterin Kunigunde, eine Kröte mit Trichterhut, braut für das Brauereifest. Der Kessel fasst genau 1 Liter. Jeder Rechenfehler erhöht den Druck, beim dritten schäumt der Kessel über.

## Lernziele

- Brüche vollständig kürzen und erkennen, wann ein Bruch schon gekürzt ist
- Brüche auf einen vorgegebenen Nenner erweitern und erkennen, wann das nicht geht
- Gleichnamige und ungleichnamige Brüche addieren, die Summe kürzen
- Mehrere Brüche zu einem Ganzen zusammenstellen

## Aufbau

| Station | Inhalt | Pflicht | Aufgaben |
| --- | --- | --- | --- |
| 1 Etikettenkeller | Kürzen | 5 | 8 |
| 2 Messkammer | Erweitern | 5 | 8 |
| 3 Kleiner Kessel | Gleiche Nenner addieren | 4 | 6 |
| 4 Großer Braukessel | Verschiedene Nenner addieren, in vier Schritten | 4 | 8 |
| 5 Meistertrank | Aus sechs Zutaten drei für genau 1 Liter finden | 2 | 3 |

Eine Station öffnet sich, sobald die Pflichtaufgaben der vorigen gelöst sind. Mit „Alles freischalten“ ist sofort alles offen. Nach dem Meistertrank öffnet sich das geheime Labor mit vier Zusatzaufgaben ohne Druck.

**Druck:** Er gilt je Aufgabe, von 0 bis 3. Nach jedem Fehler kommt ein Hinweis, der zum Fehler passt, danach eine Rechenhilfe. Beim dritten Fehler schäumt der Kessel über. Das Kind räumt auf, indem es ein Beispiel mit Lücken ergänzt, und bekommt dann eine ähnliche Aufgabe.

**Braubericht:** Er zeigt je Fähigkeit, wie viele Aufgaben auf Anhieb gelöst wurden (ab 80 % Braumeister, ab 50 % Geselle, darunter Lehrling), dazu den häufigsten Fehler mit Beispiel, Übungsaufgaben und einen Satz für das Heft.

## Aufgaben ändern

- `js/aufgaben.js`: alle Aufgaben, Regale und Rezepte sowie die Pflichtzahlen
- `js/mathe.js`: Bruchrechnung, Prüfung der Antworten, Hinweise zu Fehlern, Ersatz- und Übungsaufgaben

Nach einer Änderung prüft `node tools/test.mjs`, ob alles stimmt, zum Beispiel ob jedes Regal genau eine Lösung hat.

## Grafiken

Kunigunde, Kessel, Flaschen und Geräte zeichnet `js/grafik.js` als Vektorgrafik. Die sieben Hintergründe liegen als WebP in `bilder/`. Sie wurden mit ChatGPT nach gezeichneten Vorlagen erstellt.

Hintergrund tauschen: Bild im Format 1536 × 1024 unter gleichem Namen in `bilder/` ablegen, bei anderem Dateityp die Endung in `bildDatei` in `js/buehne.js` anpassen. Die Wand muss bei 70 % der Bildhöhe enden, die Gegenstände stehen bei etwa 82 %.

## Daten

Gespeichert wird nur über `Lernspiele.schluessel`. Gemeldet werden gelöste Aufgaben, der Fortschritt und die Art eines Fehlers als feste Bezeichnung, etwa „Nenner addiert“. Eingetippte Zahlen und der Notizzettel werden weder gespeichert noch gemeldet.

`tools/` braucht das Spiel nicht. Der Ordner enthält den Test, die gezeichneten Vorlagen der Hintergründe und das Skript für das Vorschaubild.
