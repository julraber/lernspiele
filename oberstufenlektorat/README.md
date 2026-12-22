# Oberstufenlektorat

Deutsch, Klasse 11 und 12. Die Schülerinnen und Schüler arbeiten in einem Lektorat und schulen ihren Ausdruck:
Wortwahl, Satzbau, Überarbeitung, Schachtelsätze, Register und Textzusammenhang. Jedes Unterspiel ist eine **Abteilung**.
Alle Abteilungen sind von Anfang an offen, die Reihenfolge ist frei. Mit jeder abgeschlossenen Abteilung steigt man einen Rang auf.
Ab vier abgeschlossenen Abteilungen öffnet sich zusätzlich der **Prototyp-Tester**: Dort prüft der Satzscanner eigene Sätze der Schülerinnen und Schüler.

```
index.html                 Spiel
js/abteilungen.js          Abteilungen, Ränge, Name der Chefin
js/aufgaben-was-passt.js   die 20 Aufgaben von „Was passt zusammen?“ (hier Antworten ergänzen)
js/pruefen.js              Bewertung von Auswahl und offener Eingabe
js/was-passt.js            Ablauf der Abteilung „Was passt zusammen?“
js/aufgaben-satzbau.js     die 20 Aufgaben der Satzbau-Werkstatt
js/satzbau-regeln.js       Satzbauregeln R0–R6, Felder der Satzklammer, Hinweise für Teil E (ohne Oberfläche)
js/satzbau.js              Ablauf der Satzbau-Werkstatt
js/ziehen.js               Bausteine mit Maus oder Finger ziehen
js/aufgaben-rotstift.js    die sechs Texte und 24 Fehler des Rotstifts, die fünf Fehlertypen mit ihren Kürzeln
js/rotstift-regeln.js      Texte zerlegen, Sätze erkennen, Punkte und Auswertung nach Fehlertypen (ohne Oberfläche)
js/rotstift.js             Ablauf des Rotstifts
js/aufgaben-entwirrer.js   Wiederholung (W1–W4) und die acht Schnippel-Sätze (S1–S8) des Satz-Entwirrers
js/entwirrer-regeln.js     Schnitte bewerten, neue Sätze zusammensetzen, Standardtexte N1–N5 und U1–U5, Punkte (ohne Oberfläche)
js/entwirrer.js            Ablauf des Satz-Entwirrers
js/aufgaben-stilwaage.js   Sätze, Redeeinleitungen und Absätze der Stilwaage, Bedeutungen der Redeeinleitungsverben (VERBEN)
js/stilwaage-regeln.js     markierte Stellen zerlegen, Ersatz einsetzen, Punkte, Neigung der Waage (ohne Oberfläche)
js/stilwaage.js            Ablauf der Stilwaage mit der gezeichneten Waage
js/aufgaben-textfluss.js   Texte des Textflusses: Bezüge, Verknüpfungen, Satzanfänge, Karten; Merkkarte und Verknüpfungs-Kompass
js/textfluss-regeln.js     Bezugsregeln BR1–BR5, Beziehungen der Verknüpfungswörter, Reihenfolge-Regeln K1–K5 (ohne Oberfläche)
js/textfluss.js            Ablauf des Textflusses mit Bezugspfeilen, Satzanfang-Leiste und Kartenstapel
js/ablauf.js               gemeinsamer Ablauf aller Abteilungen: Fortschritt, Kästchen, Rückmeldung, Teilabschluss
js/scanner-regeln.js       Satzscanner: Prüfregeln SC1–SC11, Wortlisten, Beispielsätze (ohne Oberfläche)
js/prototyp.js             Prototyp-Tester: Scanner-Raum, Hinweiskarten, Testprotokoll
js/app.js                  Schreibtisch mit der Tür zum Prototyp-Tester, Navigation, Beförderung
lehrkraft/                 Liste der unbekannten Antworten (Anmeldung wie beim Meister des 1x1)
bilder/                    optionale Bilder der Chefin, siehe BILDER.md
tools/check.mjs            prüft „Was passt zusammen?“: node tools/check.mjs
tools/check-satzbau.mjs    prüft die Satzbau-Werkstatt und alle Regeln: node tools/check-satzbau.mjs
tools/check-rotstift.mjs   prüft die Rotstift-Texte: node tools/check-rotstift.mjs (mit --zeigen: alle Sätze und Fehlerstellen)
tools/check-stilwaage.mjs  prüft die Stilwaage: node tools/check-stilwaage.mjs (mit --zeigen: jeder Satz mit jeder Option zum Gegenlesen)
tools/check-textfluss.mjs  prüft den Textfluss: node tools/check-textfluss.mjs (mit --zeigen: alle erzeugten Rückmeldungen zum Gegenlesen)
tools/check-scanner.mjs    prüft den Satzscanner an den Beispielsätzen und rund 30 Fallen: node tools/check-scanner.mjs (mit --zeigen: alle Hinweise)
tools/check-entwirrer.mjs  prüft den Satz-Entwirrer und baut alle Musterlösungen nach: node tools/check-entwirrer.mjs (mit --zeigen: jede mögliche Fassung)
```

