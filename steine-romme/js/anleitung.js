// Die Regeln, wie sie im Spiel stehen
import { gruppe, bildStein, ausText } from './steine.js';
import { ERSTE_PUNKTE, JOKER_PUNKTE, START_STEINE, STRAFSTEINE } from './regeln.js';

const einer = (t) => `<span class="gruppe">${ausText(t).map((id) => bildStein(id)).join('')}</span>`;
const umbau = (titel, text, brett, vorher, nachher) => `
  <div class="umbau">
    <h4>${titel}</h4>
    <p>${text}</p>
    <dl class="schritte">
      <div><dt>Auf deinem Brett</dt><dd>${einer(brett)}</dd></div>
      <div><dt>Auf dem Tisch</dt><dd>${vorher.map(gruppe).join('')}</dd></div>
      <div><dt>Nach deinem Zug</dt><dd>${nachher.map(gruppe).join('')}</dd></div>
    </dl>
  </div>`;

// jokerBeginn: Einstellung der laufenden Partie, undefined ohne Partie
export const regeln = (jokerBeginn) => `
  <p class="gross">Wer zuerst alle Steine vom eigenen Brett gelegt hat, gewinnt die Runde.</p>

  <h3>Die Steine</h3>
  <p>Es gibt 106 Steine: die Ziffern 1 bis 13 in Schwarz, Rot, Blau und Gelb, jeden Stein zweimal, dazu 2 Joker. Alle bekommen ${START_STEINE} Steine, der Rest liegt verdeckt im Pot. Wer beim Auslosen die höchste Ziffer zieht, beginnt.</p>

  <h3>Was darf auf dem Tisch liegen?</h3>
  <div class="zwei">
    <div><h4>Serie</h4>${gruppe('r8 r9 r10 r11')}<p>Mindestens 3 Steine derselben Farbe mit aufeinanderfolgenden Ziffern. Nach der 13 ist Schluss, eine 1 passt dort nicht.</p></div>
    <div><h4>Reihe</h4>${gruppe('g13 r13 b13')}<p>3 oder 4 Steine mit derselben Ziffer. Jede Farbe darf nur einmal vorkommen.</p></div>
  </div>

  <h3>Der erste Zug: ${ERSTE_PUNKTE} Punkte</h3>
  <p>Zum Einstieg legst du eine oder mehrere Gruppen nur aus eigenen Steinen. Zusammen müssen ihre Ziffern mindestens ${ERSTE_PUNKTE} Punkte ergeben. Danach darfst du schon im selben Zug überall anlegen, umbauen und Joker einsetzen.</p>
  <p>Ob Joker schon bei diesen ${ERSTE_PUNKTE} Punkten mitzählen, wird beim Start der Partie festgelegt. Sind sie erlaubt, zählt ein Joker so viel wie der Stein, den er ersetzt.${jokerBeginn === undefined ? '' : ` <b>In dieser Partie sind sie beim ersten Auslegen ${jokerBeginn ? 'erlaubt' : 'nicht erlaubt'}.</b>`}</p>
  <p class="beispiel">${gruppe('r9 r10 r11')}<span>9 + 10 + 11 = 30, das reicht genau</span></p>

  <h3>Dein Zug</h3>
  <ul>
    <li>Lege mindestens einen Stein von deinem Brett auf den Tisch und tippe auf „Fertig“.</li>
    <li>Kannst oder willst du nichts legen, ziehst du einen Stein aus dem Pot. Damit ist dein Zug vorbei.</li>
    <li>Alle Gruppen auf dem Tisch gehören allen. Du darfst sie umbauen, wenn am Ende deines Zuges nur vollständige Serien und Reihen daliegen.</li>
    <li>Steine vom Tisch darfst du nicht auf dein Brett nehmen.</li>
  </ul>

  <h3>Umbauen</h3>
  ${umbau('Anlegen', 'Ergänze eine Gruppe um einen passenden Stein.', 'b3 g8', ['b4 b5 b6', 's8 r8 b8'], ['b3 b4 b5 b6', 's8 r8 b8 g8'])}
  ${umbau('Wegnehmen und neu verwenden', 'Ist eine Gruppe lang genug, darfst du einen Stein herausnehmen und woanders einsetzen.', 's4 r4', ['g4 g5 g6 g7'], ['g5 g6 g7', 'g4 s4 r4'])}
  ${umbau('Teilen', 'Eine lange Serie lässt sich mit einem doppelten Stein in zwei Serien trennen.', 'b7', ['b5 b6 b7 b8 b9'], ['b5 b6 b7', 'b7 b8 b9'])}

  <h3>Joker</h3>
  <p>${gruppe('r5 J r7')}</p>
  <p>Ein Joker ersetzt jeden Stein. Die kleine Zahl auf ihm zeigt, wofür er gerade steht. Liegt ein Joker auf dem Tisch, darfst du ihn gegen den passenden Stein tauschen oder durch Umbauen frei machen. Du musst ihn dann noch im selben Zug wieder einsetzen.</p>

  <h3>Zwei Minuten Zeit</h3>
  <p>Für jeden Zug hast du 2 Minuten. Passt am Ende alles auf dem Tisch, zählt dein Zug ganz normal. Sonst bleibt dein Umbau liegen, aber alle Steine, die zu keiner vollständigen Serie oder Reihe gehören, kommen auf dein Brett. Das gilt auch für Steine, die vorher schon auf dem Tisch lagen. Dazu bekommst du ${STRAFSTEINE} Strafsteine aus dem Pot.</p>

  <h3>Ende und Punkte</h3>
  <p>Die Runde endet, sobald jemand keinen Stein mehr hat. Alle anderen zählen die Ziffern auf ihrem Brett zusammen und bekommen sie als Minuspunkte, ein Joker zählt ${JOKER_PUNKTE}. Wer gewonnen hat, bekommt die Summe als Pluspunkte.</p>
  <p>Ist der Pot leer und niemand kann mehr legen, gewinnt, wer am wenigsten Punkte auf dem Brett hat. Es zählt dann nur der Unterschied.</p>

  <h3>So bedienst du das Spiel</h3>
  <ul>
    <li><b>Ziehen:</b> Schiebe einen Stein auf den Tisch, an eine Gruppe oder an eine andere Stelle auf deinem Brett.</li>
    <li><b>Antippen:</b> Tippe einen oder mehrere Steine an und danach auf eine Gruppe oder auf „Neue Gruppe“. Ausgewählte Steine lassen sich auch zusammen ziehen.</li>
    <li><b>Was ist neu?</b> Ein goldener Rand mit schwachem Leuchten zeigt alle Steine, die seit deinem letzten Zug dazugekommen sind. Steine mit feinem hellem Rand lagen vorher in einer anderen Gruppe.</li>
    <li><b>Dein Brett</b> hat zwei Reihen und füllt sich von oben. Du kannst jeden Stein in die andere Reihe ziehen, er bleibt dort stehen.</li>
    <li>Serien ordnen sich von selbst. Ein gestrichelter Rahmen heißt: Diese Gruppe ist noch nicht vollständig.</li>
    <li>Mit dem Pfeil nimmst du den letzten Schritt zurück. Der Knopf daneben stellt den Tisch wieder so hin wie zu Beginn deines Zuges.</li>
  </ul>`;
