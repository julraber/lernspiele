// Gemeinsamer Ablauf aller Abteilungen: Fortschritt, Kästchen, Übersicht der Teile,
// Aufgabenseite, Rückmeldung der Chefin und Abschluss eines Teils.
//
// Jede Aufgabe bringt höchstens a.max Punkte (Standard 2). Aufgaben mit max: 0 zählen nur als bearbeitet.

import { esc, punkteText, zahl } from './util.js';
import { buehne, ZEICHEN, IC } from './grafik.js';
import { CHEFIN, ABTEILUNGEN } from './abteilungen.js';

export const STUFE_NAME = { richtig: 'richtig', moeglich: 'möglich', fehler: 'falsch', unbekannt: 'zum Vergleichen', bearbeitet: 'bearbeitet' };
export const STIMMUNG = { richtig: 'zufrieden', moeglich: 'nachdenklich', fehler: 'skeptisch', unbekannt: 'nachdenklich', bearbeitet: 'zufrieden' };
export const LOB = ['Genau so.', 'Sitzt.', 'Das nehme ich so.', 'Sauber.'];
export const KOPF = { moeglich: 'Geht, aber es geht besser.', fehler: 'Hier setze ich den Rotstift an.', unbekannt: 'Das steht noch nicht auf meiner Liste.' };

export const aufgabenVon = (abt, teil) => abt.aufgaben.filter((a) => a.teil === teil);
export const maxVon = (a) => a.max ?? 2;
const summe = (liste, f) => liste.reduce((s, a) => s + f(a), 0);
export const punkteVon = (st, liste) => summe(liste, (a) => st.ergebnisse[a.id]?.punkte || 0);

// ---------- Fortschritt
export function fortschritt(abt, st) {
  const gesamt = abt.aufgaben.length;
  const max = summe(abt.aufgaben, maxVon);
  const bearbeitet = abt.aufgaben.filter((a) => st.ergebnisse[a.id]).length;
  const punkte = punkteVon(st, abt.aufgaben);
  const ziel = Math.ceil(max * abt.ziel);
  return { gesamt, bearbeitet, punkte, max, ziel, fertig: bearbeitet === gesamt && punkte >= ziel };
}

// Erste Aufgabe, an der es weitergeht: zuerst unbearbeitete, dann nicht volle Punkte
export function startIndex(abt, st, teil) {
  const l = aufgabenVon(abt, teil);
  let i = l.findIndex((a) => !st.ergebnisse[a.id]);
  if (i < 0) i = l.findIndex((a) => st.ergebnisse[a.id].punkte < maxVon(a));
  return Math.max(0, i);
}

export function marken(abt, st, teil, aktiv = -1) {
  return aufgabenVon(abt, teil).map((a, i) => {
    const e = st.ergebnisse[a.id];
    const s = e ? e.stufe : 'offen';
    const label = `Aufgabe ${i + 1}${e ? `, ${STUFE_NAME[s]}` : ''}`;
    return `<a class="mark m-${s}${i === aktiv ? ' aktiv' : ''}" href="#/${abt.id}/${teil}/${i + 1}" aria-label="${label}" title="${label}"${i === aktiv ? ' aria-current="step"' : ''}>${e ? ZEICHEN[s] : `<span>${i + 1}</span>`}</a>`;
  }).join('');
}

// ---------- Übersicht der Teile in der Abteilung
export function uebersicht(abt, st) {
  return `<h2>Aufträge</h2>
  <div class="teile">${abt.teile.map((t) => {
    const l = aufgabenVon(abt, t.id);
    const erl = l.filter((a) => st.ergebnisse[a.id]).length;
    const max = summe(l, maxVon);
    const knopf = erl === 0 ? 'Starten' : erl < l.length ? 'Weitermachen' : 'Wiederholen';
    return `<article class="teil">
      <div class="teil-kopf"><h3>${esc(t.titel)}</h3><span class="meta">${erl} von ${l.length} bearbeitet${max ? ` · ${zahl(punkteVon(st, l))} von ${max} Punkten` : ''}</span></div>
      <p>${esc(t.text)}</p>
      <div class="teil-fuss"><div class="marks">${marken(abt, st, t.id)}</div><a class="btn ${erl < l.length ? 'pri' : 'sec'}" href="#/${abt.id}/${t.id}">${knopf}</a></div>
    </article>`;
  }).join('')}</div>`;
}

// ---------- Aufgabenseite: Kopf mit Kästchen, links das Blatt, rechts die Chefin
export function geruest(view, abt, st, teil, idx) {
  const liste = aufgabenVon(abt, teil);
  const t = abt.teile.find((x) => x.id === teil);
  view.innerHTML = `
  <section class="desk desk-slim">
    <div class="wrap">
      <a class="back" href="#/${abt.id}">${IC.zurueck} ${esc(abt.titel)}</a>
      <div class="play-head">
        <div><p class="kick">Teil ${teil.toUpperCase()} · Aufgabe ${idx + 1} von ${liste.length}</p><h1>${esc(t.titel)}</h1></div>
        <nav class="marks marks-desk" aria-label="Aufgaben in diesem Teil">${marken(abt, st, teil, idx)}</nav>
      </div>
    </div>
  </section>
  <section class="band play">
    <div class="wrap play-grid">
      <article class="blatt" id="blatt"></article>
      <aside class="seite" id="rueck" aria-live="polite"></aside>
    </div>
  </section>`;
  return {
    liste,
    blatt: view.querySelector('#blatt'),
    rueck: view.querySelector('#rueck'),
    markenNeu: () => { view.querySelector('.marks-desk').innerHTML = marken(abt, st, teil, idx); },
  };
}

