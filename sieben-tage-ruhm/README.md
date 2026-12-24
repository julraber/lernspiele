# Sieben Tage Ruhm

Lernspiel für Ethik, Klasse 6 und 7, etwa 45 Minuten. Konzept: Claude-Dokument „Spielkonzept: Sieben Tage Ruhm“.

Die Kinder bauen in sieben Spieltagen einen erfundenen Account auf der erfundenen Plattform Zapplo auf. Follower und Fairness stehen immer nebeneinander und gleich groß auf dem Bildschirm. Die Kernaussage: Was belohnt wird, ist nicht dasselbe wie das, was richtig ist.

## Lernziele

Am Ende der Stunde können die Schülerinnen und Schüler

- erklären, warum ein Algorithmus Aufmerksamkeit belohnt und nicht Wahrheit oder Rücksicht,
- Schleichwerbung erkennen und eine ausreichende Kennzeichnung benennen,
- bei einer Entscheidung sagen, wer davon betroffen ist,
- eine eigene Entscheidung mit einem Grund vertreten, der über „bringt mir Follower“ hinausgeht.

## Ablauf

| Tag | Thema | Fairness-Bereich | Entscheidungen |
| --- | --- | --- | --- |
| 1 | Der erste Post | Rücksicht | Kuchen oder Mila im Bus, mit Algorithmus-Tipp |
| 2 | Die Überschrift | Ehrlichkeit | ehrlich, neugierig oder übertrieben, mit Algorithmus-Tipp |
| 3 | Die Werbeanfrage | Ehrlichkeit | Werbung kennzeichnen, dann die Meinung zur Limo |
| 4 | Die Challenge | Verantwortung | Wagenturm-Challenge, abends Bens Frage, mit Algorithmus-Tipp |
| 5 | Der Shitstorm | Verantwortung | Variante A trifft dich (Werbung schlecht gekennzeichnet), Variante B trifft Lenny |
| 6 | Deine Daten, ihre Daten | Rücksicht und Verantwortung | Quiz-App, dann die Zimmertour als Suchbild |
| 7 | Das große Angebot | Rücksicht | Milas Geheimnis, danach der letzte Post |

Jeder Tag: Am Morgen kommen die Folgen vom Vortag aufs Handy, dann eine Nachricht und die Entscheidung. Nach der Wahl zeigt das Handy den Post mit Kommentaren, die Follower, die Fairness-Punkte, wen die Entscheidung betrifft und was besser ginge. An Tag 3, 4, 5 und 7 wählen die Kinder zusätzlich einen Grund (ohne Punkte).

Die Zahlen sind fest, es gibt keinen Zufall. Alle 78.732 Spielverläufe sind durchgerechnet:

| Spielweise | Follower | Fairness |
| --- | --- | --- |
| Immer die rücksichtsloseste Wahl | 920 | 0 von 20 |
| Immer fair | 920 bis 1.080 | 20 von 20 |
| Meiste Follower (geschickt gemischt) | 1.420 | 10 von 20 |

Nach dem Neuladen geht es an derselben Stelle weiter. „Neu starten“ in der Wochenübersicht löscht alles.

## Bilanz, Zeitreise und Labor

**Bilanz** (nach dem letzten Post oder über „Woche beenden“ ab Tag 5):

- Titel nach Followern und Fairness, wie im Konzept (zum Beispiel „Vorbild“ oder „Strohfeuer“). Ist die Woche noch nicht zu Ende, werden die Punkte auf 20 hochgerechnet.
- Follower und Fairness gleich groß, darunter die Follower-Kurve. Jeder Sprung ist antippbar und nennt die Entscheidung dahinter, mit Fairness-Punkten und wen sie betrifft. Die Sprünge gibt es auch als Liste.
- Fairness-Profil, Stärke (fairste Entscheidung im stärksten Bereich), nächster Schritt (Tipp zum schwächsten Bereich). Bei voller Punktzahl fragt das Spiel stattdessen, welche Entscheidung am schwersten fiel.
- Die häufigste Grund-Karte, ohne Bewertung.
- „Ohne Strafe geblieben“: alle Entscheidungen mit 0 Punkten, die keinen Follower gekostet haben. Das passt zur ersten Frage für das Gespräch.
- Der letzte Post und die drei Fragen für das Gespräch in der Klasse.

Eine Rangliste gibt es bewusst nicht.

**Zeitreise:** Die Kinder wählen eine Entscheidung und eine andere Möglichkeit. Alles andere bleibt gleich, die erste Bilanz auch. Beide Wochen stehen nebeneinander, mit Followern, Fairness, Titel, den betroffenen Personen, beiden Kurven und einer Tabelle aller Entscheidungen. Ändert sich durch Tag 3 die Variante von Tag 5, rechnet das Spiel mit der Antwort, die gleich viele Fairness-Punkte bringt, und sagt das dazu.

**Algorithmus-Labor (für Schnellere):** Vier Regler (Streit, Neues, Ehrlichkeit, Freunde) sortieren einen Feed aus zwölf Beiträgen. Drei Testpersonen sehen die ersten vier Beiträge:

