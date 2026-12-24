# Ein Leben in 80 Karten

Ethik, Klasse 9, eine Unterrichtsstunde (das Spiel selbst dauert höchstens 30 Minuten).

Eine Karte steht für ein Lebensjahr mit allen 24 Stunden jedes Tages. Von 80 Karten bleiben nach Kindheit, Schlaf, Essen und Pflichten nur 24 frei. Die Schülerinnen und Schüler verteilen sie in vier Lebensphasen auf sieben Lebensbereiche, reagieren auf Ereignisse und prüfen an ihrem 80. Geburtstag, ob das Leben zu den drei Leitsätzen passt, die sie am Anfang gewählt haben.

## Lernziele

Am Ende der Stunde können die Schülerinnen und Schüler

- erklären, warum Lebenszeit begrenzt und nur zum Teil frei verfügbar ist,
- eigene Leitsätze mit ihrer tatsächlichen Zeitverteilung vergleichen,
- an einem Beispiel zeigen, dass jede Entscheidung etwas anderes verdrängt,
- unterscheiden, was sie selbst gestalten und was Zufall oder Umstände bestimmen,
- begründet Stellung nehmen, was eine gut genutzte Zeit ausmacht.

Lehrplanbezug: Thüringer Ethiklehrplan Gymnasium, Klasse 9, „Zeit als Chance, Leben zu gestalten“.

## Ablauf

1. **Start**: „Ich spiele mich selbst“ oder „Ich spiele Noa“ (eine erfundene Figur). Beide Wege sind gleichwertig.
2. **Der Stapel schrumpft** in sechs Schritten von 80 auf 24 Karten. Danach der Regler „Was kostet eine Gewohnheit?“ (Stunden pro Tag × 65 ÷ 24).
3. **Drei von sieben Leitsätzen** wählen. Sie bleiben am Rand sichtbar.
4. **Vier Lebensphasen**: Aufbruch ins Leben (15–24), Aufbau des Lebens (25–39), Lebensmitte (40–59), Freiraum des Lebens (60–79). Pflichtkarten liegen schon, die freien Karten werden verteilt. Erst wenn alle liegen, wird „So lebe ich“ aktiv. Dann kommen ein oder zwei Ereignisse mit den Antworten Umlegen, Bleiben und ab Phase 2 Rückenwind. Danach wird die Phase gesperrt.
5. **Der 80. Geburtstag** in vier Teilen: Lebensbild, Leitsätze und Wirklichkeit, zwei Gäste, Tauschrunde (bis zu drei Karten innerhalb ihrer Phase). Danach der Schlusstext, ein Gedanke von Seneca und der Satz fürs Ethikheft.
6. **Zweites Leben** (für Schnelle): einer von drei Aufträgen, danach liegen beide Lebensbilder nebeneinander.

Wer langsam ist: Beginnt Phase 4 später als 16 Minuten nach dem Start von Phase 1, kommt dort nur ein Ereignis statt zwei (`LANGSAM_MINUTEN` in `js/inhalte.js`).

Bedienung: Karte antippen, dann Bereich antippen. Wer direkt einen Bereich antippt, legt die nächste freie Karte dorthin. Ziehen geht mit Maus und Stift überall, am Touchscreen aus der Hand und in der Tauschrunde. Alles ist auch mit der Tastatur bedienbar (Tab, Enter, Escape hebt die Auswahl auf).

## Schutz der Schüler

- Leitsätze, Verteilung und Ereignisse bleiben **nur auf dem Gerät**. Beide Speicher-Schlüssel sind mit `{ sync: false }` gebildet, die Plattform lädt sie nicht auf den Server. An der Plattform musste dafür nichts geändert werden.
- Die Lehrkraft sieht unter „Rückmeldungen aus den Spielen“ nur „begonnen“ oder „abgeschlossen“. Es gibt keine falschen Antworten, deshalb meldet das Spiel nie `falsch`.
- „Spiel beenden“ löscht den Spielstand vom Gerät. Stehen bleibt nur ein Merker ohne Inhalt, dass das Spiel einmal durchgespielt wurde, damit die Rückmeldung an die Lehrkraft nicht auf „begonnen“ zurückfällt.
- Das Spiel hat kein Textfeld. Der Satz fürs Heft wird von Hand geschrieben.
- Das Spiel zeigt keinen Tod und endet mit einem Fest. Kinder, Partnerschaft und Karriere werden nie vorausgesetzt.