## Abteilung „Was passt zusammen?“

- 20 Aufgaben in vier Teilen. Teil A und fast alle Aufgaben aus Teil B mit offener Eingabe, sonst Auswahl.
- Punkte: richtig 2, möglich, aber weniger passend 1, falsch 0. Unbekannte Antworten: Musterlösung zum Vergleichen, keine Punkte und kein Fehler.
- Abgeschlossen ist die Abteilung, wenn alle Aufgaben bearbeitet sind und mindestens 75 % der Punkte erreicht sind (30 von 40). Der Anteil steht als `ziel` in `js/abteilungen.js`.
- Jede Aufgabe lässt sich wiederholen, es zählt das beste Ergebnis.
- Offene Eingabe: Groß- und Kleinschreibung, Leerzeichen und ß/ss werden ignoriert. Danach in dieser Reihenfolge: bekannte Listen, Tippfehler („Meintest du …?“), Wortart (Teil A), Verbform (Teil B), sonst unbekannt.

## Abteilung „Satzbau-Werkstatt“

Keine KI: Alle Rückmeldungen sind Regeln oder vorformulierte Texte.

- **Teil A (8)** Bausteine ordnen: antippen, ziehen oder mit den Pfeiltasten verschieben. Erst Lösungsliste (✔ und ◐), dann die Regeln
  R1, R2, R2w, R3, R4, R5, R6 in dieser Reihenfolge, gemeldet wird nur der erste Verstoß, der Baustein wird rot markiert. Verletzt eine Reihenfolge keine Regel
  und steht nicht in der Liste, gilt R0: keine Punkte, kein Fehler.
- **Teil B (5)** Erst den nachgeschobenen Baustein antippen (oder „Der Satz ist in Ordnung“), dann an seine Stelle ziehen oder eine Lücke antippen.
  Erlaubte Stellen sind die Lösungssätze, alle anderen Stellen laufen durch dieselben Regeln.
- **Teil C (4)** eine von vier Fassungen wählen, ein Versuch, jede Fassung hat ihre Erklärung.
- **Teil D (2)** Satz für Satz die Fortsetzung wählen. Jeder Schritt, der nicht beim ersten Mal sitzt, kostet einen Punkt.
- **Teil E (1)** frei schreiben. Drei automatische Hinweise (Satzlänge, fehlende Schlüsselwörter, Satzanfänge), dann Musterlösung und Checkliste.
  Keine Punkte, nur „bearbeitet“. Der Entwurf bleibt im Browser gespeichert.
- Zwei Versuche in A und B, im zweiten gibt es einen Punkt weniger (`ABZUG_ZWEITER_VERSUCH` in `js/satzbau.js`). Nach dem zweiten Fehler steht die Lösung auf dem Blatt.
- Nach jeder Aufgabe in A, B und E zeigt eine Grafik die Felder: Vorfeld, linke Klammer, Mittelfeld, rechte Klammer, Nachfeld.
- Abgeschlossen bei 75 % der Punkte (29 von 38) und allen 20 Aufgaben bearbeitet.

