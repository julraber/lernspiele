# Datenbank einrichten (Cloudflare D1)

Die ganze Seite braucht jetzt eine Anmeldung. Ohne Datenbank kommt niemand mehr über die Anmeldung hinaus, nur Impressum und Datenschutz bleiben offen. Alles geht im Browser im Cloudflare-Dashboard, ohne Terminal.

## Was wo liegt

```
functions/api/[[pfad]].js   ← Server-Schnittstelle, alle Adressen unter /api/
datenbank/schema.sql        ← Tabellen für eine ganz neue Datenbank
datenbank/neuaufbau.sql     ← Umbau einer Datenbank von vor dem 22.12.2026
datenbank/erweiterung-auswertung.sql ← drei Tabellen für Fortschritt und Fehler (Dezember 2026)
datenbank/ANLEITUNG.md      ← diese Anleitung
gemeinsam/                  ← Anmeldung, Leiste, Menü und QR-Codes für alle Spiele
lehrkraft/                  ← Lehrkraft-Bereich (Klassen, Freischaltungen, Login-Karten)
```

Cloudflare Pages erkennt den Ordner `functions/` beim Hochladen auf GitHub von selbst. Es ist kein Build-Befehl nötig.

## Du hast die Datenbank schon (Umbau auf die gemeinsame Anmeldung)

Gilt, wenn der Meister des 1x1 schon mit Anmeldung lief.

1. Alle Dateien auf GitHub hochladen und warten, bis Cloudflare fertig veröffentlicht hat.
2. Im Cloudflare-Dashboard **Storage & Databases → D1 SQL Database** → deine Datenbank → **Console**.
3. Den kompletten Inhalt von `datenbank/neuaufbau.sql` hineinkopieren und **Execute** drücken.

Dabei werden alle Klassen, Kinderkonten, Türme und Anmeldungen gelöscht und in neuer Form angelegt. Die Konten der Lehrkräfte und die gesammelten Antworten aus dem Oberstufenlektorat bleiben erhalten. Alle Lehrkräfte melden sich danach mit ihrem bisherigen Passwort an und legen ihre Klassen neu an.

`GEHEIMNIS` und die Verbindung `DB` bleiben, wie sie sind. Fertig, die Schritte 1 bis 5 unten brauchst du dann nicht.

## Umstellung auf mehrere Schulen (Dezember 2026)

In der Datenbank ist nichts von Hand zu tun. Nach dem Hochladen baut der Server die Datenbank beim ersten Aufruf der Seite selbst um:

- Es kommen die Tabelle `schulen` und drei Spalten dazu. Gelöscht wird nichts.
- Alle vorhandenen Lehrkräfte, Klassen und Kinder gehören danach zum Staatlichen Gymnasium „Wilhelm von Humboldt“ Nordhausen. Passwörter, PINs, Login-Karten und Spielstände gelten weiter.
- Das älteste Konto mit Verwaltungsrecht (das aus der Einrichtung) wird Superadmin. Wer sonst schon Lehrkräfte verwalten durfte, ist danach Schuladmin dieser Schule.

## Auswertung einrichten (Fortschritt und Fehler)

Gilt für eine Datenbank, die schon läuft. Bei einer ganz neuen Datenbank sind die Tabellen schon in `schema.sql` enthalten.

1. Alle Dateien auf GitHub hochladen und warten, bis Cloudflare fertig veröffentlicht hat.
2. Im Cloudflare-Dashboard **Storage & Databases → D1 SQL Database** → deine Datenbank → **Console**.
3. Den Inhalt von `datenbank/erweiterung-auswertung.sql` hineinkopieren und ausführen. Die Konsole hat nur eine Zeile: Kommentare (alles hinter `--`) weglassen und alles in eine Zeile schreiben.

Es wird nichts gelöscht, nur drei Tabellen kommen dazu. Zweimal ausführen schadet nicht. Solange die Tabellen fehlen, laufen die Spiele ganz normal weiter, nur die Auswertung bleibt leer und zeigt einen Hinweis.