- Ida, 12, möchte Freunde sehen und keinen Streit und keine gefährlichen Challenges.
- Malik, 13, möchte Fußball und Wissen und nichts Erfundenes.
- Frau Brandt, 71, möchte Wissen oder ein Rezept und nichts von Streit, Erfundenem oder Gefahr.

Zapplos Startstellung macht niemanden zufrieden. 35 der 625 Reglerstellungen machen alle drei zufrieden. Daneben steht als zweite Anzeige die Aufmerksamkeit für Zapplo: Ein Feed, mit dem alle zufrieden sind, bringt Zapplo 67 Prozent weniger. Das führt zur Frage, wer etwas davon hat, dass Zapplo Streit verbreitet. Die Beiträge, Testpersonen und Regeln stehen in `js/inhalte.js` unter `LABOR`.

## Für die Lehrkraft

- Mit „Alles freischalten“ im Konto-Menü steht in der Wochenübersicht bei jedem Tag „Ansehen“. Fehlende Entscheidungen werden dann fair ergänzt. In dieser Vorschau wird nichts gespeichert. Außerdem erscheinen dort Links zur Bilanz und zum Labor.
- Wenn die Zeit knapp wird: Ab Tag 5 steht in der Wochenübersicht „Woche beenden“. Die Bilanz wertet dann nur die gespielten Entscheidungen. Weiterspielen geht danach trotzdem.
- Unter „Rückmeldungen aus den Spielen“ erscheinen jede getroffene Entscheidung, jede Wahl mit 0 Fairness-Punkten (mit der gewählten Antwort), ein gelöstes Algorithmus-Labor und der Fortschritt mit Fairness als Sternen. Der letzte Post ist Freitext und wird nie übertragen, er bleibt nur auf dem Gerät.
- Einige Zitate im Spiel enthalten absichtlich Ausrufezeichen, zum Beispiel die Clickbait-Überschrift „ICH WÄRE FAST GESTORBEN!!!“ oder „Klar, trau dich!“. Sie gehören zur Spielwelt, nicht zur Bedienung.
- Die Hinweise zur Werbekennzeichnung folgen den Hinweisen der Bayerischen Landeszentrale für neue Medien.
- Zapplo, Blubbo, alle Personen und Firmen sind erfunden.

## Aufbau des Codes

```
sieben-tage-ruhm/
  index.html            Kopfleiste und Einstieg
  spiel.json            Eintrag für die Startseite der Plattform (Ethik, Klasse 6 und 7)
  favicon.svg
  vorschau.svg          Vorschaubild 2 : 1 (aus werkzeuge/vorschau.mjs)
  css/style.css         Hell und dunkel, alle Farben als Variablen; der Handy-Bildschirm bleibt immer hell
  js/inhalte.js         ALLE TEXTE UND WERTE: Tage, Optionen, Follower, Fairness, Rückmeldungen, Kommentare, Suchbild
  js/regeln.js          Rechenregeln: Verlauf, Titel, Stärke, Zeitreise, Labor (ohne Browser nutzbar)
  js/tag.js             Ablauf eines Spieltags auf dem Handy
  js/app.js             Router, Startseite, Account, Wochenübersicht
  js/bilanz.js          Bilanz und Zeitreise
  js/verlauf.js         Follower-Kurve mit antippbaren Sprüngen
  js/labor.js           Algorithmus-Labor
  js/grafik.js          Vektorgrafik: Zimmer und Suchbild, Algo, Figuren- und Foto-Platzhalter, Icons
  js/bilder.js          Bilder aus ChatGPT einbinden, sonst Platzhalter
  js/speicher.js        Spielstand, Lehrkraft-Vorschau, Meldungen an die Plattform
  js/ui.js              Anzeigen für Follower und Fairness, kleine Helfer
  werkzeuge/pruefen.mjs Rechnet alle Verläufe durch und prüft die Eckwerte
  werkzeuge/vorschau.mjs Erzeugt vorschau.svg
  bilder/               Bilder aus ChatGPT, siehe BILDER.md
```

## Texte und Zahlen ändern

Alles steht in `js/inhalte.js`. Texte, die vom Thema abhängen, stehen dort als `{ backen, skaten, haustiere }`. Nach einer Änderung an den Zahlen im Ordner der Website prüfen:

```
node sieben-tage-ruhm/werkzeuge/pruefen.mjs
```

Das Skript meldet, ob der rücksichtslose Weg noch bei 920 endet, der faire zwischen 920 und 1.080 und der beste bei 1.420. Außerdem prüft es, ob die Zeitreise über beide Varianten von Tag 5 funktioniert und ob das Labor lösbar ist, ohne dass Zapplos Startstellung schon jemanden zufriedenstellt.

## Hochladen

Nur der Ordner `sieben-tage-ruhm/`. Andere Dateien der Plattform werden nicht geändert. Der Ordner `werkzeuge/` wird im Spiel nicht gebraucht, stört aber nicht.