Ergänzungen gegenüber dem Konzept, weil dort keine Regel griff:
**R2e** (das Einleitewort steht nicht vorn) und **R5v** (ein Vergleich mit „als“ steht weder hinter dem verglichenen Wort noch im Nachfeld, Teil B5).
In B2 und B3 ist je eine zweite gleichwertige Lösung eingetragen („… dass die Mutter wegen früherer Erfahrungen ihrer Tochter nicht vertraut …“,
„… dass Schulen für politische Bildung mehr Zeit einplanen sollen“).

## Abteilung „Rotstift“

Sechs Absätze in drei Teilen (je 3, 4 und 5 Fehler). Alle Texte, Autoren, Werke und Zeitungen sind erfunden. Keine KI, alle Rückmeldungen sind vorformuliert.

- Jedes Wort ist antippbar, auf dem Computer auch mit Pfeiltasten und Eingabetaste. Ein Klick irgendwo im Trefferbereich zählt.
- Nach einem Treffer: Fehlertyp antippen (die Erklärung erscheint), festlegen, dann eine Verbesserung wählen. Je ein Versuch.
- Punkte je Fehler: gefunden 1, Typ 1 (◐ 0,5), Verbesserung 1 (◐ 0,5). Der Hinweis markiert einen Satz und streicht den Punkt fürs Finden.
- Fehlklicks kosten nichts. Ab drei Fehlklicks nennt die Chefin, wie viele Fehler noch im Text stecken.
- Auswertung: korrigierter Text (gefunden grün, nicht gefunden orange), Vorher/Nachher, Kürzel am Rand, Erklärung und „So geht’s“ zu jeder Markierung,
  Punkte je Fehlertyp über alle bearbeiteten Texte (jeweils der letzte Durchgang) und ein Tipp für den schwächsten Typ.
- Die Kürzel am Rand (WW, S, B, A, W) lassen sich im Zahnrad unter „Korrekturzeichen“ ändern. Die Vorgaben stehen in `TYPEN` in `js/aufgaben-rotstift.js`.
- Abgeschlossen bei 75 % der Punkte (54 von 72) und allen sechs Texten bearbeitet.
- Texte schreiben: Im Absatz markiert `[a|handelt es um]` den Trefferbereich von Fehler a, `[c~|sagt]` zählt nur als Treffer.
  Im korrigierten Absatz (`nachher`) steht die geänderte Stelle wieder in `[a|…]`. Danach `node tools/check-rotstift.mjs` laufen lassen.
- Noch nicht umgesetzt: der Profi-Modus (Verbesserung bei kurzen Fehlern selbst eintippen).

## Abteilung „Satz-Entwirrer“

Zwei Teile. Alle Sätze sind erfunden. Keine KI, alle Rückmeldungen sind vorformuliert.

- **Teil A, Kurze Wiederholung (W1–W4):** Vor der ersten Aufgabe erscheint der Hinweis auf die Satzbau-Werkstatt (Teil C und D) mit dem eigenen Stand dort
  und den Knöpfen „Zur Satzbau-Werkstatt“ und „Weiter“. Sind C und D noch nicht fertig, ist „Zur Satzbau-Werkstatt“ der Hauptknopf.
  W1/W2: beste Fassung wählen. W3/W4: Satz 1 ist vorgegeben, Satz 2 und 3 wählen. Je ein Versuch, ✔ 2 Punkte, ◐ 1 (bei zwei Schritten je Schritt die Hälfte).
