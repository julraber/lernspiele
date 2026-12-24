// Gemeinsame Bausteine der Oberfläche: Symbole, Seitengerüst eines Stockwerks, Friedas Sprechblase.
import { STOCKWERKE } from './aufgaben.js';
import { wand, frieda } from './grafik.js';
import * as Sp from './speicher.js';

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// Linien-Symbole im Stil von Lucide
const PFADE = {
  haken: '<path d="M20 6 9 17l-5-5"/>',
  kreuz: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  schloss: '<rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  offen: '<rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/>',
  weiter: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  zurueck: '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
  links: '<path d="m15 18-6-6 6-6"/>',
  rechts: '<path d="m9 18 6-6-6-6"/>',
  lampe: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>',
  lupe: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  schluessel: '<path d="m15.5 7.5 2.3 2.3a1 1 0 0 0 1.4 0l2.1-2.1a1 1 0 0 0 0-1.4L19 4"/><path d="m21 2-9.6 9.6"/><circle cx="7.5" cy="15.5" r="5.5"/>',
  buch: '<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>',
  werkzeug: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
  bericht: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 13h4"/><path d="M10 17h4"/>',
  mischen: '<path d="M2 18h1.4c1.3 0 2.5-.6 3.3-1.7l6.1-8.6c.7-1.1 2-1.7 3.3-1.7H22"/><path d="m18 2 4 4-4 4"/><path d="M2 6h1.9c1.5 0 2.9.9 3.6 2.2"/><path d="M22 18h-5.9c-1.3 0-2.6-.7-3.3-1.8l-.5-.8"/><path d="m18 14 4 4-4 4"/>',
  treppe: '<path d="M3 21h5v-5h5v-5h5V6h3"/>',
  radiergummi: '<path d="m7 21-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21"/><path d="M22 21H7"/><path d="m5 11 9 9"/>',
  hand: '<path d="M18 11V6a2 2 0 0 0-4 0v5"/><path d="M14 10V4a2 2 0 0 0-4 0v2"/><path d="M10 10.5V6a2 2 0 0 0-4 0v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/>',
};

export const icon = (name, g = 18) => `<svg class="ic" width="${g}" height="${g}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PFADE[name] || ''}</svg>`;

export const BEWEGUNG_REDUZIERT = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
export const warte = (ms) => new Promise((r) => setTimeout(r, BEWEGUNG_REDUZIERT() ? Math.min(ms, 150) : ms));

// ---------- Seitengerüst eines Stockwerks

export function fortschrittHtml(nr) {
  const st = STOCKWERKE[nr - 1];
  const ids = Sp.idsVon(nr);
  const n = Sp.anzahlGeloest(nr);
  const punkte = ids.map((id, i) => {
    const g = Sp.istGeloest(id);
    return `<span class="punkt${g ? ' geloest' : ''}${i === st.pflicht - 1 ? ' pflicht-ende' : ''}">${g ? icon('haken', 12) : ''}</span>`;
  }).join('');
  const fertig = n >= st.pflicht;
  return `<div class="fortschritt" aria-label="${n} von ${st.gesamt} ${st.einheit} geöffnet, Pflicht sind ${st.pflicht}">
    <div class="punkte" aria-hidden="true">${punkte}</div>
    <p class="fortschritt-text">${fertig ? `${icon('haken', 16)} Pflicht geschafft` : `Pflicht: ${Math.min(n, st.pflicht)} von ${st.pflicht}`}<span class="leise"> · ${n} von ${st.gesamt} ${st.einheit}</span></p>
  </div>`;
}

export function stockwerkSeite(nr, { auftrag, inhalt, wandOpt = {}, klasse = '' }) {
  const st = STOCKWERKE[nr - 1];
  return `<div class="seite seite-stock stock-${nr} ${klasse}">
  <header class="kopf">
    <a class="zurueck-link" href="#/">${icon('zurueck', 16)}<span>Bankhaus</span></a>
    <div class="kopf-zeile">
      <div class="kopf-text">
        <p class="ueber">Stockwerk ${nr} · ${esc(st.thema)}</p>
        <h1>${esc(st.name)}</h1>
        <p class="auftrag">${auftrag}</p>
      </div>
      <div class="kopf-fortschritt" data-fortschritt>${fortschrittHtml(nr)}</div>
    </div>
  </header>
  <section class="gewoelbe" aria-label="${esc(st.name)}">
    <div class="ebene ebene-wand">${wand(wandOpt)}</div>
    <div class="ebene ebene-tresor">${inhalt}</div>
    <div class="ebene ebene-frieda funk" data-funk></div>
  </section>
  <div class="treppe" data-treppe hidden></div>
</div>`;
}

