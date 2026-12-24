// Einstieg: Router, Startseite mit dem Bankhaus im Querschnitt, Punktestand in der Kopfleiste.
import { STOCKWERKE } from './aufgaben.js';
import * as Sp from './speicher.js';
import { DEFS, dach, etagenBild, frieda, wand } from './grafik.js';
import { esc, icon, szeneBetreten } from './ui.js';

const SEITEN = {
  1: () => import('./stock1.js'),
  2: () => import('./stock2.js'),
  3: () => import('./stock3.js'),
  4: () => import('./stock4.js'),
  5: () => import('./stock5.js'),
  werkstatt: () => import('./werkstatt.js'),
  bericht: () => import('./bericht.js'),
};

document.body.insertAdjacentHTML('afterbegin', DEFS);
const app = document.getElementById('app');
let aufraeumen = null;

function totals() {
  const g = Sp.geloestGesamt();
  const n = Sp.alleAufgaben();
  const el = document.getElementById('totals');
  el.innerHTML = `${icon('schluessel', 18)}<span class="zahl">${g}<span class="von"> / ${n}</span></span><span class="totals-wort">Schlösser</span>`;
  el.setAttribute('aria-label', `${g} von ${n} Schlössern offen`);
}

function navAktiv(bereich) {
  document.querySelectorAll('.nav-link').forEach((a) => {
    const an = a.dataset.bereich === bereich;
    a.classList.toggle('aktiv', an);
    if (an) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
  const w = document.querySelector('.nav-link[data-bereich="werkstatt"]');
  if (w) w.hidden = !Sp.werkstattOffen();
}

function etageHtml(st) {
  const offen = Sp.stockwerkOffen(st.nr);
  const fertig = Sp.stockwerkFertig(st.nr);
  const n = Sp.anzahlGeloest(st.nr);
  const status = fertig
    ? `<span class="etage-status ok">${icon('haken', 14)} ${n === st.gesamt ? 'Alles gelöst' : 'Pflicht geschafft'}</span>`
    : offen ? `<span class="etage-status">${n} von ${st.pflicht} Pflicht</span>` : `<span class="etage-status zu">${icon('schloss', 14)} Verschlossen</span>`;
  const innen = `<span class="etage-raum" aria-hidden="true">${etagenBild(st.nr)}</span>
    <span class="etage-schild"><span class="etage-nr">Stockwerk ${st.nr}</span><span class="etage-name">${esc(st.name)}</span>${status}</span>`;
  const naechste = Sp.naechstesStockwerk()?.nr === st.nr;
  const kl = `etage${fertig ? ' hell' : ''}${offen ? '' : ' zu'}${offen && naechste ? ' naechste' : ''}`;
  return offen
    ? `<a class="${kl}" href="#/stock/${st.nr}" aria-label="Stockwerk ${st.nr}: ${esc(st.name)}, ${fertig ? 'Pflicht geschafft' : `${n} von ${st.pflicht} Pflichtaufgaben`}">${innen}</a>`
    : `<div class="${kl}" aria-label="Stockwerk ${st.nr}: ${esc(st.name)}, noch verschlossen">${innen}</div>`;
}

function startseite() {
  navAktiv('bankhaus');
  const st = Sp.get();
  const naechste = Sp.naechstesStockwerk();
  const erstesMal = !st.intro;
  let spruch;
  if (erstesMal) spruch = 'Das alte Bankhaus Primus wird ein Museum. Leider hat der letzte Direktor alle Codes verloren. Ich bin Frieda Falz, Tresortechnikerin, und Bohrer sind verboten. Wir öffnen die Tresore mit Mathematik. Du bist mein neues Team.';
  else if (!naechste) spruch = 'Alle fünf Stockwerke sind offen, und das Codebuch des Direktors gehört uns. In der Werkstatt kannst du damit eigene Tresore bauen.';
  else if (naechste.nr === 1) spruch = 'Wir fangen ganz unten an, bei den Schließfächern. Dort reicht ein Blick auf die letzte Ziffer.';
  else if (naechste.nr === 5) spruch = 'Nur noch der Haupttresor. Er verlangt alles, was du in den vier Stockwerken gelernt hast.';
  else spruch = `Weiter geht es im Stockwerk ${naechste.nr}, ${naechste.name}. Thema: ${naechste.thema}.`;

  const haupt = naechste
    ? `<a class="knopf primaer gross" href="#/stock/${naechste.nr}">${naechste.nr === 1 && Sp.anzahlGeloest(1) === 0 ? 'Zu den Schließfächern' : `Stockwerk ${naechste.nr}: ${esc(naechste.name)}`} ${icon('weiter')}</a>`
    : `<a class="knopf primaer gross" href="#/werkstatt">Zur Werkstatt ${icon('weiter')}</a>`;

  app.innerHTML = `<div class="seite seite-start">
    <section class="gewoelbe bankhaus-szene" aria-label="Das Bankhaus Primus im Querschnitt">
      <div class="ebene ebene-wand">${wand({ lampe: 900, boden: 'stein', staub: false, seed: 41 })}</div>
      <div class="ebene ebene-tresor bankhaus">
        <div class="dach">${dach()}</div>
        <div class="etagen">${STOCKWERKE.slice().reverse().map(etageHtml).join('')}</div>
        <div class="sockel" aria-hidden="true"><span class="sockel-tuer"></span></div>
      </div>
    </section>
    <div class="start-text">
      <p class="ueber">Mathematik · Klasse 5 und 6</p>
      <h1>Tresorknacker</h1>
      <p class="einleitung">Fünf Stockwerke voller Tresore. Jedes Schloss lässt sich nur mit Teilbarkeitsregeln, Primzahlen oder Primfaktoren öffnen. Raten kostet mehr Zeit als Denken.</p>
      <div class="frieda-karte">
        <div class="frieda-karte-bild">${frieda(erstesMal ? 'zeigt' : naechste ? 'wartet' : 'freut')}</div>
        <div class="frieda-karte-text"><p class="sprech-name">Frieda Falz</p><p>${esc(spruch)}</p></div>
      </div>
      <div class="knopf-reihe">${haupt}<a class="knopf" href="#/bericht">${icon('bericht')} Werkstattbericht</a></div>
      <ul class="start-liste">
        ${STOCKWERKE.map((s) => `<li class="${Sp.stockwerkFertig(s.nr) ? 'fertig' : ''}"><span class="start-liste-nr">${Sp.stockwerkFertig(s.nr) ? icon('haken', 14) : s.nr}</span><span>${esc(s.name)}</span><span class="leise">${esc(s.regel)}</span></li>`).join('')}
        <li class="${Sp.werkstattOffen() ? '' : 'zu'}"><span class="start-liste-nr">${icon(Sp.werkstattOffen() ? 'werkzeug' : 'schloss', 14)}</span><span>Werkstatt</span><span class="leise">Zusatzaufgabe nach dem Haupttresor</span></li>
      </ul>
    </div>
  </div>`;
  if (erstesMal) { st.intro = true; Sp.speichern(); }
  szeneBetreten(app);
  return null;
}

let zaehler = 0;
async function route() {
  const nr = ++zaehler;
  if (aufraeumen) { try { aufraeumen(); } catch (e) { /* egal */ } aufraeumen = null; }
  const h = location.hash.replace(/^#\/?/, '');
  const [teil, arg] = h.split('/');
  let ziel = null;
  if (teil === 'stock' && SEITEN[arg] && Sp.stockwerkOffen(Number(arg))) ziel = arg;
  else if (teil === 'werkstatt' && Sp.werkstattOffen()) ziel = 'werkstatt';
  else if (teil === 'bericht') ziel = 'bericht';
  if (!ziel) {
    if (h && h !== '') history.replaceState(null, '', '#/');
    aufraeumen = startseite();
  } else {
    navAktiv(ziel === 'werkstatt' || ziel === 'bericht' ? ziel : 'bankhaus');
    const mod = await SEITEN[ziel]();
    if (nr !== zaehler) return;
    aufraeumen = mod.start(app, { totals }) || null;
  }
  totals();
  window.scrollTo(0, 0);
  app.focus({ preventScroll: true });
}

window.addEventListener('hashchange', route);
Sp.melden();
route();
