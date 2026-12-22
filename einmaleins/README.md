# Meister des 1x1

Mathe, Klasse 5 bis 10 (das große 1x1 auch darüber), Dauer beliebig. Jede richtige Aufgabe baut eine Etage, der Turm wächst ohne Ende.

- **Kleines 1x1**: bis 10 mal 10
- **Großes 1x1**: bis 20 mal 20, immer mit mindestens einer Zahl über 10
- Mal 1 und mal 10 kommen seltener. Falsch gelöste Aufgaben kommen nach 3 bis 5 anderen Aufgaben noch einmal und danach etwas öfter.
- Falsche Antwort: keine Etage verloren, die Serie reißt ab, die richtige Lösung wird kurz gezeigt.
- Alle 10 Etagen Fenster oder ein Balkon, alle 100 Etagen ein Ereignis mit Feuerwerk (Dachgarten, Flagge, Turmuhr mit echter Uhrzeit, Antenne, Sternwarte, bei 1000 eine Raketenrampe).
- Himmel: ab 200 Wolken, ab 500 Flugzeuge und Vögel, ab 1000 Weltraum mit Sternen und Mond.
- 10 richtige in Folge: Konfetti.
- Eingabe mit großem Ziffernfeld oder Tastatur. Den Turm kann man nach unten ziehen oder scrollen, um ihn sich anzusehen.

## Dateien

- `js/aufgaben.js` Aufgaben und Wiederholung
- `js/turm.js` Zeichnung von Turm und Himmel, Meilensteine
- `js/app.js` Startseite, Spiel, Anmeldung, Skyline
- `js/api.js` Verbindung zum Server
- `lehrkraft/` Lehrkraft-Bereich mit Login-Karten

## Ohne und mit Anmeldung

Ohne Server (zum Beispiel lokal mit dem normalen Vorschau-Server) läuft das Spiel ohne Anmeldung, der Turm bleibt im Browser (localStorage).
Sobald die Datenbank eingerichtet ist, erscheint „Mit Klassencode anmelden“, und der „?“-Knopf führt zum Lehrkraft-Bereich. Einrichtung: siehe `../datenbank/ANLEITUNG.md`.

Angemeldete Kinder schicken ihre Etagen in Paketen von 5 an den Server, außerdem nach kurzer Pause und beim Verlassen der Seite.
