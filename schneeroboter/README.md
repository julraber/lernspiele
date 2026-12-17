# Schneeroboter: Programmiere die Route

Programmier-Rätsel für den MBI-Unterricht (Klasse 6). Ein Roboter bringt Pakete durch Schnee, Tannenwald und Glatteis zur Winterstation. Die Schülerinnen und Schüler bauen sein Programm aus Pfeilen und Wiederhole-Blöcken.

## Inhalt

- **22 Level in 5 Kapiteln:** Losfahren, Tannen und Glatteis, Fehlersuche (kaputte Programme reparieren), Wiederholen, Profi-Strecken (Schleife in der Schleife)
- **Sterne** für kurze Programme. Wer drei Sterne will, muss optimieren.
- **Kartenbauer** (frei nach Level 12): eigene Karte bauen, selbst lösen, dann als Code weitergeben
- **Geschenke-Duell** (frei nach Level 17): Bonusspiel gegen den Computer oder zu zweit übers Internet mit einem gemeinsamen Code
- **Tipp-Knopf** in jedem Level. Nach 4 Fehlversuchen kann man ein Level überspringen.
- Bedienung mit Maus, Touch oder Tastatur (Pfeiltasten, Rücktaste, `W` für Wiederhole, `Esc` verlässt einen Wiederhole-Block, `Enter` startet)

Der Fortschritt wird nur im Browser gespeichert (localStorage). Es gibt keine Anmeldung, und es werden keine Daten gesammelt.

## Für die Lehrkraft

- `…/?lehrkraft` schaltet in diesem Browser alle Level und Extras frei, `…/?lehrkraft=aus` schaltet das wieder ab.
- `…/?neustart` löscht den Fortschritt in diesem Browser.

## Online-Duell: was dahinter steckt

Das Duell verbindet zwei Browser direkt miteinander (WebRTC). Zum Finden nutzt es den kostenlosen öffentlichen Vermittlungsserver von PeerJS (`0.peerjs.com`). Die Bibliothek PeerJS 1.5.4 liegt in `js/vendor/` (MIT-Lizenz). Die Verbindung entsteht nur, wenn jemand im Duell auf „Verbinden“ klickt. Übertragen werden nur die Spielzüge.

Wenn das Schulnetz WebRTC oder diese Server blockiert, zeigt die Seite einen Hinweis. Dann bleibt „Gegen den Computer“.

## Veröffentlichen mit GitHub und Cloudflare Pages

Die Seite ist rein statisch: kein Build-Schritt, keine Abhängigkeiten.

1. Neues Repository auf GitHub anlegen und den Inhalt dieses Ordners hochladen (`index.html` liegt ganz oben).
2. In Cloudflare: **Workers & Pages → Erstellen → Pages → Mit Git verbinden**, das Repository auswählen.
3. Build-Einstellungen: Framework **Keins**, Build-Befehl **leer**, Ausgabeverzeichnis **`/`**.
4. Speichern und bereitstellen. Nach etwa einer Minute ist die Seite unter `https://<name>.pages.dev` erreichbar.

Jede Änderung, die du auf GitHub hochlädst, landet automatisch auf der Seite.

## Lokal ausprobieren

Die Seite nutzt JavaScript-Module und muss daher über einen kleinen Webserver laufen (Doppelklick auf `index.html` reicht nicht):

```bash
python3 -m http.server 8000
```

Dann `http://localhost:8000` öffnen.

## Level ändern

Die Level stehen in `js/levels.js` als kleine Textkarten. `node tools/check-levels.mjs` prüft, dass jedes Level lösbar ist und die Musterlösungen stimmen.
