# Bilder für Sieben Tage Ruhm

Stand 24.12.2026: Alle sieben Bilder liegen in `bilder/` und sind eingebaut. Die Reihenfolge der Felder in den Bögen passt zum Spiel. Auf Milas Foto im Bus liegen zwei Sticker, einer auf dem Gesicht und einer auf dem Spiegelbild im Fenster.

Fehlt eine Datei, zeichnet das Spiel Figuren und Fotos als Vektorgrafik. Ein neues Bild unter demselben Namen ersetzt das alte automatisch.

Zimmer, Handy, Suchbild, Algo und Kleinteile sind Vektorgrafik in `js/grafik.js` und brauchen keine Bilder.

## So geht es

1. Alle Bilder im selben ChatGPT-Chat erstellen. Bild 3 (Mila) zuerst, und bei Bild 7 wieder hochladen, damit Mila gleich aussieht.
2. An jede Beschreibung diesen Stilsatz anhängen:

   > Stil: hochwertiger, detailreicher Cartoon wie aus einem modernen Animationsfilm, keine realistischen Menschen, weiche plastische Schattierung, warmes Hauptlicht von links oben, kühles violettes Gegenlicht von rechts, kräftige, aber nicht grelle Farben, saubere Kanten. Keine Schrift, keine Logos, keine Wasserzeichen.

3. Für die Bögen (Bild 2 bis 7) zusätzlich:

   > Quadratischer Bogen mit 2 × 2 gleich großen Feldern, ohne Trennlinien. Jede Figur als Brustbild, mittig in ihrem Feld, gleich groß, mit deutlichem Abstand zum Rand.

   Das Spiel schneidet die Felder genau in der Mitte aus. Der Hintergrund jedes Feldes sollte eine ruhige, helle Farbe haben (die Figuren erscheinen rund ausgeschnitten).

4. Als WebP speichern, so klein wie möglich, unter genau diesem Namen in `bilder/`.

## Die Dateien

| Nr. | Datei | Größe | Beschreibung |
| --- | --- | --- | --- |
| 1 | `titelbild.webp` | 1600 × 900 | Gemütliches Jugendzimmer am Abend. Eine 14-jährige Cartoonfigur sitzt von schräg hinten gesehen am Schreibtisch, das Gesicht nicht zu sehen. Vor ihr leuchtet ein Smartphone, aus dem bunte Herzen, Sprechblasen und Sterne aufsteigen. Rechts im Schatten steht ein kleiner runder Roboter mit leuchtendem Glasauge und schaut neugierig zu. Links oben ruhige Fläche. |
| 2 | `avatare.webp` | 800 × 800 | Vier verschiedene 14-Jährige zum Auswählen, alle freundlich lächelnd: Mädchen mit dunklen Locken und gelbem Kapuzenpulli; Junge mit Brille und grüner Jacke; Mädchen mit Kopftuch und lila Jeansjacke; Junge mit roten Haaren, Sommersprossen und blauem Pullover. |
| 3 | `mila.webp` | 800 × 800 | Viermal dieselbe Figur: Mila, 14, schulterlange braune Haare, orange Haarspange, türkiser Pullover. Gesichtsausdrücke: freundlich, laut lachend, verletzt mit gesenktem Blick, wütend mit verschränkten Armen. |
| 4 | `freunde.webp` | 800 × 800 | Oben links Jaro, 14, kurze schwarze Haare, Skater-Shirt, begeistert. Oben rechts derselbe Jaro, gelangweilt. Unten links Ben, 10, blonde Wuschelhaare, rote Kappe, fragend. Unten rechts derselbe Ben, erleichtert lächelnd. |
| 5 | `vico-lenny.webp` | 800 × 800 | Oben links Vico Glanz, etwa 40, gegelte Haare, glänzender lila Anzug, übertrieben breites Lächeln. Oben rechts derselbe Vico, beleidigt. Unten links Lenny, 15, dunkelblonde Haare, grauer Kapuzenpulli, selbstbewusst. Unten rechts derselbe Lenny, niedergeschlagen. |
| 6 | `testpersonen.webp` | 800 × 800 | Drei Figuren für das Algorithmus-Labor: ein zwölfjähriges Mädchen mit Zöpfen, ein Junge mit Hörgerät und Fußballtrikot, eine ältere Dame mit bunter Brille. Im vierten Feld: der Junge aus Feld zwei, sichtlich genervt. (Wird erst mit dem Algorithmus-Labor gebraucht.) |
| 7 | `postbilder.webp` | 1200 × 1200 | Vier randlose Bilder im 2 × 2-Raster, wie mit dem Handy fotografiert: oben links ein selbst gebackener, leicht schiefer Zitronenkuchen; oben rechts ein Skateboard auf einer Rampe im Abendlicht; unten links eine Katze, die in einem Karton sitzt; unten rechts Mila aus Bild 3, schlafend an ein Busfenster gelehnt. |

Die Unschärfe des Kuchenbilds an Tag 1 und der Sticker auf Milas Gesicht entstehen im Spiel, dafür braucht es keine weiteren Bilder.