- **Teil B, Schnippeln (S1–S8):** Schneiden → Prüfen → Umbauen → Ergebnis.
  - Jedes Komma ist antippbar (Schere beim Überfahren, auch mit Tab und Eingabetaste). Ein Einschub wird über eines seiner beiden Kommas herausgelöst;
    er steht dann als eigener Satz vorn, im Hauptsatz steht das feste Pronomen (`ersatz`). Unter dem Satz liegen die Stücke als Vorschau.
  - Prüfen: je Schnittstelle 1 Punkt. ✔ nicht geschnitten → 0, Schnitt wird ergänzt. ◐ → immer 1. ✘ geschnitten → 0, Schnitt wird zurückgenommen.
    Danach die Bedingungen (S5, S8): Hinweis und fehlender Schnitt wird ergänzt.
  - Umbauen: für jedes neue Stück 3–5 Fassungen, ein Versuch (✔ 1, ◐ 0,5, ✘ 0), danach steht die richtige Fassung im Text.
    Abhängige Fassungen (S6 A2, S7 A4, S8 A2) hängen davon ab, ob an der genannten Stelle geschnitten wurde.
  - Ergebnis: Ausgangssatz, eigener Text, Musterlösung, „Vorher: 1 Satz mit … Wörtern. Nachher: … Sätze, längster Satz … Wörter.“ und „So geht’s“.
  - Punkte je Satz: Schnittstellen + so viele Umbau-Punkte, wie die Musterlösung neue Sätze hat. Wer mehr oder weniger schneidet,
    bekommt davon den Anteil richtiger Umbauten (auf halbe Punkte gerundet).
- Zusammen 63 Punkte, abgeschlossen bei 75 % (48) und allen zwölf Aufgaben bearbeitet.
- Schreibweise: siehe Kopf von `js/aufgaben-entwirrer.js` und `js/entwirrer-regeln.js`. Die Teile ergeben mit „, “ verbunden genau den Satz.
  Nach jeder Änderung `node tools/check-entwirrer.mjs` laufen lassen, es baut jede Musterlösung aus Schnitten und Fassungen nach.
- Abweichung vom Konzept: Bei S8 „Und die Freiheit … einschränken wollen.“ steht U4 plus ein eigener Satz statt U1:
  ‚und‘ verbindet dort zwei Relativsätze, deshalb steht das Verb auch im zweiten Teil am Ende. U1 („Ein Satz, der mit ‚und‘ beginnt, ist ein Nebensatz“) wäre falsch,
  denn ‚und‘ verbindet immer Gleichrangiges.

## Abteilung „Stilwaage“

Drei Teile, 21 Aufgaben, 60 Punkte (abgeschlossen bei 45). Alle Sätze, Personen und Zitate sind erfunden. Keine KI.

- **Teil A, Umgangssprache ersetzen (8 Sätze)** und **Teil C, Ganze Absätze (3)**: Die Stellen sind markiert. Antippen, Ersatz wählen, ein Versuch je Stelle
  (✔ 1, ◐ 0,5, ✘ 0). Danach steht die ✔-Fassung im Text. Optionen können auch „streichen“ oder „so lassen“ sein, denn nicht jedes markierte Wort muss weg,
  und zu gestelzte Wörter (perzipieren) sind ebenfalls ein Fehler.
  Über dem Text hängt die Waage: Jede Stelle ist ein Gewicht, anfangs links bei „umgangssprachlich“. ✔ wandert nach rechts zu „sachlich“, ◐ als halbes Gewicht.
- **Teil B, Redeeinleitungen (10)**: Aussage einer Person, darunter ein Analysesatz mit Lücke. Ein Verb antippen zeigt seine Bedeutung und setzt es probeweise ein,
  erst „einsetzen“ legt fest (✔ 2, ◐ 1, ✘ 0). Danach lassen sich alle Verben antippen und vergleichen.
- Die Bedeutungen der Verben stehen einmal in `VERBEN` und werden vor jede Erklärung gesetzt, wenn eine Option ein `v` hat.
- Schreibweise: siehe Kopf von `js/aufgaben-stilwaage.js`. Trennbare Verben schließen das Subjekt in die Markierung ein: `[c|sagt sie]` → „räumt sie ein“.
  Nach jeder Änderung `node tools/check-stilwaage.mjs --zeigen` laufen lassen und die eingesetzten Fassungen gegenlesen.

## Abteilung „Textfluss“

Vier Teile, 20 Aufgaben, 80 Punkte (abgeschlossen bei 60). Alle Texte, Werke und Namen sind erfunden. Keine KI, alle Aufgaben geschlossen.