## Neue Datenbank, Schritt für Schritt

Dauer: etwa 15 Minuten, einmalig.

### 1. Datenbank anlegen

1. Im Cloudflare-Dashboard links **Storage & Databases → D1 SQL Database** öffnen.
2. **Create** wählen, Name zum Beispiel `lernspiele`, Ort (Location) möglichst **Western Europe**. Anlegen.
3. In der neuen Datenbank auf **Console** gehen.
4. Den kompletten Inhalt von `datenbank/schema.sql` hineinkopieren und **Execute** drücken.

### 2. Datenbank mit der Website verbinden

1. **Workers & Pages** → das Pages-Projekt der Lernspiele-Website öffnen.
2. **Settings → Bindings → Add → D1 database**.
3. Variable name: `DB` (genau so, in Großbuchstaben). Datenbank auswählen. Speichern.
4. Am besten für **Production** und **Preview** eintragen.

### 3. Zwei geheime Einstellungen eintragen

Im selben Projekt unter **Settings → Variables and Secrets → Add**, Typ jeweils **Secret**:

| Name | Wert |
|---|---|
| `GEHEIMNIS` | ein langer Zufallstext, mindestens 32 Zeichen |
| `EINRICHTUNGSCODE` | ein Code, den du dir für die Einrichtung ausdenkst |

Einen guten Zufallstext für `GEHEIMNIS` erzeugt auf dem Mac das Programm Terminal mit:

```bash
openssl rand -base64 32
```

Wichtig: `GEHEIMNIS` danach **nie mehr ändern**. Er wird beim Prüfen von PINs und Passwörtern gebraucht. Ändert er sich, funktioniert kein Passwort und keine PIN mehr. Schreib ihn dir an einem sicheren Ort auf.

### 4. Neu veröffentlichen

Einstellungen gelten erst nach der nächsten Veröffentlichung. Entweder eine kleine Änderung auf GitHub hochladen oder in Cloudflare unter **Deployments** beim letzten Eintrag **Retry deployment** wählen.

Prüfen: `https://DEINE-ADRESSE/api/status` im Browser öffnen. Dort soll `{"ok":true,"eingerichtet":false}` stehen. Steht dort ein Fehler, nennt er, welche Einstellung fehlt.

### 5. Dein eigenes Konto anlegen

1. Die Seite öffnen und unten auf **Login für Lehrkräfte** klicken.
2. Es erscheint „Erste Einrichtung“. Einrichtungscode, Benutzername, Anzeigename und ein Passwort eintragen.
3. Fertig. Dein Konto ist Superadmin. Die Einrichtung ist ab jetzt gesperrt.

Den `EINRICHTUNGSCODE` kannst du danach in Cloudflare wieder löschen.

## Schulen, Schuladmins und Lehrkräfte

| | Superadmin (du) | Schuladmin | Lehrkraft |
|---|---|---|---|
| Schulen anlegen, umbenennen, löschen | ja | nein | nein |
| Schuladmins ernennen | ja | nein | nein |
| Lehrkräfte anlegen, löschen, neues Startpasswort | alle Schulen | eigene Schule | nein |
| Konten von Schuladmins ändern | ja | nein | nein |
| Admin-Modus: Klassen ansehen, ohne beizutreten | alle Schulen | eigene Schule | nein |

**Neue Schule:** Menü oben rechts → **Schulen und Lehrkräfte** → Name eintragen → **Schule anlegen**. Danach öffnet sich die Schule, und du trägst dort den ersten Schuladmin ein.

**Neue Lehrkraft:** in der Schule (Superadmin) oder unter Menü → **Lehrkräfte verwalten** (Schuladmin) Anzeigename und Benutzername eintragen → **Zugang anlegen**. Es erscheinen Adresse, Schule, Benutzername und ein Startpasswort zum Kopieren. Beim ersten Anmelden wird ein eigenes Passwort gewählt. Passwort vergessen: dort **Neues Startpasswort**. E-Mail-Adressen gibt es nicht. Jedes Konto gehört fest zu einer Schule. Den Benutzernamen `mueller` darf es deshalb an jeder Schule einmal geben, die Anmeldung klappt nur mit der richtigen Schule.

