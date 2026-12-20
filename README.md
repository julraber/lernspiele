# Lernspiele

Startseite für alle Lernspiele. Jedes Spiel liegt in einem eigenen Ordner mit einer eigenen `index.html`.

```
index.html        ← Startseite (Spieleliste und Musik stehen oben in dieser Datei)
404.html          ← Seite für falsche Links
musik/            ← hier die Musikdatei ablegen
schneeroboter/    ← erstes Spiel (MBI)
woerterwerkstatt/ ← Deutsch, Klasse 5
pronomen-detektive/ ← Deutsch, Klasse 5 und 6
flixo-praktikum/   ← MBI, Klasse 7 und 8 (Social Media, Bilder siehe flixo-praktikum/BILDER.md)
einmaleins/        ← Mathe, Meister des 1x1 (mit Lehrkraft-Bereich unter einmaleins/lehrkraft/)
oberstufenlektorat/ ← Deutsch, Klasse 11 und 12 (Lehrkraft-Bereich für unbekannte Antworten unter oberstufenlektorat/lehrkraft/)
functions/         ← Server-Schnittstelle für den Meister des 1x1 und das Oberstufenlektorat (Cloudflare Pages Functions)
datenbank/         ← Tabellen und Einrichtungsanleitung für die Datenbank (ANLEITUNG.md)
```

## Hintergrundmusik

Die Lieder liegen im Ordner `musik/` und stehen in `index.html` in der Liste `MUSIK.dateien`. Sie laufen nacheinander und danach wieder von vorn. Ein neues Lied: MP3 in den Ordner legen und eine Zeile wie `'musik/winter.mp3',` ergänzen. Fehlt eine Datei, wird sie übersprungen. Fehlen alle, bleibt die Seite still und der Regler wird ausgeblendet.

Die Spiele öffnen sich innerhalb der Startseite, deshalb läuft die Musik beim Wechsel ins Spiel einfach weiter. Browser spielen Ton erst nach dem ersten Klick ab. Ob die Musik an oder aus ist und wie laut, merkt sich der Browser.

Achte bei der Musik auf die Rechte: Für eine öffentliche Seite eignet sich freie Musik, zum Beispiel unter einer Creative-Commons-Lizenz.

## Neues Spiel eintragen

1. Den Ordner des Spiels hochladen, zum Beispiel `bruchrechnen/` mit einer `index.html` darin.
2. Auf GitHub `index.html` öffnen, auf den Stift klicken und in der Liste `SPIELE` einen Eintrag ergänzen:

```js
{
  titel: 'Bruchrechen-Rallye',
  ordner: 'bruchrechnen/',
  beschreibung: 'Brüche kürzen, erweitern und vergleichen.',
  fach: 'Mathe',
  klassen: [6, 7],
  dauer: '20 Min',
  symbol: 'rechnen',
  sichtbar: true,
},
```

3. Unten auf „Commit changes“ klicken. Nach etwa einer Minute ist das Spiel auf der Seite.

Mögliche Symbole: `roboter`, `rechnen`, `buch`, `sprache`, `globus`, `karte`, `labor`, `atom`, `code`, `musik`, `kunst`, `geschichte`, `idee`, `spiel`. Statt eines Symbols geht auch ein Bild: `bild: 'bruchrechnen/vorschau.png'` (Seitenverhältnis 2 : 1).

Ein Spiel vorübergehend ausblenden: `sichtbar: false`.

## Link nur für eine Klasse

Die Filter stehen in der Adresse. `…/?klasse=6` zeigt nur Spiele für Klasse 6, `…/?klasse=9&fach=Mathe` nur Mathe für Klasse 9. Diesen Link kannst du direkt an eine Klasse weitergeben.

Wenn ein eingetragener Ordner online nicht gefunden wird, zeigt die Karte einen roten Hinweis.

## Impressum, Datenschutz und Sicherheit

- `rechtliches.html` enthält Impressum und Datenschutzerklärung. Oben in der Datei stehen im Block `ANGABEN` Name, Anschrift und E-Mail. Solange dort noch eckige Klammern stehen, sind die Stellen auf der Seite gelb markiert.
- Verlinkt ist die Seite oben links in der Leiste der Übersicht (rechts daneben die Musik), in der Leiste über jedem geöffneten Spiel und in den Spielen, wenn sie direkt aufgerufen werden. In der Übersicht öffnet sie sich innerhalb der Seite, damit die Musik weiterläuft.
- `_headers` enthält Sicherheitsregeln für Cloudflare Pages. Strenge Regeln gelten nur für die Übersicht, `rechtliches.html` und die Spiele, die in `_headers` aufgeführt sind (darunter `oberstufenlektorat/`). Neue Spiele in anderen Ordnern sind davon nicht betroffen. Die Seite kann nicht in fremde Seiten eingebettet werden.
- Der Meister des 1x1 speichert Türme in einer Cloudflare-D1-Datenbank, sobald sie eingerichtet ist. Anleitung, Datenschutz-Hinweise und ein Textvorschlag für `rechtliches.html` stehen in `datenbank/ANLEITUNG.md`. Ohne Datenbank läuft das Spiel ohne Anmeldung.
- Das Online-Duell lässt sich in `schneeroboter/js/duel.js` mit `ONLINE_DUELL = false` ausblenden. Dann kannst du in `rechtliches.html` den Abschnitt „Online-Duell zu zweit“ löschen.