- **Teil A, Bezugspfeile (6 Texte)**: Pronomen sind nummeriert, Nomen antippbar. Pronomen antippen, dann das Bezugswort oder „Bezug unklar“ (1 Punkt).
  Bei wirklich unklaren Bezügen folgt eine Reparatur (✔ 1, ◐ 0,5, ✘ 0). Je ein Versuch. Ein Pfeil zeigt die Wahl.
  Am Ende: Bezugsketten in Farben (eine Farbe je Person oder Sache, grau gestrichelt = unklar) und Umschalter Vorher/Nachher mit dem reparierten Text.
  Falsche Pfeile erklärt das Programm aus Genus und Numerus (`nomen` und `m` in den Daten): BR1 Genus/Numerus, BR2 Verbform, BR3 eindeutig als unklar markiert,
  BR4 unklarer Bezug mit einem Nomen beantwortet, BR5 inhaltlich falsch (eigener Text in `falsch`, sonst ein allgemeiner).
  Nach Text A1 erscheint oben am Blatt die Merkkarte „So stellst du Bezüge klar“, danach in allen Teilen.
- **Teil B, Verknüpfungen (6)**: drei Lücken je Absatz, vier vollständige Satzanfänge je Lücke (✔ 1, ◐ 0,5, ✘ 0). Nach der Wahl zeigt jede Option ihre Beziehung
  aus dem Verknüpfungs-Kompass („deshalb = Folge“). Die Beziehung wird aus dem Wort ermittelt (Liste in `js/textfluss-regeln.js`), `rel` überschreibt sie.
  `abh` macht eine Option von einer anderen Lücke abhängig (B4: zweimal „außerdem“ ergibt ◐).
- **Teil C, Satzanfänge (4)**: Jede Zeile zeigt links das Vorfeld, rechts den Rest des Satzes; gleiche Anfänge hintereinander sind orange markiert.
  In den Daten trennt `|` das Vorfeld vom Rest. Am Ende Vorher/Nachher (nicht bei C2, dort gibt es kein Vorher).
- **Teil D, Absatz ordnen (4)**: fünf Karten ziehen oder mit den Pfeilen verschieben, „Prüfen“. Richtig im ersten Versuch 1 Punkt, im zweiten 0,5.
  Richtige Karten bleiben im zweiten Versuch liegen. Falsche Karten zeigen die erste verletzte Regel (K1 Einstieg, K2 Bezugswort vorher, K3 passender Satz direkt davor,
  K4 Zeitfolge, K5 Schluss). Verletzt eine Karte selbst keine Regel, nennt sie die Karte, die sie braucht, sonst „weiter nach vorn/hinten“.
  Die Lösung zeigt die Signalwörter markiert und Bögen zum Satz, auf den sie verweisen.
- Der Verknüpfungs-Kompass ist in Teil B, C und D oben am Blatt abrufbar.
- Nach jeder Änderung `node tools/check-textfluss.mjs` laufen lassen. Es prüft unter anderem, dass jede Ersetzung genau einmal im Text vorkommt,
  dass die Musterlösungen keinen Satzanfang wiederholen und dass bei allen 120 Reihenfolgen jede falsch liegende Karte eine Rückmeldung bekommt.

## Prototyp-Tester (Satzscanner)

Kein Teil der Abteilungen und ohne Punkte. Auf dem Schreibtisch liegen die Mappen zwei und zwei nebeneinander, die letzten zwei untereinander; rechts neben ihnen steht die Tür mit dem Schild „Prototyp“.
Gesperrt zeigt sie `bilder/tuer-geschlossen.webp` und beim Überfahren, wie viele Abteilungen noch fehlen. Wer die vierte Abteilung abschließt,
bekommt statt des normalen Beförderungsbriefs einen ganzseitigen Brief der Chefin. Während er angezeigt wird, wird `prototypFreigeschaltet`
gespeichert; danach steht die Tür offen (`tuer-offen.webp`), und oben in der Kopfzeile erscheint eine Lupe, die aus jeder Abteilung zum Scanner führt.
Wer schon vier Abteilungen hatte, bevor es den Prototyp-Tester gab, sieht den Brief beim nächsten Öffnen des Schreibtischs.

