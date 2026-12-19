# Datenbank einrichten (Cloudflare D1)

Ohne diese Einrichtung läuft „Meister des 1x1“ trotzdem: Der Turm wird dann nur im Browser des Geräts gespeichert, und der Knopf „Mit Klassencode anmelden“ ist ausgeblendet. Die Schritte unten schalten Anmeldung, Lehrkraft-Bereich und Skyline frei. Alles geht im Browser im Cloudflare-Dashboard, ohne Terminal.

Dauer: etwa 15 Minuten, einmalig.

## Was wo liegt

```
functions/api/[[pfad]].js   ← Server-Schnittstelle, alle Adressen unter /api/
datenbank/schema.sql        ← Tabellen für eine neue Datenbank
datenbank/erweiterung-2.sql ← Nachrüstung für Datenbanken von vor dem 19.12.2026 (Auswahl des 1x1, Fehlerauswertung)
datenbank/ANLEITUNG.md      ← diese Anleitung
einmaleins/                 ← das Spiel
einmaleins/lehrkraft/       ← Lehrkraft-Bereich
```

Cloudflare Pages erkennt den Ordner `functions/` beim Hochladen auf GitHub von selbst. Es ist kein Build-Befehl nötig.

## 1. Datenbank anlegen

1. Im Cloudflare-Dashboard links **Storage & Databases → D1 SQL Database** öffnen.
2. **Create** wählen, Name `einmaleins`, Ort (Location) möglichst **Western Europe**. Anlegen.
3. In der neuen Datenbank auf **Console** gehen.
4. Den kompletten Inhalt von `datenbank/schema.sql` hineinkopieren und **Execute** drücken.
   Wurde die Datenbank schon vor dem 19.12.2026 angelegt, stattdessen einmalig `datenbank/erweiterung-2.sql` ausführen. Zweimal ausführen geht nicht, die Konsole meldet dann „duplicate column“, das ist harmlos.
5. Unter **Tables** sollten jetzt fünf Tabellen stehen: `lehrkraefte`, `klassen`, `schueler`, `sitzungen`, `drosselung`.

## 2. Datenbank mit der Website verbinden

1. **Workers & Pages** → das Pages-Projekt der Lernspiele-Website öffnen.
2. **Settings → Bindings → Add → D1 database**.
3. Variable name: `DB` (genau so, in Großbuchstaben). Datenbank: `einmaleins`. Speichern.
4. Am besten für **Production** und **Preview** eintragen.

## 3. Zwei geheime Einstellungen eintragen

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

## 4. Neu veröffentlichen

Einstellungen gelten erst nach der nächsten Veröffentlichung. Entweder eine kleine Änderung auf GitHub hochladen oder in Cloudflare unter **Deployments** beim letzten Eintrag **Retry deployment** wählen.

Prüfen: `https://DEINE-ADRESSE/api/status` im Browser öffnen. Dort soll `{"ok":true,"eingerichtet":false}` stehen. Steht dort ein Fehler, nennt er, welche Einstellung fehlt.

## 5. Dein eigenes Konto anlegen

1. `https://DEINE-ADRESSE/einmaleins/lehrkraft/` öffnen.
2. Es erscheint „Erste Einrichtung“. Einrichtungscode, Benutzername, Anzeigename und ein Passwort eintragen.
3. Fertig. Dein Konto hat das Verwaltungsrecht. Die Einrichtungsseite ist ab jetzt gesperrt.

Den `EINRICHTUNGSCODE` kannst du danach in Cloudflare wieder löschen.

## 6. Kolleginnen und Kollegen eintragen

Im Lehrkraft-Bereich oben auf **Lehrkräfte** → Name und Benutzername eintragen → **Zugang anlegen**. Es erscheinen Adresse, Benutzername und ein Startpasswort, mit einem Knopf zum Kopieren. Beim ersten Anmelden wählt die Kollegin oder der Kollege ein eigenes Passwort. Passwort vergessen: **Neues Startpasswort**.

Jede Lehrkraft sieht nur ihre eigenen Klassen.

## So arbeiten Lehrkräfte damit

1. **Neue Klasse anlegen**: Klassenname und Spitznamen eintragen, einen pro Zeile (zum Beispiel aus einer Liste kopieren).
2. Sofort erscheinen die **Login-Karten** mit Klassencode, Spitzname und PIN, 8 Karten pro A4-Seite zum Ausschneiden. **Karten drucken** drücken.
3. Die Kinder öffnen das Spiel, tippen auf „Mit Klassencode anmelden“, geben den Code ein, wählen ihren Namen und tippen die PIN.