Lehrkräfte mit „Alles freischalten“ sehen auf der Startseite „Beispielleben ansehen“ (ein fertiges Leben, wird nicht gespeichert). In den Phasen gibt es für sie zusätzlich „Zufällig legen“.

## Wo was steht

```
ein-leben-in-80-karten/
  index.html          Grundgerüst mit der Kopfleiste
  spiel.json          Eintrag auf der Startseite
  favicon.svg         Zeichen in der Leiste
  vorschau.svg        Bild für die Karte auf der Startseite (2 : 1)
  css/style.css       Gestaltung, am Ende der Block für das dunkle Design
  js/inhalte.js       alle Texte und Zahlen: Bereiche, Leitsätze, Phasen, Stapel, die 16 Ereignisse,
                      Rückmeldungen, Gäste, Aufträge
  js/regeln.js        Spielregeln ohne Oberfläche (Ereignisse ziehen, Rückenwind, Bewertung, Gäste, Tauschrunde)
  js/speicher.js      Spielstand und Rückmeldung an die Lehrkraft
  js/app.js           Oberfläche und Bedienung
  js/grafik.js        Symbole, Karten und das gezeichnete Titelbild
  js/bilder.js        optionale Bilder (siehe unten)
  werkzeuge/pruefen.mjs   prüft die Regeln aus dem Konzept
  werkzeuge/vorschau.mjs  erzeugt vorschau.svg neu
```

**Die Ereignisse** stehen in `js/inhalte.js` unter `EREIGNISSE`. Jedes hat `phase`, `titel`, `text`, `ziel` (der Bereich, für den es wirbt), die Folgen `umlegen` und `bleiben` und ab Phase 2 `rw` (Rückenwind: Bereich aus früheren Phasen und Text).

**Feste Zahlen**: Die Phasen haben 6, 8, 11 und 11 Karten, davon 3, 5, 7 und 9 frei (zusammen 36 und 24). Wer an `PHASEN` etwas ändert, sollte danach die Prüfung laufen lassen.

## Prüfen

Aus dem Ordner der Website:

```
node ein-leben-in-80-karten/werkzeuge/pruefen.mjs
```

Das Skript prüft die Punkte aus „Vor dem Einsatz testen“: alle Karten in einem Bereich (es kommt trotzdem ein passendes Ereignis), 5 Karten in 3 Phasen ergeben „getragen“, 5 in 2 Phasen „mit Lücken“, 1 Karte „kaum“, 2 Karten „mit Lücken“, die Tauschrunde stoppt nach 3 Karten und erlaubt keinen Wechsel zwischen Phasen, Rückenwind zählt nur frühere Phasen. Neu laden mitten im Spiel behält den Stand (im Browser getestet). Den Probelauf mit der Stoppuhr ersetzt das Skript nicht.

## Bilder (optional)

Das Spiel kommt ohne Fotos aus: Der Tisch ist gezeichnet, und das Licht wandert von Phase zu Phase vom Morgen zum Abend. Wer die sechs Bilder aus dem Konzept erzeugt hat (Querformat 3 : 2), legt sie als WebP mit etwa 1200 × 800 Pixeln in einen neuen Ordner `bilder/` und trägt die Dateinamen in `js/bilder.js` ein, zum Beispiel `titel: 'bilder/titel.webp'`. Das Titelbild ersetzt dann die Zeichnung auf der Startseite, die Phasenbilder erscheinen neben dem Text jeder Phase, das Festbild über dem Rückblick.

## Ton

Das Konzept sieht ein leises Kartengeräusch vor, das zu Beginn ausgeschaltet ist. Die Vorgaben der Plattform erlauben keinen eigenen Ton-Schalter. Ein Geräusch, das aus ist und sich nicht einschalten lässt, wäre nie zu hören, deshalb hat das Spiel keinen Ton.