**Schuladmin ernennen:** in der Schule den Schalter **Schuladmin** neben dem Namen einschalten. Ausschalten nimmt das Recht wieder weg.

**Schule löschen** geht erst, wenn sie keine Lehrkräfte und keine Klassen mehr hat.

## So arbeiten Lehrkräfte damit

1. Menü oben rechts → **Meine Klassen** → **Klasse oder Kurs anlegen**. Namen wie „6.2“, „6/2“ oder „Klasse 6-II“ werden erkannt. Gibt es die Klasse schon, schlägt die Seite vor, ihr beizutreten, statt sie doppelt anzulegen. In Klasse 11 und 12 sind freie Kursnamen möglich, zum Beispiel „De eA 1“.
2. Spitznamen eintragen, einen pro Zeile. Sofort erscheinen die **Login-Karten** mit QR-Code, Klassencode, Spitzname und PIN, 8 Karten pro A4-Seite. **Karten drucken** drücken.
3. In der Klasse die **Spiele freischalten**, die die Kinder sehen sollen. Die Kinder sehen nur freigeschaltete Spiele.
4. Die Kinder scannen den QR-Code oder wählen ihre Schule und tippen den Klassencode ein. Das Gerät merkt sich die Schule. Dann wählen sie ihren Namen und tippen die PIN. Danach startet die Musik und jedes Spiel macht dort weiter, wo das Kind aufgehört hat, auch auf einem anderen Gerät.

Weiteres:

- **Mehrere Lehrkräfte pro Klasse.** Jede Lehrkraft kann jeder Klasse ihrer Schule beitreten und wieder austreten. Freischaltungen gelten für alle Lehrkräfte der Klasse. Löschen kann man eine Klasse nur, wenn man die einzige Lehrkraft darin ist.
- **Fun Games.** Spiele für zwischendurch, zum Beispiel wenn jemand früher fertig ist. In der Klasse ganz oben bei den Spielen einschalten und ein Codewort vergeben. Die Kinder sehen davon nichts, bis sie das Codewort in der Spielesuche eingeben. Ausschalten schließt laufende Spiele. Lehrkräfte geben in der Suche immer einfach „Schabernack“ ein. Der Schalter gilt für alle Lehrkräfte der Klasse, also nach der Stunde wieder ausschalten.
- **Schuljahreswechsel.** Klassen sind an den Abiturjahrgang gebunden. Am 1. August wird aus der 6.2 von selbst die 7.2. Nach dem Abitur wird die Klasse archiviert und ein Jahr später automatisch gelöscht.
- **Fortschritt und Fehler.** In der Klasse oben → **Fortschritt und Fehler**, oder im Menü unter **Rückmeldungen aus den Spielen**. Pro Spiel: die Klassenübersicht (wie weit jedes Kind ist), schwierige Aufgaben, typische falsche Antworten und mit einem Klick auf den Namen die Einzelansicht eines Kindes über alle Spiele. Fehlerzahlen gelten für das laufende Schuljahr und werden am 1. August gelöscht. Selbst getippte Texte werden nie gespeichert, nur gezählt.
- **In der Klasse:** einem Kind eine neue PIN geben (hebt auch eine Sperre auf), umbenennen, löschen, Kinder nachtragen, alle Karten neu drucken (dafür bekommen alle neue PINs), beim 1x1 Auswahl und Skyline einstellen, Türme auf 0 setzen.
- **Alles freischalten.** Im Menü schaltet dieser Schalter für Lehrkräfte alle Level und Aufgaben in allen Spielen frei. Er ist zu Beginn an. Spielstände von Lehrkräften werden nicht auf dem Server gespeichert.
- PINs werden nur verschlüsselt gespeichert. Deshalb kann man eine Karte nicht später noch einmal mit derselben PIN drucken, sondern nur mit einer neuen. Kinder können ihre PIN nicht selbst ändern.