- Raum unter `#/prototyp`: Text eingeben (ein bis fünf Sätze, höchstens 1.000 Zeichen) oder „Beispielsatz laden“, dann „Scannen“.
  Danach leuchtet am Scanner grün (keine Hinweise), gelb (1–2) oder rot (ab 3).
- Jeder Hinweis bekommt eine Karte mit „Berechtigt“ oder „Fehlalarm“. Bei SC6 und SC7 (Stufe „wahrscheinlich“) fragt der Scanner bei „Fehlalarm“ einmal nach.
  Am Rand stehen die Korrekturzeichen aus dem Rotstift (eigene Kürzel aus den Einstellungen gelten auch hier).
- „Erneut scannen“ nach dem Überarbeiten zeigt „Vorher: n Hinweise. Jetzt: n Hinweise.“ Entscheidungen zu Hinweisen, die geblieben sind, bleiben stehen.
- Die Regeln stehen in `js/scanner-regeln.js`: Wortlisten (`SC4_WOERTER`, `SC4_WENDUNGEN`, `SC5_VERBEN`), Muster (`SC6_MUSTER`) und alle Texte (`REGELN`).
  Wörter wie „ebene“ oder „echte“ werden mit ihren Endungen erkannt; „stark“, „richtig“, „extrem“ und „sauer“ nur ohne Endung.
  Nach jeder Änderung `node tools/check-scanner.mjs` laufen lassen.
- Zwei Beispielsätze sind leicht angepasst, damit die Regeln sie wie vorgesehen melden: Im Autorinnen-Satz steht „viele Jahre lang“ (sonst genau 25 Wörter, SC1 meldet erst ab 26),
  im Erzähler-Satz „und die Identifikation mit der Figur“ (Perspektive endet nicht auf -ung/-heit/-keit/-ion/-tät, SC11 zählt sie also nicht).
- Datenschutz: Der Text bleibt nur im Arbeitsspeicher der Seite und ist nach dem Neuladen weg. Gespeichert wird allein das Testprotokoll (`testprotokoll`), und das enthält nur Zahlen.
  Nach zehn gescannten Texten erscheint einmal eine Notiz der Technikabteilung.

## Neue Antworten einordnen

Unbekannte Antworten landen anonym in der Datenbank (nur Aufgabe und Wort). Als Lehrkraft im Menü oben rechts „Antworten im Lektorat“ öffnen, die Liste ansehen,
die Antwort in `js/aufgaben-was-passt.js` bei `richtig`, `moeglich` oder `fehler` ergänzen und dann auf „Eingeordnet“ klicken.
Einrichtung der Tabelle: `datenbank/erweiterung-3.sql`, siehe `datenbank/ANLEITUNG.md`.

## Neue Abteilung

Eine Mappe in `js/abteilungen.js` ohne `spiel` zeigt „Aufträge in Vorbereitung“. Die sechs regulären Abteilungen und der Prototyp-Tester sind fertig. Ein Spiel ist ein Modul mit `fortschritt`, `startIndex`, `uebersicht`, `spielen` und `teilEnde`
(Vorbild: `js/was-passt.js`, den gemeinsamen Teil liefert `js/ablauf.js`), eingetragen in `SPIELE` in `js/app.js`. Kommen Abteilungen dazu, wächst die Rangleiter von selbst.

In der lokalen Vorschau (127.0.0.1) zeigt eine Abteilung ohne Aufträge einen Knopf, mit dem man ihren Abschluss und die Beförderung ausprobieren kann. Online erscheint er nicht.

## Speicherstand

Name, Ergebnisse und Rang liegen nur im Browser des Geräts (`localStorage`, Schlüssel `oberstufenlektorat.v1`). Dazu kommen `prototypFreigeschaltet` und das Testprotokoll des Satzscanners (nur Zahlen). „Fortschritt zurücksetzen“ löscht beides mit.
