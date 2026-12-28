# Regeln für Robo

Ethik, Klasse 8. Geplant für eine Unterrichtsstunde mit etwa 30–35 Minuten Spielzeit und anschließender Diskussion. Die Spieldauer ist eine Schätzung.

## Installation

Den vollständigen Ordner `regeln-fuer-robo/` direkt neben die anderen Spiele in `Lernspiele-Website/` legen und diesen neuen Ordner hochladen. Die Spieleliste wird bei der Veröffentlichung aus `spiel.json` erstellt. Es sind keine Änderungen an der Startseite, an der Datenbank oder an den gemeinsamen Bausteinen erforderlich. Die Plattform öffnet das Spiel nach der Anmeldung im Rahmen. Die separate HTML-Testfassung gehört nicht in den Website-Ordner.

## Unterricht

Die Lernenden unterscheiden Wert und Handlungsregel, untersuchen Konflikte, beurteilen Ausnahmen und begründen die Grenzen automatisierter Entscheidungen. Es handelt sich um fiktive pädagogische Fallbeispiele. Die engen Definitionen von Gerechtigkeit als gleicher Zeit und Ehrlichkeit als vollständiger Auskunft sind bewusst diskutierbar. Der Hilferuf im letzten Fall ist immer fest eingebaut.

- Montag werden sechs Regeln sortiert. Ein Zeitungsauftrag und der Garten zeigen das Prinzip.
- Dienstag geht es um den Ernährungsplan, ein Geräusch hinter der Tür und die Verteilung von 40 Gesprächsminuten. Für eine andere Verteilung zuerst bei einer Person Minuten abziehen.
- Mittwoch werden bis zu drei der sieben vorgefertigten Wenn-dann-Regeln gewählt. Beim Rückspulen bleibt das Original erhalten. Die Zusatzregeln haben vor den Grundregeln Vorrang.
- Donnerstag folgen die Überraschung, der abgesagte Besuch und zwei gleichzeitige Anliegen.
- Freitag folgen ein Hilferuf, eine begründete Einsatzempfehlung mit Fallauswahl und das druckbare persönliche Protokoll. Die Begründung erfolgt mündlich oder im Heft.
- Im Labor können zwei Programme unabhängig voneinander an vier neuen Fällen verglichen werden.

Für die Sicherung zwei gegensätzliche Entscheidungen am Gartentor vergleichen lassen. Welche Information hätte Robo vorher erfragen müssen? Wer trägt Verantwortung, wenn ein Programm eine Regel genau befolgt und jemand dadurch benachteiligt wird?

## Bedienung und Datenschutz

Reihenfolge durch Ziehen oder über Pfeiltasten auf den Karten ändern. Alle Aktionen sind als Schaltflächen auch per Tab und Eingabe erreichbar. Die Ortsmarken öffnen die Räume. Die Kopfzeile führt zur Spielstartseite. Im Protokoll sind frühere Entscheidungen einsehbar. Das Labor wird nach dem Abschluss freigeschaltet. Mit „Alles freischalten“ steht der Stationssprung für Lehrkräfte zur Verfügung. Dafür werden Beispieldaten im Arbeitsspeicher erzeugt.

Wie bei „Ein Leben in 80 Karten“ bleiben Rangfolgen, Prognosen und Reaktionen kontogebunden auf dem Gerät (sync: false). Zum Fortsetzen dasselbe Gerät und Browserprofil verwenden. Die Plattform erhält nur bearbeitete Stationen und den Fortschritt, keine Moralwertung oder falschen Antworten. Eine neue Woche setzt die persönliche Runde zurück. Der Abschlussmerker bleibt. Kurze technische Geräusche entstehen lokal. Die Hintergrundmusik und der Designwechsel kommen aus der Plattform.

## Dateien

- index.html, spiel.json und favicon.svg für Start, Metadaten und Spielsymbol
- vorschau.webp und bilder/ mit allen 46 weiteren WebP-Dateien
- css/style.css für Oberfläche, Dunkelmodus, reduzierte Bewegung und Druck
- js/regeln.js für Figuren, Wertregeln, Einsätze, Zusatzregeln und Folgen
- js/app.js für Bedienung, Verlauf, Simulation, Labor, Protokoll und Speicher
- werkzeuge/pruefen.mjs für einen optionalen Offline-Test mit Node.js 24

Im Spielordner prüft `node werkzeuge/pruefen.mjs` alle 720 Rangfolgen mit den 64 möglichen Mengen von null bis drei Zusatzregeln in 13 Situationen. Der Test benötigt keine externen Pakete.
