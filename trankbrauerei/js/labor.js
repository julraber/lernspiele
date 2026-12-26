// Das geheime Labor: vier Zusatzaufgaben ohne Druck. Öffnet nach dem Meistertrank.
import { LABOR } from './aufgaben.js';
import * as M from './mathe.js';
import { buehne } from './buehne.js';
import { regalHtml, trankSzene, umschalten } from './stationen.js';
import * as Sp from './speicher.js';
import { bruch, bruchFeld, feld, felderBinden, icon, lies, sprecherin, ziffern } from './ui.js';

const TEILE = [
  { name: 'Zwei Wege', text: 'In diesem Regal stecken zwei verschiedene Lösungen für genau 1 Liter. Finde beide.' },
  { name: 'Drei Stammbrüche', text: 'Ein Stammbruch hat den Zähler 1. Finde drei verschiedene, die zusammen genau 1 Liter ergeben.' },
  { name: 'Vier Stammbrüche', text: 'Dasselbe mit vier verschiedenen Stammbrüchen. Es gibt sechs Lösungen.' },
  { name: 'Riesenkessel', text: 'Dieser Kessel fasst 2 Liter. Schreibe die Summe als gemischte Zahl.' },
];

export function labor(app) {
  const L = Sp.get().labor;
  const vierAlle = M.alleStammbrueche(4).length;
  const fertig = (i) => [L.regal.length >= 2, L.drei, L.vier.length >= vierAlle, L.riesen.length >= LABOR.riesen.length][i];
  app.innerHTML = `<div class="seite seite-station"><header class="kopf"><a class="zurueck" href="#/">${icon('zurueck', 16)} Brauerei</a>
    <div class="kopf-zeile"><div class="kopf-text"><p class="ueber">Zusatzaufgabe</p><h1>Das geheime Labor</h1><p class="auftrag">Hier steigt kein Druck. Probiere so lange, wie du magst.</p></div></div>
    <div class="reiter" role="group" aria-label="Laboraufgaben"></div></header>
    <div class="arbeit"><section class="szene" aria-label="Laborkessel"><div class="szene-bild"></div><div class="szene-fuss"><p data-satz></p></div></section>
    <section class="pult"><div class="sprech"></div><form class="blatt" novalidate></form></section></div></div>`;
  const $ = (q) => app.querySelector(q);
  const blatt = $('.blatt'); felderBinden(blatt);
  const sag = sprecherin($('.sprech'));
  let teil = [0, 1, 2, 3].find((i) => !fertig(i)) ?? 0;
  let wahl = []; let menge = null; let rezept = 0; let laeuft = false; let lebt = true;
  const max = () => (teil === 3 ? 2 : 1);
  const bu = buehne($('.szene-bild'), { bild: 'bg-6-meistertrank', titel: 'Laborkessel', beiWechsel: () => zeichne() });

  // Die geprüfte Summe steht im Kessel. Passt sie nicht hinein, ist er randvoll und schäumt.
  function zeichne() {
    const schmal = bu.schmal();
    const viel = menge && M.vergleiche(menge, [max(), 1]) > 0;
    const topf = { fuell: menge ? (viel ? [max(), 1] : menge) : [0, 1], nenner: menge && menge[1] <= 60 ? menge[1] : 0, max: max(), gross: schmal ? 34 : 22, anzeige: false };
    if (teil === 0) bu.setze(trankSzene(LABOR.regal, wahl, { gegossen: false, schmal, anzeige: false }));
    else bu.setze({ vw: schmal ? 560 : 920, vh: schmal ? 420 : 560, mitte: 620, objekte: [{ art: 'kessel', x: 620, s: schmal ? 0.62 : 0.8, opt: topf }] });
    if (teil && viel) bu.schaum(0.45);
    $('[data-satz]').textContent = teil === 3 ? 'Der Riesenkessel fasst genau 2 Liter.' : 'Der Kessel fasst genau 1 Liter.';
  }
  const gefunden = (l) => (l.length ? `<div class="gefunden"><p class="klein">Gefunden</p>${l.map((x) => `<p class="verlauf">${x.map((b) => bruch(...b)).join('<span class="op">+</span>')}<span class="op">=</span>1</p>`).join('')}</div>` : '');
  function malen() {
    $('.reiter').innerHTML = TEILE.map((x, i) => `<button type="button" class="reiter-knopf" data-t="${i}" aria-pressed="${i === teil}">${fertig(i) ? icon('haken', 16) : ''}${x.name}</button>`).join('');
    const knopf = (n) => `${ziffern()}<div class="knoepfe"><button class="knopf primaer">${n}</button></div>`;
    if (teil === 0) blatt.innerHTML = `<h2>${TEILE[0].name}</h2>${regalHtml(LABOR.regal, wahl)}<div class="knoepfe"><button class="knopf primaer">Prüfen</button><span class="klein">${wahl.length} von 3 gewählt</span></div>${gefunden(L.regal.map((k) => k.split('-').map((i) => LABOR.regal[i])))}`;
    else if (teil < 3) {
      const n = teil + 2;
      blatt.innerHTML = `<h2>${TEILE[teil].name}</h2><div class="rechnung">${Array.from({ length: n }, (_, i) => `<span class="bruch-feld"><span class="fest">1</span><span class="strich"></span>${feld(`n${i}`, `Nenner ${i + 1}`)}</span>`).join('<span class="op">+</span>')}<span class="op">=</span><span class="wort gross">1</span></div>${knopf('Prüfen')}${teil === 1 ? gefunden(L.drei ? [[2, 3, 6].map((x) => [1, x])] : []) : `<p class="klein">${L.vier.length} von ${vierAlle} Lösungen gefunden</p>${gefunden(L.vier.map((k) => k.split('-').map((x) => [1, x])))}`}`;
    } else {
      const l = LABOR.riesen[rezept];
      blatt.innerHTML = `<h2>${TEILE[3].name}</h2><div class="rechnung">${l.map((b) => bruch(...b, 'gross')).join('<span class="op">+</span>')}<span class="op">=</span>${feld('g', 'Ganze Liter', 1)}${bruchFeld('z', 'n', 'Rest')}</div>${knopf('Einfüllen')}
        <div class="knoepfe">${LABOR.riesen.map((_, i) => `<button type="button" class="knopf" data-rezept="${i}" aria-pressed="${i === rezept}">${L.riesen.includes(i) ? icon('haken', 16) : ''}Rezept ${i + 1}</button>`).join('')}</div>${L.riesen.includes(rezept) ? `<div class="gefunden"><p class="verlauf">${l.map((b) => bruch(...b)).join('<span class="op">+</span>')}<span class="op">=</span>1&nbsp;${bruch(...M.minus(M.kuerzen(M.summe(l)), [1, 1]))}</p></div>` : ''}`;
    }
  }
  function wechsel(i) { teil = i; wahl = []; menge = null; rezept = Math.max(0, LABOR.riesen.findIndex((_, k) => !L.riesen.includes(k))); malen(); zeichne(); sag(TEILE[i].text); }
  function gewonnen(id, titel, text) { Sp.geloestMelden(id, titel); Sp.speichern(); malen(); sag(text, 'ok'); }

  $('.reiter').addEventListener('click', (e) => { const b = e.target.closest('[data-t]'); if (b && !laeuft) { wechsel(Number(b.dataset.t)); $(`[data-t="${teil}"]`).focus({ preventScroll: true }); } });
  blatt.addEventListener('click', (e) => {
    if (laeuft) return;
    const p = e.target.closest('.regal-platz'); const r = e.target.closest('[data-rezept]');
    if (p) { const neu = umschalten(wahl, Number(p.dataset.i)); if (neu === wahl) sag('Es passen genau drei Zutaten. Stelle zuerst eine zurück.'); else { wahl = neu; malen(); zeichne(); blatt.querySelector(`[data-i="${p.dataset.i}"]`).focus({ preventScroll: true }); } }
    if (r) { rezept = Number(r.dataset.rezept); menge = null; malen(); zeichne(); }
  });
  blatt.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (laeuft) return;
    const melde = (r) => { sag(r.text, r.art ? 'bad' : 'info', r.art ? 'wartet' : 'erklaert'); };
    if (teil === 0) {
      const l = wahl.map((i) => LABOR.regal[i]); const r = M.pruefeTrank(l);
      if (!r.ok) { melde(r); return; }
      const k = wahl.slice().sort((a, b) => a - b).join('-');
      if (L.regal.includes(k)) { sag('Diese Lösung hast du schon. Es gibt noch eine andere.'); return; }
      laeuft = true; sag('Das passt. Ich gieße ein.', 'ok'); let stand = 0;
      for (let i = 0; i < 3; i++) { const neu = stand + l[i][0] / l[i][1]; await bu.giessen(`f${i}`, stand, neu); if (!lebt) return; stand = neu; }
      laeuft = false; L.regal.push(k); wahl = [];
      gewonnen(`labor-regal-${L.regal.length}`, `Labor: Regal, Lösung ${L.regal.length}`, L.regal.length >= 2 ? 'Beide Wege gefunden.' : 'Genau 1 Liter. Jetzt fehlt noch der zweite Weg.');
      zeichne(); return;
    }
    if (teil < 3) {
      const n = Array.from({ length: teil + 2 }, (_, i) => lies(blatt, `n${i}`)); const r = M.pruefeStammbrueche(n, teil + 2);
      if (r.ok || r.art === 'zu-viel' || r.art === 'zu-wenig') { menge = M.kuerzen(M.summe(n.map((x) => [1, x]))); zeichne(); }
      if (!r.ok) { melde(r); return; }
      const k = r.loesung.join('-');
      if (teil === 1) { L.drei = true; gewonnen('labor-drei', 'Labor: drei Stammbrüche', 'Genau 1 Liter. Das ist sogar die einzige Lösung mit drei verschiedenen Stammbrüchen.'); return; }
      if (L.vier.includes(k)) { sag('Diese Lösung hast du schon. Suche weiter.'); return; }
      L.vier.push(k); gewonnen(`labor-vier-${L.vier.length}`, `Labor: vier Stammbrüche, Lösung ${L.vier.length}`, L.vier.length >= vierAlle ? 'Alle sechs Lösungen gefunden.' : `Genau 1 Liter. ${vierAlle - L.vier.length === 1 ? 'Eine Lösung fehlt' : `${vierAlle - L.vier.length} Lösungen fehlen`} noch.`); return;
    }
    const l = LABOR.riesen[rezept]; const r = M.pruefeRiesen(l, [lies(blatt, 'g'), lies(blatt, 'z'), lies(blatt, 'n')]);
    if (!r.ok) { melde(r); return; }
    const sm = M.kuerzen(M.summe(l)); const war = rezept; menge = sm; zeichne();
    if (!L.riesen.includes(war)) L.riesen.push(war);
    gewonnen(`labor-riesen-${war + 1}`, `Labor: Riesenkessel, Rezept ${war + 1}`, `Das sind 1 ganzer Liter und ${M.s([sm[0] - sm[1], sm[1]])}.`);
  });
  wechsel(teil);
  return () => { lebt = false; bu.ende(); };
}