In einer Klasse kann die Lehrkraft außerdem:

- einem Kind eine neue PIN geben (hebt auch eine Sperre nach Fehlversuchen auf), umbenennen oder löschen,
- Kinder nachtragen,
- alle Karten neu drucken (dafür bekommen alle neue PINs),
- die Skyline für die Kinder ein- und ausschalten,
- alle Türme zum Halbjahr auf 0 setzen oder die Klasse löschen.

PINs werden nur gehasht gespeichert. Deshalb kann man eine Karte nicht später noch einmal mit derselben PIN drucken, sondern nur mit einer neuen.

## Sicherheit, kurz erklärt

- **Keine Registrierung.** Konten entstehen nur über den Lehrkraft-Bereich.
- **Passwörter** werden mit PBKDF2 (40 000 Runden, Salz und `GEHEIMNIS`) gespeichert, **PINs** mit HMAC und `GEHEIMNIS`. Ohne das Geheimnis kann man aus der Datenbank weder Passwörter noch PINs zurückrechnen.
- **Sperren**: 5 falsche PINs sperren ein Kind für 5 Minuten (danach länger), 5 falsche Passwörter eine Lehrkraft für 15 Minuten. Zusätzlich bremst der Server Geräte, die viele falsche Klassencodes oder PINs ausprobieren.
- **Gegen Schummeln**: Der Server nimmt höchstens 30 Etagen auf einmal an und danach höchstens eine Etage pro 1,2 Sekunden. Automatisches Hochzählen bringt also nichts. Die Werte stehen oben in `functions/api/[[pfad]].js`.
- **Anmeldungen** laufen nach 12 Stunden ab. Kinder melden sich am nächsten Tag mit ihrer PIN neu an.

## Datenschutz

Gespeichert werden nur: Benutzername und Anzeigename der Lehrkräfte, Klassenname, Spitzname der Kinder, gehashte Passwörter und PINs, die Etagenzahl, pro Tag die Zahl der erledigten Aufgaben und Fehler (nur für die Lehrkraft sichtbar, nach 400 Tagen automatisch gelöscht) und für die Sperren eine gehashte Form der IP-Adresse (höchstens 24 Stunden). Keine Nachnamen, E-Mail-Adressen oder Geburtsdaten. Es werden keine Cookies gesetzt, Anmeldungen liegen im Speicher des Browsers.

Vor dem Einsatz mit Klassen: kurz mit der Schulleitung oder dem Datenschutzbeauftragten sprechen, weil die Daten bei Cloudflare liegen. Für Cloudflare gibt es einen Auftragsverarbeitungsvertrag (Data Processing Addendum), der im Dashboard abgeschlossen werden kann.

Vorschlag für einen neuen Abschnitt in `rechtliches.html` (bitte prüfen und anpassen):

> **Meister des 1x1: Anmeldung mit Klassencode**
> Lehrkräfte können für ihre Klassen Konten anlegen. Dafür werden der Klassenname, ein Vor- oder Spitzname des Kindes, eine vierstellige PIN in verschlüsselter (gehashter) Form, die Zahl der gebauten Etagen und pro Tag die Zahl der bearbeiteten Aufgaben und Fehler gespeichert. Die Fehlerzahlen sieht nur die Lehrkraft der Klasse, sie werden nach spätestens 400 Tagen automatisch gelöscht. Zum Schutz vor Missbrauch wird die IP-Adresse als nicht rückrechenbarer Hashwert höchstens 24 Stunden gespeichert. Die Daten liegen in einer Datenbank von Cloudflare (Cloudflare, Inc.) und werden gelöscht, sobald die Lehrkraft das Kind oder die Klasse löscht. Ohne Anmeldung bleibt der Spielstand nur im Browser des Geräts.

## Lokal testen (optional)

Der normale Vorschau-Server zeigt das Spiel ohne Anmeldung. Mit Anmeldung lässt es sich lokal mit Cloudflares Werkzeug wrangler testen (braucht Node.js):

```bash
npx wrangler pages dev . --d1 DB=einmaleins-test --binding GEHEIMNIS=lokaler-test-schluessel-1234567890 --binding EINRICHTUNGSCODE=test
```

Die lokale Datenbank ist zuerst leer. Ihre Tabellen legt man an, indem man `schema.sql` mit `sqlite3` in die Datei unter `.wrangler/state/v3/d1/` einspielt. Den Ordner `.wrangler` nicht auf GitHub hochladen.
