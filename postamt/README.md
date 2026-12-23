# Das Pinguin-Postamt

Lernspiel für Deutsch, Klasse 6, etwa 45 Minuten plus offene Zusatzaufgabe.

Ein Schneesturm hat die Post am Südpol durcheinandergebracht. Die Kinder helfen Postmeisterin Frieda Flosse aus und sortieren Päckchen nach Satzgliedern in Postfächer. Für jedes richtige Päckchen gibt es einen Eisblock, nach jeder Schicht wächst das Postamt.

## Lernziele

- Satzglieder sicher und zügig bestimmen: Subjekt, Akkusativ-, Dativ- und Genitivobjekt, adverbiale Bestimmungen (lokal, temporal, modal, kausal), Prädikativ
- Leicht verwechselbare Paare durch Proben unterscheiden (Ersatzprobe, Frageprobe, Weglassprobe)
- Das Prädikat als Kern des Satzes erkennen und von ihm aus fragen

Abgrenzung zum Satzbahnhof: Dort wird umgestellt und gebaut, hier wird erkannt und gefestigt.

## Spielprinzip

- Auf jedem Päckchen steht ein kurzer Satz. Das zu bestimmende Satzglied ist unterstrichen (immer vollständig, mit Attributen), das Prädikat trägt einen roten Poststempel.
- Sortieren: Päckchen ins Fach ziehen, Fach antippen oder Zifferntaste 1 bis 9 drücken.
- Sechs Fächer: Subjekt, Akkusativobjekt, Dativobjekt, Genitivobjekt, Prädikativ und ein Fach „Adverbiale Bestimmung“ mit vier Klappen (lokal, temporal, modal, kausal). Zusammen neun Ziele.
- Frage-Lupe: dreimal pro Schicht die passende Frage zum Satz, zum Beispiel „Wen oder was bringt Pit?“ (Taste L).
- Tempo: anfangs 20 Sekunden pro Päckchen (Hochbetrieb 17). Nach drei richtigen in Folge 2,5 Sekunden weniger, mindestens 8; eine Antwort im ersten Drittel der Zeit zählt dabei doppelt. Im Hochbetrieb sind es 3 Sekunden, mindestens 6. Nach zwei Fehlern wieder 2,5 Sekunden mehr. Frieda sagt jedes Mal die neue Zeit an. Verpasste Päckchen landen im Schneehaufen und kommen wieder, sie zählen nicht als Fehler. Die Restzeit zeigt ein kleines Päckchen, das auf dem laufenden Förderband von links nach rechts fährt, darüber die verbleibenden Sekunden.
- Ruhiger Modus ohne Zeitdruck auf der Startseite, jederzeit umschaltbar. Die Schicht pausiert, wenn das Fenster verdeckt wird.
- Bei einem Fehler hält das Band an, das Päckchen klappt auf: „Du hast … gewählt. Richtig ist: …“, eine Erklärung zur konkreten Verwechslung, die Frage und eine Probe. Einige Päckchen später kommt ein neuer Satz derselben Art.

## Ablauf

| Nr. | Schicht | Dauer | Inhalt |
| --- | --- | --- | --- |
| 1 | Einarbeitung | 4 Min | 6 Päckchen, Steuerung, Stempel und Lupe, ohne Tempo |
| 2 | Frühpost | 6 Min | 16 Päckchen: Subjekt, Akkusativ- und Dativobjekt |
| 3 | Expresspost | 7 Min | 16 Päckchen: lokal, temporal, modal, kausal |
| 4 | Sonderpost | 7 Min | 16 Päckchen: neu Genitivobjekt und Prädikativ (je 5), dazu Bekanntes |
| 5 | Problempäckchen | 8 Min | 7 Gruppen ähnlicher Päckchen, Band steht still, danach die richtige Probe wählen |
| 6 | Hochbetrieb | 8 Min | 20 Päckchen, alle Fächer, Start mit 17 Sekunden |
| 7 | Nachschicht | 5 Min | 12 Päckchen zu den persönlichen Fehlerschwerpunkten, bei fast fehlerfreiem Spiel besonders knifflige; danach Urkunde |

Nach jeder Schicht zeigt der Schichtbericht die Trefferquote je Satzglied, die häufigste Verwechslung und genau einen Tipp. Stempel: ab 90 % drei, ab 75 % zwei, sonst einer. Die Schichten werden nacheinander freigeschaltet. „Alles freischalten“ der Plattform öffnet alle Schichten und die Urkunde, ohne den Spielstand zu ändern.

## Zusatzaufgabe: das Iglu-Dorf

Ohne Tempo, Punkte und festes Ende. Alle starten mit 30 Eisblöcken, genug für ein erstes Iglu.