## Sicherheit, kurz erklärt

- **Keine Registrierung.** Konten entstehen nur über den Lehrkraft-Bereich.
- **Passwörter** werden mit PBKDF2 (Salz und `GEHEIMNIS`) gespeichert, **PINs** mit HMAC und `GEHEIMNIS`. Ohne das Geheimnis kann man aus der Datenbank weder Passwörter noch PINs zurückrechnen.
- **Sperren**: Falsche PINs sperren ein Kind nach 5 Versuchen für einige Minuten, falsche Passwörter eine Lehrkraft für 15 Minuten. Zusätzlich bremst der Server Geräte, die viele Klassencodes oder PINs ausprobieren.
- **Gegen Schummeln beim 1x1**: Der Server nimmt höchstens 30 Etagen auf einmal an und danach höchstens eine Etage pro 1,2 Sekunden.
- **Anmeldungen** laufen nach 12 Stunden ab. Kinder melden sich am nächsten Tag mit ihrer PIN neu an.
- **Spielstände** sind pro Spiel höchstens 200 KB groß.
- **Meldungen für die Auswertung**: höchstens 60 Ereignisse pro Anfrage und 120 Anfragen pro Kind in 10 Minuten. Lehrkräfte melden nichts.

## Datenschutz

Gespeichert werden: Namen der Schulen, Benutzername und Anzeigename der Lehrkräfte, Klassenname mit Abiturjahrgang, Spitznamen der Kinder, verschlüsselte Passwörter und PINs, die Freischaltungen, die Spielstände jedes Kindes, beim 1x1 Etagen und eine Tagesstatistik, je Kind und Spiel der Fortschritt sowie Versuche und Fehler je Aufgabe mit den gewählten falschen Antwortmöglichkeiten (kein Freitext, gelöscht am 1. August), anonyme Antworten aus dem Oberstufenlektorat und für die Sperren ein Prüfwert der IP-Adresse (höchstens 24 Stunden). Keine Nachnamen, E-Mail-Adressen oder Geburtsdaten. Es werden keine Cookies gesetzt. Der Abschnitt „Anmeldung“ in `rechtliches.html` beschreibt das für die Nutzerinnen und Nutzer.

Vor dem Einsatz mit Klassen: mit der Schulleitung und dem Datenschutzbeauftragten der Schule sprechen, weil die Daten bei Cloudflare verarbeitet werden. Für Cloudflare gibt es einen Auftragsverarbeitungsvertrag (Data Processing Addendum), der im Dashboard abgeschlossen werden kann.

## Oberstufenlektorat: unbekannte Antworten

Im Spiel „Was passt zusammen?“ meldet das Spiel Antworten, die in keiner Liste stehen, anonym an den Server: nur die Aufgabennummer und das eingegebene Wort. Gleiche Antworten werden zusammengezählt.

- Ansehen: Menü oben rechts → **Rückmeldungen aus den Spielen** → **Unbekannte Antworten**.
- Einordnen (nur Superadmin, die Liste gilt für alle Schulen): die Antwort in `oberstufenlektorat/js/aufgaben-was-passt.js` bei `richtig`, `moeglich` (mit Hinweis) oder `fehler` (mit Erklärung) ergänzen und danach auf **Eingeordnet** klicken.
- Schutz: höchstens 60 Meldungen pro Gerät in 10 Minuten und höchstens 5000 verschiedene Einträge.

## Lokal testen (optional)

Mit Cloudflares Werkzeug wrangler (braucht Node.js) lässt sich die Seite samt Anmeldung lokal testen:

```bash
npx wrangler pages dev . --d1 DB=lernspiele-test --binding GEHEIMNIS=lokaler-test-schluessel-1234567890 --binding EINRICHTUNGSCODE=test
```

Die Tabellen der lokalen Datenbank legt man an mit:

```bash
npx wrangler d1 execute lernspiele-test --local --file datenbank/schema.sql
```

Den Ordner `.wrangler` nicht auf GitHub hochladen.
