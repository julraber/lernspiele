// Einstieg: Router, Startseite, Punktestand in der Kopfleiste.
import { STATIONEN } from './aufgaben.js';
import { DEFS } from './grafik.js';
import { standbild } from './buehne.js';
import * as Sp from './speicher.js';
import { esc, icon, sprecherin } from './ui.js';

document.body.insertAdjacentHTML('beforeend', `<div class="verlaeufe" aria-hidden="true">${DEFS}</div>`);
const app = document.getElementById('app');
let aufraeumen = null;

function totals() {
  const el = document.getElementById('totals');
  const n = Sp.anzahlAlle();
  el.innerHTML = n ? `${icon('labor')}<span class="zahl">${n}<span class="von"> / ${Sp.gesamtAlle()}</span></span><span class="totals-wort">gelöst</span>` : '';
  if (n) el.setAttribute('aria-label', `${n} von ${Sp.gesamtAlle()} Aufgaben gelöst`);
}
function navAktiv(bereich) {
  document.querySelectorAll('.nav-link').forEach((a) => {
    const an = a.dataset.bereich === bereich;
    a.classList.toggle('aktiv', an);
    if (an) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    if (a.dataset.bereich === 'labor') a.hidden = !Sp.laborOffen();
  });
}

// Kleines Bild je Station: derselbe Raum, ein typischer Gegenstand
const KARTEN = {
  1: [{ art: 'flasche', x: 640, s: 1, opt: { ohneZahl: true, z: 12, n: 18, farbe: 'org' } }],
  2: [{ art: 'messglas', x: 620, s: 0.68, opt: { menge: [2, 3], links: { n: 3, marke: 2 }, rechts: { n: 12, marke: 8, passende: 3 } } }],
  3: [{ art: 'kessel', x: 620, s: 0.52, opt: { fuell: [3, 5], anzeige: false } }],
  4: [{ art: 'flasche', x: 500, s: 0.82, opt: { ohneZahl: true, z: 1, n: 4, farbe: 'org', form: 1 } }, { art: 'kessel', x: 700, s: 0.44, opt: { fuell: [11, 12], anzeige: false } }],
  5: [{ art: 'flasche', x: 488, s: 0.76, opt: { ohneZahl: true, z: 1, n: 2, farbe: 'vio' } }, { art: 'flasche', x: 611, s: 0.76, opt: { ohneZahl: true, z: 1, n: 3, farbe: 'blu', form: 1 } }, { art: 'flasche', x: 734, s: 0.76, opt: { ohneZahl: true, z: 1, n: 6, farbe: 'grn', form: 2 } }],
};
function karte(st) {
  const offen = Sp.offen(st.nr); const fertig = Sp.fertig(st.nr); const n = Sp.anzahl(st.nr); const dran = Sp.naechsteStation()?.nr === st.nr;
  const status = fertig ? `${icon('haken', 16)} ${n} von ${Sp.gesamt(st.nr)}` : offen ? `Pflicht: ${n} von ${st.pflicht}` : `${icon('schloss', 16)} Noch zu`;
  const innen = `${standbild(st.bild, [430, 400, 380, 310], KARTEN[st.nr])}<span class="karte-text"><span class="karte-name">${st.nr}. ${esc(st.name)}</span><span class="karte-thema">${esc(st.thema)}</span><span class="karte-status">${status}</span></span>`;
  return `<li>${offen ? `<a class="karte${fertig ? ' fertig' : ''}${dran ? ' dran' : ''}" href="#/station/${st.nr}">${innen}</a>` : `<div class="karte zu">${innen}</div>`}</li>`;
}

function startseite() {
  navAktiv('brauerei');
  const n = Sp.naechsteStation(); const s = Sp.get(); const neu = !Sp.anzahlAlle();
  const spruch = !n ? 'Der Meistertrank ist gebraut, und das Fest kann beginnen. Im geheimen Labor warten noch ein paar Rätsel für dich.'
    : neu ? 'Ich bin Kunigunde, Braumeisterin. Zum Brauereifest brauche ich frischen Zaubertrank, aber mein Kessel fasst genau 1 Liter. Wer sich vermisst, hat Schaum an der Decke. Hilfst du mir?'
      : `Weiter geht es bei Station ${n.nr}. Dort dreht sich alles um: ${n.thema}.`;
  const figuren = (x1, x2, a, b) => [{ art: 'kunigunde', x: x1, s: a, opt: n ? 'wartet' : 'freut' }, { art: 'kessel', x: x2, s: b, opt: { fuell: [3, 4], anzeige: false } }];
  app.innerHTML = `<div class="seite seite-start">
    <section class="held">${standbild('bg-1-start', [0, 56, 1240, 664], figuren(372, 884, 0.56, 0.44), 'breit')}${standbild('bg-1-start', [330, 210, 600, 530], figuren(440, 806, 0.52, 0.4), 'schmal')}
      <div class="held-text"><h1>Trankbrauerei</h1><p>Brüche kürzen, erweitern und addieren, bis genau 1 Liter im Kessel ist</p></div>
      <a class="knopf primaer gross" href="${n ? `#/station/${n.nr}` : '#/labor'}">${n ? (neu ? 'In den Etikettenkeller' : `Station ${n.nr}: ${esc(n.name)}`) : 'Zum geheimen Labor'} ${icon('weiter')}</a></section>
    <div class="start-zeile"><div class="sprech"></div></div>
    <h2 class="weg-titel">Dein Weg zum Meistertrank</h2><ol class="weg">${STATIONEN.map(karte).join('')}</ol></div>`;
  sprecherin(app.querySelector('.sprech'))(spruch, 'info', n ? 'erklaert' : 'freut');
  if (!s.intro) { s.intro = true; Sp.speichern(); }
  return null;
}

let zaehler = 0;
async function route() {
  const nr = ++zaehler;
  try { aufraeumen?.(); } catch (e) { /* Seite war schon weg */ }
  aufraeumen = null;
  const [teil, arg] = location.hash.replace(/^#\/?/, '').split('/');
  const zahl = Number(arg);
  if (teil === 'station' && STATIONEN[zahl - 1] && Sp.offen(zahl)) { const m = await import('./station.js'); if (nr !== zaehler) return; navAktiv('brauerei'); aufraeumen = m.station(app, zahl, { totals }); }
  else if (teil === 'uebung' && [1, 2, 4].includes(zahl)) { const m = await import('./station.js'); if (nr !== zaehler) return; navAktiv('bericht'); aufraeumen = m.station(app, zahl, { uebung: true }); }
  else if (teil === 'labor' && Sp.laborOffen()) { const m = await import('./labor.js'); if (nr !== zaehler) return; navAktiv('labor'); aufraeumen = m.labor(app); }
  else if (teil === 'bericht') { const m = await import('./bericht.js'); if (nr !== zaehler) return; navAktiv('bericht'); m.bericht(app); }
  else { if (teil) history.replaceState(null, '', '#/'); startseite(); }
  totals();
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);
Sp.melden();
route();