// Nach jeder gelösten Aufgabe: Fortschritt neu zeichnen, Treppenhaus öffnen
export function fortschrittAktualisieren(root, nr) {
  const f = root.querySelector('[data-fortschritt]');
  if (f) f.innerHTML = fortschrittHtml(nr);
  const t = root.querySelector('[data-treppe]');
  if (!t) return;
  if (!Sp.stockwerkFertig(nr)) { t.hidden = true; return; }
  const naechste = STOCKWERKE[nr];
  const offenNoch = Sp.anzahlGeloest(nr) < STOCKWERKE[nr - 1].gesamt;
  t.hidden = false;
  t.innerHTML = naechste
    ? `<div class="treppe-text">${icon('treppe')}<div><p class="treppe-titel">Das Treppenhaus ist offen</p><p>${offenNoch ? 'Die übrigen Aufgaben hier sind freiwillig.' : 'Alle Aufgaben in diesem Stockwerk sind gelöst.'}</p></div></div>
       <a class="knopf primaer" href="#/stock/${naechste.nr}">Stockwerk ${naechste.nr}: ${esc(naechste.name)} ${icon('weiter')}</a>`
    : `<div class="treppe-text">${icon('buch')}<div><p class="treppe-titel">Das Codebuch gehört dir</p><p>In der Werkstatt baust du damit eigene Tresore.</p></div></div>
       <div class="knopf-reihe"><a class="knopf" href="#/bericht">${icon('bericht')} Werkstattbericht</a><a class="knopf primaer" href="#/werkstatt">Zur Werkstatt ${icon('weiter')}</a></div>`;
}

// ---------- Friedas Sprechblase mit Hilfe in drei Stufen

export function funk(root, startText, haltung = 'zeigt') {
  const el = root.querySelector('[data-funk]');
  el.innerHTML = `<div class="sprech" role="status" aria-live="polite">
      <div class="sprech-kopf"><span class="sprech-name">Frieda</span><span class="sprech-ort" data-ort></span></div>
      <div class="sprech-text" data-text></div>
      <div class="sprech-hilfe" data-hilfe hidden></div>
    </div>
    <div class="frieda-platz" data-frieda></div>`;
  const textEl = el.querySelector('[data-text]');
  const hilfeEl = el.querySelector('[data-hilfe]');
  const ortEl = el.querySelector('[data-ort]');
  const friedaEl = el.querySelector('[data-frieda]');
  let letzteHaltung = '';
  let zeit = 0;

  function haltungSetzen(h) {
    if (h === letzteHaltung) return;
    letzteHaltung = h;
    friedaEl.innerHTML = frieda(h);
    friedaEl.classList.remove('wechsel');
    void friedaEl.offsetWidth;
    friedaEl.classList.add('wechsel');
  }

  const api = {
    // art: info, ok, bad
    sag(text, { art = 'info', haltung, ort = '', hilfe = '' } = {}) {
      clearTimeout(zeit);
      const sym = art === 'ok' ? `<span class="sym sym-ok">${icon('haken', 16)}<span class="nur-vorlesen">Richtig.</span></span>`
        : art === 'bad' ? `<span class="sym sym-bad">${icon('kreuz', 16)}<span class="nur-vorlesen">Noch nicht.</span></span>` : '';
      textEl.className = `sprech-text art-${art}`;
      textEl.innerHTML = `${sym}<p>${text}</p>`;
      ortEl.textContent = ort;
      hilfeEl.hidden = !hilfe;
      hilfeEl.innerHTML = hilfe;
      const h = haltung || (art === 'ok' ? 'freut' : art === 'bad' ? 'erschrickt' : 'zeigt');
      haltungSetzen(h);
      // Nach dem Schreck wieder ruhig nachdenken
      if (h === 'erschrickt') zeit = setTimeout(() => haltungSetzen('denkt'), 1400);
      el.querySelector('.sprech').classList.remove('neu');
      void el.offsetWidth;
      el.querySelector('.sprech').classList.add('neu');
    },
    hilfeElement: () => hilfeEl,
    haltung: haltungSetzen,
    aufraeumen: () => clearTimeout(zeit),
  };
  api.sag(startText, { haltung });
  return api;
}

// Inhalt der Hilfe nach Stufe: 1 nur Rückmeldung, 2 Werkzeug, 3 Frieda rechnet eine ähnliche Aufgabe vor
export function hilfeHtml(stufe, { werkzeug, beispiel }) {
  let s = '';
  if (stufe >= 2 && werkzeug) s += `<div class="hilfe-block"><p class="hilfe-titel">${icon('werkzeug', 16)} ${werkzeug.titel}</p>${werkzeug.html}</div>`;
  if (stufe >= 3 && beispiel) s += `<div class="hilfe-block"><p class="hilfe-titel">${icon('lampe', 16)} ${beispiel.titel}</p>${beispiel.html}</div>`;
  return s;
}

// Ebenen der Szene beim Betreten leicht gegeneinander verschieben
export function szeneBetreten(root) {
  const g = root.querySelector('.gewoelbe');
  if (!g) return;
  g.classList.add('betreten');
  requestAnimationFrame(() => requestAnimationFrame(() => g.classList.remove('betreten')));
}