- Iglus: drei Bauplätze, Größe, Türfarbe, Fenster, Fahne, Rutsche und Schneefigur werden mit Eisblöcken bezahlt.
- Baupläne: Die Kinder setzen Satzgliedblöcke um ein Prädikat (Subjekt mit Attribut, lokal, temporal, modal) und das Beschriebene erscheint im Bild. „Nachts“ schaltet auf Nacht und die Laterne geht an, „auf dem Dach“ statt „vor dem Iglu“ versetzt sie nach oben. „Umstellen“ holt ein anderes Satzglied ins Vorfeld. In der Liste „Gebaut“ steht oben, was im Bild vorn ist; mit den Pfeilen rückt etwas nach vorn oder hinten, zum Beispiel ein Pinguin vor die Eisbahn.
- Wünsche der Bewohner (freiwillig) schalten Polarlicht, Eisbahn, Lichterkette und die goldene Farbe frei.
- Postkarte: Das Dorf wird zum Bild, dazu schreiben die Kinder zwei eigene Sätze. Diese Sätze bleiben nur auf dem Gerät und werden nicht übertragen.

## Aufbau des Codes

```
postamt/
  index.html        Kopfleiste und Einstieg
  spiel.json        Eintrag für die Startseite der Plattform
  favicon.svg
  vorschau.webp     Vorschaubild 2 : 1, 800 × 400
  css/style.css     Hell und dunkel, alle Farben als Variablen
  js/daten.js       ALLE INHALTE: Sätze, Problempäckchen, Rückmeldungen, Tipps, Schichten
  js/satz.js        Satz-Schreibweise zerlegen, Lupen-Frage bilden, HTML erzeugen
  js/schicht.js     Sortierband, Tempo, Rückmeldung, Problempäckchen, Schichtbericht
  js/dorf.js        Iglu-Dorf mit Bauplänen, Wünschen und Postkarte
  js/app.js         Router, Startseite mit Schichtplan, Urkunde
  js/speicher.js    Spielstand und Meldungen an die Plattform
  js/ui.js          Icons, Bilder mit Ersatz, Töne, gezeichnetes Ersatz-Postamt
  bilder/           17 WebP-Bilder, zusammen etwa 0,9 MB
```

### Aufgaben ändern

Alle Sätze stehen in `js/daten.js` unter `SAETZE` (je Satzglied etwa 25, Genitivobjekt 13), dazu `KNIFFLIG` für die Nachschicht und `GRUPPEN` für die Problempäckchen. Schreibweise:

```
'Mo {bringt} das Paket [ins Postamt].|Wohin'
```

- `[ … ]` das unterstrichene Satzglied
- `{ … }` das Prädikat mit Stempel, bei trennbaren Verben zwei Teile: `Pit {packt} das Geschenk [geschickt] {ein}.`
- `|Wohin` anderes Fragewort für die Lupe, `|=Ganze Frage?` für eine vollständig vorgegebene Frage

Die Lupen-Frage wird automatisch gebildet: Fragewort, Prädikat, Rest des Satzes ohne das gesuchte Satzglied. Regeln für neue Sätze: keine Präpositionalobjekte (auch nicht im übrigen Satz), keine mehrdeutigen Sätze, nur die vier genannten Adverbialarten.

## Bilder

Die Bilder liegen als WebP in `bilder/`: Szenen 1200 bis 1400 Pixel breit, Figuren freigestellt und auf höchstens 360 Pixel verkleinert. Fehlt ein Bild, zeigt das Spiel eine gezeichnete Ersatzgrafik oder blendet die Figur aus.

| Datei | Verwendung |
| --- | --- |
| `frieda-freundlich.webp`, `frieda-stolz.webp` | Postmeisterin: freundlich auf der Startseite und bei den Wünschen, stolz auf der Urkunde |
| `frieda-nachdenklich.webp` | derzeit nicht verwendet (Reserve) |
| `frieda-eisblock.webp` | Frieda mit Eisblock im Iglu-Dorf |
| `pit.webp`, `mo.webp` | Postpinguine, bei den Wünschen im Dorf |
| `opa-kalle.webp` | Opa Kalle, bei den Wünschen im Dorf |
| `pit-und-mo.webp` | Pit und Mo zusammen: auf der Startseite, sobald das Postamt fertig ausgebaut ist, und auf der Urkunde |
| `postamt-innen.webp` | Hintergrund des Sortierbands |
| `postamt-0.webp` bis `postamt-5.webp` | Postamt von außen in sechs Ausbaustufen (ab Stufe 4 mit Holzunterstand und Schneemobil) |
| `dorf-tag.webp`, `dorf-nacht.webp` | Hintergrund des Iglu-Dorfs |

## Rückmeldungen an die Lehrkraft

- `falsch(kennung, name, gewählteAntwort)` bei jedem falsch sortierten Päckchen und jeder falschen Probe. Kennung zum Beispiel `akk-12`, Name „Frühpost: Den Schlitten zieht Pit.“, Antwort der Name des gewählten Fachs.
- `geloest(kennung, name)` bei jedem richtig sortierten Päckchen und jeder richtigen Probe.
- `fortschritt(…)` beim Öffnen und nach jedem Speichern: erledigte Schichten von 7, Stempel von 18.

Freitext (Postkarte, Name auf der Urkunde) wird nie übertragen. Der Name auf der Urkunde wird nicht gespeichert.
