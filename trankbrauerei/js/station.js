// Ablauf einer Station: Aufgabenwahl, Druck im Kessel, Schaum, Aufräumen, Ersatzaufgabe.
// Übungsmodus: drei neue Aufgaben, die nicht zählen.
import { aufgabenVon, STATIONEN } from './aufgaben.js';
import { aehnlich, lueckenBeispiel, putzAufgabe } from './mathe.js';
import { MODULE, EINLEITUNG, nurKessel } from './stationen.js';
import { druckanzeige, svg } from './grafik.js';
import { buehne } from './buehne.js';
import * as Sp from './speicher.js';
import { bruch, esc, feld, felderBinden, icon, lies, mitBruch, sprecherin, ziffern } from './ui.js';

const DRUCK_WORT = ['ruhig', 'es blubbert', 'der Deckel klappert', 'übergelaufen'];

export function station(app, nr, { totals, uebung = false }) {
  const st = STATIONEN[nr - 1];
  const modul = MODULE[nr];
  const liste = uebung ? uebungen(nr) : aufgabenVon(nr);
  liste.forEach((t, i) => { t.farbe = i % 3; t.nr = i + 1; });
  const lokal = {};
  const rec = (t) => (uebung ? (lokal[t.id] ||= Sp.neueAufgabe()) : Sp.aufgabe(t.id));
  const sichern = () => { if (!uebung) Sp.speichern(); };
  const geloest = (t) => rec0(t)?.geloest;
  const rec0 = (t) => (uebung ? lokal[t.id] : Sp.get().aufgaben[t.id]);

  app.innerHTML = `<div class="seite seite-station">
    <header class="kopf">
      <a class="zurueck" href="${uebung ? '#/bericht' : '#/'}">${icon('zurueck', 16)} ${uebung ? 'Braubericht' : 'Brauerei'}</a>
      <div class="kopf-zeile"><div class="kopf-text"><p class="ueber">${uebung ? 'Übung, zählt nicht' : `Station ${nr} · ${esc(st.thema)}`}</p><h1>${uebung ? esc(nr === 1 ? 'Kürzen' : nr === 2 ? 'Erweitern' : 'Addieren') : esc(st.name)}</h1><p class="auftrag">${esc(uebung ? 'Drei neue Aufgaben zum Üben.' : st.auftrag)}</p></div>
      <div class="kopf-wahl"><div class="wahl" role="group" aria-label="Aufgaben"></div><p class="pflicht"></p></div></div>
    </header>
    <div class="arbeit">
      <section class="szene" aria-label="Brauplatz"><div class="szene-bild"></div><div class="szene-fuss"><p>Der Kessel fasst genau 1 Liter.</p><p class="druck" role="status"></p></div></section>
      <section class="pult" aria-label="Aufgabe"><div class="sprech"></div><form class="blatt" novalidate></form><div class="weiter" hidden></div></section>
    </div></div>`;
  const $ = (q) => app.querySelector(q);
  const blatt = $('.blatt');
  const sag = sprecherin($('.sprech'));
  felderBinden(blatt);

  let idx = Math.max(0, liste.findIndex((t) => !geloest(t)));
  let z = {}; let t = null; let lauf = 0; let gesperrt = false; let knallt = false;
  let tun = null; let hoerer = []; let putz = null;

  const bu = buehne($('.szene-bild'), { bild: st.bild, titel: st.name, beiWechsel: () => { if (t) zeichne(); } });

  blatt.addEventListener('submit', (e) => { e.preventDefault(); if (!gesperrt) tun?.(); });
  for (const art of ['click', 'input']) blatt.addEventListener(art, (e) => { if (gesperrt) return; for (const [a, wahl, fn] of hoerer) { if (a !== art) continue; const b = e.target.closest(wahl); if (b && blatt.contains(b)) { fn(b); return; } } });

  function zeichne() {
    const r = rec(t);
    z.druck = r.druck;
    const nur = (r.phase === 'putzen' || knallt) && bu.schmal() && nr <= 2;
    bu.setze(nur ? nurKessel(true) : modul.szene(t, z, bu.schmal()));
    druckZeigen();
    if (r.phase === 'putzen') bu.schaum(putz ? 1 - putz.i / putz.b.zeilen.length : 1);
  }
  function druckZeigen() {
    const d = rec(t).phase === 'putzen' ? (putz ? Math.ceil(3 * (1 - putz.i / putz.b.zeilen.length)) : 3) : rec(t).geloest ? 0 : rec(t).druck;
    const wischt = rec(t).phase === 'putzen' && d > 0;
    bu.druck(d, wischt);
    $('.druck').innerHTML = `${svg('20 6 260 260', druckanzeige(d, { stand: false, zahlen: false }), 'aria-hidden="true"')}<span>Druck ${d} von 3<span class="druck-wort">, ${wischt && putz?.i ? 'wir wischen auf' : DRUCK_WORT[d]}</span></span>`;
  }
  function wahlZeigen() {
    $('.wahl').innerHTML = liste.map((x, i) => `<button type="button" class="anhaenger${geloest(x) ? ' geloest' : ''}" data-i="${i}" aria-current="${i === idx}" aria-label="Aufgabe ${i + 1}: ${esc(modul.name(x))}${geloest(x) ? ', gelöst' : ''}">${nr <= 2 && !uebung ? bruch(...x.b) : i + 1}${geloest(x) ? `<span class="anhaenger-haken">${icon('haken', 12)}</span>` : ''}</button>`).join('');
    const n = liste.filter(geloest).length;
    $('.pflicht').innerHTML = uebung ? `${n} von ${liste.length} geübt` : n >= st.pflicht ? `Pflicht geschafft, ${n} von ${liste.length} ${esc(st.einheit)} gelöst` : `Pflicht: ${n} von ${st.pflicht} ${esc(st.einheit)}, ${liste.length} gibt es`;
  }
  $('.wahl').addEventListener('click', (e) => { const b = e.target.closest('.anhaenger'); if (b && !gesperrt) { lade(Number(b.dataset.i)); $(`.anhaenger[data-i="${idx}"]`).focus({ preventScroll: true }); } });

  const fokus = (q) => blatt.querySelector(q)?.focus({ preventScroll: true });
  function hilfeZeigen() {
    blatt.querySelector('.hilfe')?.remove();
    if (rec(t).druck < 2 || rec(t).phase === 'putzen' || rec(t).geloest) return;
    const vor = blatt.querySelector('.ziffern') || blatt.querySelector('.knoepfe');
    vor?.insertAdjacentHTML('beforebegin', `<div class="hilfe"><p class="hilfe-titel">${icon('lampe', 16)} Hilfe</p>${modul.hilfe(c)}</div>`);
  }
  const c = {
    get t() { return t; }, get z() { return z; }, blatt, buehne: bu, sag, zeichne, fokus, hilfeZeigen, ziffern,
    lebt: () => c.nr === lauf, nr: 0,
    absenden: (fn) => { tun = fn; },
    auf: (art, wahl, fn) => { hoerer.push([art, wahl, fn]); },
    sperren(an) { gesperrt = an; blatt.classList.toggle('gesperrt', an); blatt.querySelectorAll('button, input').forEach((x) => { x.disabled = an; }); },
    neuStart() { tun = null; hoerer = []; modul.start(c); hilfeZeigen(); fokus('.feld'); },
    pruefe(r) {
      if (r.ok) return true;
      if (!r.art) { sag(r.text); return false; }
      const a = rec(t);
      a.fehler++; a.druck++;
      if (!uebung) Sp.fehlerMelden({ id: t.id, titel: t.titel }, r.art);
      if (a.druck >= 3) { knall(r); return false; }
      sichern(); zeichne(); hilfeZeigen();
      sag(r.text, 'bad');
      blatt.classList.remove('wackelt'); void blatt.offsetWidth; blatt.classList.add('wackelt');
      return false;
    },
    fertig(text) {
      const a = rec(t);
      a.geloest = true; a.anhieb = a.fehler === 0; a.druck = 0; a.phase = ''; a.ersatz = null; a.beispiel = null;
      if (!uebung) Sp.geloestMelden(t.id, t.titel);
      sichern(); totals?.();
      druckZeigen(); wahlZeigen(); c.sperren(false);
      sag(text, 'ok'); ergebnis();
    },
  };

  async function knall(r) {
    const a = rec(t); const meins = lauf;
    a.phase = 'putzen'; a.druck = 0; a.beispiel = putzAufgabe(t, liste); a.ersatz = null;
    sichern();
    c.sperren(true); knallt = true; putz = null;
    if (bu.schmal() && nr <= 2) bu.setze(nurKessel(true));
    sag(r.text, 'bad', 'duckt');
    $('.druck').innerHTML = `${svg('20 6 260 260', druckanzeige(3, { stand: false, zahlen: false }), 'aria-hidden="true"')}<span>Druck 3 von 3<span class="druck-wort">, ${DRUCK_WORT[3]}</span></span>`;
    await bu.knall();
    knallt = false;
    if (meins !== lauf) return;
    c.sperren(false);
    putzen(`${/\?\s*$/.test(r.text) ? '' : `${r.text} `}Jetzt wischen wir auf und rechnen dabei ein Beispiel gemeinsam.`);
  }

  function putzen(text) {
    const a = rec(t);
    a.beispiel ||= putzAufgabe(t, liste);
    const b = lueckenBeispiel(a.beispiel);
    putz = { i: 0, b, falsch: 0 };
    tun = null; hoerer = [];
    const malen = () => {
      const fertig = putz.i >= b.zeilen.length;
      blatt.innerHTML = `<h2>${mitBruch(b.titel)}</h2><ol class="schritte luecken">${b.zeilen.slice(0, putz.i + 1).map((x, i) => { const wert = i < putz.i; const luecke = wert ? (x.nenner ? bruch(x.loesung, x.nenner) : `<strong>${x.loesung}</strong>`) : x.nenner ? `<span class="bruch-feld">${feld('l', 'Lücke, Zähler')}<span class="strich"></span><span class="fest">${x.nenner}</span></span>` : feld('l', 'Lücke'); return `<li class="${wert ? 'erledigt' : 'jetzt'}"><div class="luecke">${wert ? icon('haken', 16) : ''}<span>${mitBruch(x.vor)}</span>${luecke}${x.nach ? `<span>${esc(x.nach)}</span>` : ''}</div></li>`; }).join('')}</ol>
        ${fertig ? `<p class="merk">${mitBruch(b.ende)}</p><div class="knoepfe"><button class="knopf primaer">Neue Aufgabe ${icon('weiter')}</button></div>` : `${ziffern()}<div class="knoepfe"><button class="knopf primaer">Eintragen</button></div>`}`;
      fokus(fertig ? '.knopf' : '.feld');
      druckZeigen(); bu.schaum(1 - putz.i / b.zeilen.length);
    };
    const naechste = (vorgesagt) => { putz.i++; putz.falsch = 0; malen(); const sauber = putz.i >= b.zeilen.length ? 'Alles sauber. Du bekommst jetzt eine ähnliche Aufgabe, und der Druck steht wieder auf 0.' : 'Ein Teil des Schaums ist weg.'; sag(vorgesagt ? `Ich trage es ein. ${vorgesagt} ${sauber}` : sauber, vorgesagt ? 'info' : 'ok', 'wartet'); };
    tun = () => {
      if (putz.i >= b.zeilen.length) { a.phase = 'ersatz'; a.druck = 0; a.ersatz = aehnlich(t, [...liste, a.beispiel]); a.beispiel = null; sichern(); lade(idx); return; }
      const x = b.zeilen[putz.i]; const w = lies(blatt, 'l');
      if (w === null) { sag('Trage eine Zahl in die Lücke ein.'); return; }
      if (w === x.loesung) { naechste(); return; }
      putz.falsch++;
      if (putz.falsch >= 2) naechste(x.hilfe);
      else { sag('Noch nicht. Beim Aufräumen steigt kein Druck, probier es noch einmal.', 'info'); blatt.querySelector('.feld').select(); }
    };
    zeichne(); malen(); sag(text, 'info', 'erklaert');
  }

  function ergebnis() {
    tun = null; hoerer = []; putz = null;
    const rest = liste.findIndex((x, i) => i > idx && !geloest(x));
    const naechste = rest >= 0 ? rest : liste.findIndex((x) => !geloest(x));
    const pflicht = !uebung && Sp.fertig(nr);
    const folge = STATIONEN[nr];
    const ziel = uebung ? (naechste < 0 ? '<a class="knopf primaer" href="#/bericht">Zum Braubericht</a>' : '')
      : pflicht ? (folge ? `<a class="knopf primaer" href="#/station/${folge.nr}">Station ${folge.nr}: ${esc(folge.name)} ${icon('weiter')}</a>` : `<a class="knopf primaer" href="#/bericht">Zum Brauereifest ${icon('weiter')}</a>`) : '';
    blatt.innerHTML = `<h2>${uebung ? 'Geschafft' : 'Gelöst'}</h2><div class="rechnung">${modul.loesung(t)}</div>
      ${pflicht && naechste >= 0 ? `<p class="klein">Die Pflicht ist geschafft. Die übrigen Aufgaben hier sind freiwillig.</p>` : ''}
      <div class="knoepfe">${ziel}${naechste >= 0 ? `<button type="button" class="knopf${ziel ? '' : ' primaer'}" data-naechste>Nächste Aufgabe${ziel ? '' : ` ${icon('weiter')}`}</button>` : ''}</div>`;
    hoerer.push(['click', '[data-naechste]', () => lade(naechste)]);
    fokus('.knopf.primaer');
  }

  function lade(i) {
    lauf++; c.nr = lauf; idx = i; gesperrt = false; knallt = false; putz = null; tun = null; hoerer = [];
    blatt.classList.remove('gesperrt', 'wackelt');
    const orig = liste[i]; const a = rec(orig);
    t = a.phase === 'ersatz' && a.ersatz ? { ...a.ersatz, id: orig.id, titel: orig.titel, nr: orig.nr, farbe: orig.farbe } : orig;
    z = a.geloest ? modul.endstand(t) : {};
    wahlZeigen();
    if (a.geloest) { zeichne(); ergebnis(); sag('Diese Aufgabe hast du schon gelöst.', 'info', 'wartet'); return; }
    if (a.phase === 'putzen') { putzen('Hier ist noch Schaum. Wir räumen gemeinsam auf.'); return; }
    zeichne(); modul.start(c); hilfeZeigen(); fokus('.chip, .feld, .regal-platz');
    sag(a.phase === 'ersatz' ? 'Eine neue, ähnliche Aufgabe. Der Druck steht auf 0.' : EINLEITUNG[nr]);
  }

  lade(idx);
  return () => { lauf++; bu.ende(); };
}

function uebungen(nr) {
  const l = [];
  while (l.length < 3) l.push({ ...aehnlich({ st: nr }, l), id: `ueben-${l.length}`, titel: 'Übung' });
  return l;
}
