// Braubericht: Rang je Fähigkeit, häufigster eigener Fehler mit Beispiel, Satz für das Heft. Keine Rangliste.
import { ARTEN, fehlerBeispiel } from './mathe.js';
import { standbild } from './buehne.js';
import * as Sp from './speicher.js';
import { icon, mitBruch } from './ui.js';

const RANG = { Braumeister: 'Sitzt. Du brauchst hier keine Hilfe mehr.', Geselle: 'Meistens richtig. Mit etwas Übung wird es sicher.', Lehrling: 'Hier lohnen sich drei Übungsaufgaben.' };

export function bericht(app) {
  const fest = Sp.fertig(5);
  const f = Sp.haeufigsterFehler();
  const t = f && Sp.aufgabeZu(f.id);
  const bild = fest
    ? standbild('bg-7-fest', [0, 14, 1240, 710], [{ art: 'kunigunde', x: 424, s: 0.56, opt: 'freut' }, { art: 'kessel', x: 816, s: 0.48, opt: { fuell: [1, 1], anzeige: false, gross: 26 } }], 'kopfbild') : '';
  app.innerHTML = `<div class="seite seite-bericht">${bild}
    <header class="kopf"><a class="zurueck" href="#/">${icon('zurueck', 16)} Brauerei</a><h1>${fest ? 'Das Brauereifest kann beginnen' : 'Braubericht'}</h1>
      <p class="auftrag">${fest ? 'Der Meistertrank ist fertig, und Kunigunde schreibt dir deinen Braubericht.' : 'Hier siehst du, was schon sitzt und was du noch üben kannst.'}</p></header>
    <section class="urkunde" aria-label="Fähigkeiten"><h2>Was du kannst</h2><ul class="faehig">
      ${Sp.FAEHIGKEITEN.map((x) => { const w = Sp.faehigkeit(x); return `<li><div><h3>${x.name}</h3><p>${x.regel}</p></div><div class="rang">${w.rang ? `<p class="rang-name rang-${w.rang.toLowerCase()}">${w.rang}</p><p>${w.gut} von ${w.von} auf Anhieb gelöst. ${RANG[w.rang]}</p>` : '<p class="rang-name">Noch offen</p><p>Dazu hast du noch keine Aufgabe bearbeitet.</p>'}${w.von ? `<a class="knopf${w.rang === 'Lehrling' ? ' primaer' : ''}" href="#/uebung/${x.uebung}">Drei Aufgaben üben</a>` : ''}</div></li>`; }).join('')}</ul></section>
    <div class="bericht-paar">
      <section class="urkunde"><h2>Dein häufigster Fehler</h2>${f ? `<p class="fehler-name">${ARTEN[f.art]}</p><p class="gross-text">${mitBruch(fehlerBeispiel(f.art, t))}</p>` : '<p>Bisher keiner. Hier steht später ein Beispiel, falls einer dazukommt.</p>'}</section>
      <section class="urkunde"><h2>Für dein Heft</h2><p>Schreibe den Satz ab und beende ihn:</p><p class="heft">Mein Kessel ist fast explodiert, weil …</p><p class="heft">Beim nächsten Mal achte ich auf …</p></section>
    </div>
    ${Sp.laborOffen() ? `<p class="knoepfe"><a class="knopf primaer" href="#/labor">${icon('labor')} Zum geheimen Labor</a></p>` : ''}</div>`;
  return null;
}