// Meldung für die Auswertung der Lehrkräfte. Nur zählen: Eingaben sind hier meist Freitext.
// „unbekannt“ ist kein Fehler und wird nicht gemeldet.
function melden(a, stufe) {
  const LS = window.Lernspiele;
  if (!LS?.falsch || !a?.id) return;
  const abt = ABTEILUNGEN.find((x) => x.aufgaben.includes(a));
  const was = (a.titel || a.satz || a.bezug || '').replace(/\s+/g, ' ');
  const titel = `${abt ? abt.titel : 'Lektorat'}${a.teil ? ` ${a.teil.toUpperCase()}` : ''}: ${was || a.id}`;
  if (stufe === 'fehler') LS.falsch(a.id, titel);
  else if (['richtig', 'moeglich', 'bearbeitet', 'wahrscheinlich'].includes(stufe)) LS.geloest(a.id, titel);
}

// Ergebnis speichern; es zählt das beste
export function sichern(st, a, erg) {
  melden(a, erg.stufe);
  const alt = st.ergebnisse[a.id];
  if (!alt || erg.punkte >= alt.punkte) st.ergebnisse[a.id] = { stufe: erg.stufe, punkte: erg.punkte };
}

export function punkteZeile(stufe, p) {
  if (stufe === 'unbekannt') return 'Keine Punkte, kein Fehler. Du kannst die Aufgabe später wiederholen.';
  if (stufe === 'bearbeitet') return 'Bearbeitet. Für diese Aufgabe gibt es keine Punkte.';
  return `${p ? '+ ' : ''}${punkteText(p)}`;
}

// Zettel der Chefin mit Rückmeldung und Figur daneben
export function rueckmeldung({ stufe = '', kopf, inhalt = '', merke = '', punkte = null, weiter = null, stimmung = 'neutral', auftritt = true }) {
  return `<div class="zettel sprech fb${stufe ? ` s-${stufe}` : ''}">
    <p class="zettel-kopf">${kopf}</p>
    ${inhalt}
    ${merke ? `<div class="tipp"><span class="tipp-kopf">So geht’s</span>${esc(merke)}</div>` : ''}
    ${punkte !== null ? `<p class="punkte">${punkte}</p>` : ''}
    <div class="sig">${CHEFIN.kurz}</div>
    ${weiter ? `<button type="button" class="btn pri" id="weiter">${weiter} ${IC.pfeil}</button>` : ''}
  </div>
  ${buehne(stimmung, { schild: false, auftritt })}`;
}

// Knopftext und Ziel nach einer Aufgabe
export const weiterText = (idx, liste) => (idx === liste.length - 1 ? 'Teil abschließen' : 'Nächste Aufgabe');
export const weiterZiel = (abt, teil, idx, liste) => (idx < liste.length - 1 ? `#/${abt.id}/${teil}/${idx + 2}` : `#/${abt.id}/${teil}/ende`);

// Nach dem Speichern: Weiter-Knopf fokussieren, auf schmalen Bildschirmen zur Rückmeldung scrollen
export function rueckZeigen(rueck) {
  rueck.querySelector('#weiter')?.focus({ preventScroll: true });
  if (window.matchMedia('(max-width: 900px)').matches) rueck.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ---------- Abschluss eines Teils
export function teilEnde(view, abt, st, teil) {
  const liste = aufgabenVon(abt, teil);
  const t = abt.teile.find((x) => x.id === teil);
  const max = summe(liste, maxVon);
  const sitzen = liste.filter((a) => ['richtig', 'bearbeitet'].includes(st.ergebnisse[a.id]?.stufe)).length;
  const p = punkteVon(st, liste);
  const offen = liste.length - liste.filter((a) => st.ergebnisse[a.id]).length;
  const naechster = abt.teile.find((x) => x.id !== teil && aufgabenVon(abt, x.id).some((a) => !st.ergebnisse[a.id]));
  let text;
  if (offen) text = `In diesem Teil ${offen === 1 ? 'ist noch eine Aufgabe' : `sind noch ${offen} Aufgaben`} offen. Du findest sie über die Kästchen unten.`;
  else if (!max) text = 'Bearbeitet. Die Checkliste kannst du für jeden eigenen Aufsatz wieder benutzen.';
  else if (sitzen === liste.length) text = 'Fehlerfrei. So möchte ich das in jedem Aufsatz lesen.';
  else text = `${sitzen} von ${liste.length} sitzen genau. Die markierten Aufgaben kannst du jederzeit wiederholen, es zählt dein bestes Ergebnis.`;
  view.innerHTML = `
  <section class="desk desk-slim">
    <div class="wrap">
      <a class="back" href="#/${abt.id}">${IC.zurueck} ${esc(abt.titel)}</a>
      <div class="play-head"><div><p class="kick">Teil ${teil.toUpperCase()} · ${esc(t.titel)}</p><h1>${max ? `${punkteText(p)} von ${max}` : offen ? 'Noch offen' : 'Bearbeitet'}</h1></div></div>
    </div>
  </section>
  <section class="band">
    <div class="wrap ende">
      <div class="zettel sprech">
        <p class="zettel-kopf">${text}</p>
        <div class="marks">${marken(abt, st, teil)}</div>
        <div class="sig">${CHEFIN.kurz}</div>
        <div class="zeile">
          ${naechster ? `<a class="btn pri" href="#/${abt.id}/${naechster.id}">Weiter mit „${esc(naechster.titel)}“</a>` : ''}
          <a class="btn sec" href="#/${abt.id}">Zur Abteilung</a>
        </div>
      </div>
      ${buehne(sitzen === liste.length ? 'zufrieden' : 'neutral', { schild: false, auftritt: sitzen === liste.length })}
    </div>
  </section>`;
}
