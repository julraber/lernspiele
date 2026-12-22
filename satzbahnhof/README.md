# Der Satzbahnhof

Lernspiel für Deutsch, Klasse 6, etwa 45 Minuten: Satzglieder bestimmen.
Jeder Satz ist ein Güterzug. Die Lok ist das Prädikat, die Waggons sind die Satzglieder, eine Konjunktion ist ein Kupplungshaken.

- Gleis 1, Rangierschule: Kraftprobe, Umstellprobe (6 Züge), Drehscheibe (7 Sätze und Sortieraufgabe)
- Gleis 2, Kuppelhalle: 8 Sätze selbst in Waggons packen und abfertigen
- Gleis 3, Frachtkontrolle: 10 Züge mit Frageprobe, Maskulinprobe und Plakette
- Abschlusszug über das Viadukt, Urkunde mit Lehrkraft-Übersicht

## Dateien

- `js/saetze.js` enthält alle Sätze. Dort lassen sich Sätze ändern oder ergänzen.
- `tools/check.mjs` prüft die Sätze: `node tools/check.mjs`
- `BILDER.md` beschreibt die freiwilligen Bilder für den Ordner `bilder/`.

## Für Lehrkräfte

- Lehrkräfte schalten alles über den Schalter „Alles freischalten“ im Menü oben rechts frei (zu Beginn an).
- `?neustart` löscht den Spielstand auf diesem Gerät.
- Der Spielstand bleibt nur im Browser des Geräts (localStorage), es wird nichts verschickt.
