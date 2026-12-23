// Oberstufenlektorat: Schreibtisch, Abteilungen, Ränge
import { $, esc, zahl } from './util.js';
import { S, speichern, stand, zuruecksetzen } from './store.js';
import { ABTEILUNGEN, RAENGE, CHEFIN } from './abteilungen.js';
import { buehne, stempel, bilderPruefen, abteilungBild, IC } from './grafik.js';
import * as wasPasst from './was-passt.js';
import * as satzbau from './satzbau.js';
import * as rotstift from './rotstift.js';
import * as entwirrer from './entwirrer.js';
import * as stilwaage from './stilwaage.js';
import * as textfluss from './textfluss.js';
import * as prototyp from './prototyp.js';
import { TYPEN as ROTSTIFT_TYPEN } from './aufgaben-rotstift.js';

const SPIELE = { 'was-passt': wasPasst, satzbau, rotstift, entwirrer, stilwaage, textfluss };
const view = $('#view');
const plate = $('#plate');
const dlg = $('#dialog');
const lupe = $('#lupe');
const lokal = ['localhost', '127.0.0.1', ''].includes(location.hostname);
// In der Lernspiele-Übersicht eingebettet: Deren Leiste hat schon „Alle Lernspiele“ und das Impressum.
// Ein eigener Link würde die Übersicht im Rahmen noch einmal laden, Leiste in Leiste.
try { if (window.top !== window.self) document.documentElement.classList.add('embedded'); } catch { document.documentElement.classList.add('embedded'); }

// ---------- Stand
const spielVon = (abt) => SPIELE[abt.spiel] || null;
const abgeschlossen = () => ABTEILUNGEN.filter((a) => stand(a.id).abgeschlossen).length;
const rang = () => Math.min(abgeschlossen(), RAENGE.length - 1);
const vorname = () => (S.name || '').trim().split(/\s+/)[0];
const zahlWort = (n, ein, mehr) => (n === 1 ? `eine ${ein}` : `${n} ${mehr}`);
// Prototyp-Tester: ab Rang 4 (vier abgeschlossene Abteilungen)
const PROTOTYP_AB = 4;
// Lehrkräfte mit „Alles freischalten“ sehen den Satzscanner sofort
const prototypFrei = () => !!S.prototypFreigeschaltet || !!window.Lernspiele?.allesFrei;

function status(abt) {
  const st = stand(abt.id);
  const spiel = spielVon(abt);
  if (st.abgeschlossen) return { art: 'fertig', text: 'Abgeschlossen', pct: 100 };
  if (!spiel) return { art: 'vorbereitung', text: 'Aufträge in Vorbereitung', pct: 0 };
  const f = spiel.fortschritt(abt, st);
  return { art: f.bearbeitet ? 'laeuft' : 'offen', text: `${f.bearbeitet} von ${f.gesamt} Aufgaben`, pct: Math.round((f.bearbeitet / f.gesamt) * 100) };
}

// Nach jeder bewerteten Aufgabe: Abteilung abgeschlossen?
let befoerdert = null;
function gespeichert() {
  for (const abt of ABTEILUNGEN) {
    const st = stand(abt.id);
    const spiel = spielVon(abt);
    if (!st.abgeschlossen && spiel && spiel.fortschritt(abt, st).fertig) {
      const vorher = rang();
      st.abgeschlossen = true;
      if (rang() > vorher) befoerdert = abt;
    }
  }
  speichern();
  namensschild();
}

function weiter(ziel) {
  if (befoerdert) {
    const abt = befoerdert;
    befoerdert = null;
    befoerderung(abt, ziel);
  } else {
    location.hash = ziel;
  }
}

// ---------- Kopfzeile
function namensschild() {
  plate.hidden = !S.name;
  plate.innerHTML = S.name ? `<b>${esc(S.name)}</b><span>${esc(RAENGE[rang()])}</span>` : '';
  lupe.hidden = !(S.name && prototypFrei());
}

// ---------- Schreibtisch
function notizChefin() {
  if (!S.name) {
    return `<div class="zettel notiz sprech">
      <p>Willkommen im Oberstufenlektorat. Bei uns geht kein Text hinaus, der nicht sitzt: jedes Wort treffend, jeder Satz klar gebaut, jeder Absatz aus einem Guss.</p>
      <form id="antritt">
        <label for="name">Für dein Namensschild: Wie heißt du?</label>
        <input id="name" name="name" autocomplete="given-name" maxlength="40" required>
        <button class="btn pri" type="submit">Dienst antreten</button>
      </form>
    </div>`;
  }
  const n = abgeschlossen();
  const r = rang();
  let text;
  if (n === 0) text = `Guten Morgen, ${esc(vorname())}. Auf deinem Tisch liegen ${ABTEILUNGEN.length} Mappen. Mit welcher du anfängst, entscheidest du selbst.`;
  else if (r < RAENGE.length - 1) text = `Gute Arbeit, ${esc(vorname())}. ${n === 1 ? 'Eine Abteilung ist' : `${n} Abteilungen sind`} abgeschlossen. Mit der nächsten Mappe steigst du in den Rang „${esc(RAENGE[r + 1])}“ auf.`;
  else text = `${esc(vorname())}, alle Abteilungen sind abgeschlossen. Deine Texte gehen ab sofort ohne meine Durchsicht in den Druck.`;
  return `<div class="zettel notiz sprech"><p>${text}</p><p>Jede abgeschlossene Abteilung bringt dich einen Rang weiter.</p><div class="sig">${CHEFIN.kurz}</div></div>`;
}

function mappe(abt) {
  const s = status(abt);
  return `<a class="mappe" href="#/${abt.id}" style="--f:${abt.farbe};--r:${abt.drehung}">
    <span class="reiter">${esc(abt.reiter)}</span>
    <h3>${esc(abt.titel)}</h3>
    <p>${esc(abt.text)}</p>
    <span class="fuss">
      ${s.art === 'vorbereitung' ? `<span class="leise">${s.text}</span>` : `<span class="bar"><i style="width:${s.pct}%"></i></span><span>${s.text}</span>`}
      <span class="oeffnen">Öffnen ${IC.pfeil}</span>
    </span>
    ${s.art === 'fertig' ? stempel('Erledigt') : ''}
  </a>`;
}

// Die Tür zum Prototyp-Tester: neben dem Mappenstapel, das Schild steht auf der Tür
function tuer() {
  const offen = prototypFrei();
  const rest = Math.max(0, PROTOTYP_AB - abgeschlossen());
  const tipp = `<p class="tt-titel">Prototyp-Tester</p>${offen
    ? '<p>Der Satzscanner wartet auf dich.</p>'
    : `<p>Zutritt nur für erfahrene Mitarbeitende.</p><p class="klein">Noch ${zahlWort(rest, 'Abteilung', 'Abteilungen')} bis zur Freigabe.</p>`}`;
  const bild = `<img src="bilder/tuer-${offen ? 'offen' : 'geschlossen'}.webp" alt="" width="600" height="800" decoding="async">
      <span class="tuer-schild" aria-hidden="true"><span>Prototyp</span></span>`;
  return `<div class="tuer-platz" id="tuer-platz">
      ${offen
        ? `<a class="tuer offen" href="#/prototyp" aria-describedby="tuer-tipp" aria-label="Prototyp-Tester öffnen">${bild}</a>`
        : `<button class="tuer zu" type="button" aria-describedby="tuer-tipp" aria-label="Prototyp-Tester, verschlossen">${bild}</button>`}
      <div class="tuer-tipp" id="tuer-tipp" role="tooltip">${tipp}</div>
    </div>`;
}

// Gesperrt: Ein Klick zeigt nur den Hinweis (für Touch-Geräte ohne Überfahren)
function tuerBedienen() {
  const platz = $('#tuer-platz');
  const zu = platz?.querySelector('.tuer.zu');
  if (!zu) return;
  let uhr;
  zu.addEventListener('click', () => {
    platz.classList.add('zeigen');
    clearTimeout(uhr);
    uhr = setTimeout(() => platz.classList.remove('zeigen'), 3200);
  });
  zu.addEventListener('blur', () => platz.classList.remove('zeigen'));
}

function schreibtisch() {
  // Rang 4 schon erreicht, aber die Nachricht noch nicht gesehen (z. B. alter Spielstand):
  // Tür gleich offen zeichnen, die Nachricht verdeckt sie
  const neuFrei = S.name && abgeschlossen() >= PROTOTYP_AB && !prototypFrei();
  if (neuFrei) {
    S.prototypFreigeschaltet = true;
    speichern();
    namensschild();
  }
  const r = rang();
  const n = abgeschlossen();
  const rest = ABTEILUNGEN.length - n;
  const kopf = !S.name
    ? 'Jede abgeschlossene Abteilung bringt einen Rang weiter.'
    : r < RAENGE.length - 1
      ? `Rang ${r + 1} von ${RAENGE.length}. Noch ${zahlWort(rest, 'Abteilung', 'Abteilungen')} bis zur ${RAENGE[RAENGE.length - 1]}.`
      : 'Höchster Rang erreicht.';
  view.innerHTML = `
  <section class="desk desk-hub">
    <div class="wrap hub">
      <div class="hub-notiz">${notizChefin()}</div>
      <div class="hub-chefin">${buehne('neutral', { steht: true, gespiegelt: true })}</div>
      <div class="hub-kopf">
        <h1>Dein Schreibtisch</h1>
        <p class="sub">${ABTEILUNGEN.length} Abteilungen in freier Reihenfolge · ${n} abgeschlossen</p>
      </div>
      <div class="hub-mappen">
        ${ABTEILUNGEN.map(mappe).join('')}
        <div class="hub-tuer">${tuer()}</div>
      </div>
    </div>
  </section>
  <section class="band">
    <div class="wrap">
      <div class="kopf"><h2>Karriere im Lektorat</h2><p>${kopf}</p></div>
      <ol class="leiter" style="--n:${RAENGE.length}">
        ${RAENGE.map((k, i) => `<li class="${S.name && i === r ? 'jetzt' : i < r ? 'erreicht' : ''}" style="--i:${i}">
          ${S.name && i === r ? '<span class="hier">Du bist hier</span>' : ''}
          <span class="rk">${k}</span>
          <span class="rq">${i === 0 ? 'Start' : i === 1 ? '1 Abteilung' : `${i} Abteilungen`}</span>
        </li>`).join('')}
      </ol>
    </div>
  </section>
  <section class="band">
    <div class="wrap fakten">
      <div><b>Freie Reihenfolge</b><span>Alle Abteilungen sind von Anfang an offen und lassen sich parallel bearbeiten.</span></div>
      <div><b>Ein Rang pro Abteilung</b><span>Wer eine Abteilung abschließt, steigt einen Rang auf. Wiederholen lohnt sich, es zählt das beste Ergebnis.</span></div>
      <div><b>Gespeichert auf diesem Gerät</b><span>Der Fortschritt bleibt in diesem Browser. Auf einem anderen Gerät beginnt die Arbeit neu.</span></div>
    </div>
    <p class="wrap fusszeile">Oberstufenlektorat · Deutsch, Klasse 11 und 12</p>
  </section>`;
  tuerBedienen();
  if (neuFrei) freigabe('#/');
  const f = $('#antritt');
  if (f) {
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      const v = $('#name').value.trim();
      if (!v) return;
      S.name = v;
      speichern();
      zeigen();
    });
  }
}

// ---------- Abteilung
function abteilung(abt) {
  const st = stand(abt.id);
  const spiel = spielVon(abt);
  const f = spiel ? spiel.fortschritt(abt, st) : null;
  let gross, klein, pct;
  if (f) {
    gross = `${zahl(f.punkte)} / ${f.max}`;
    klein = st.abgeschlossen ? `Punkte · abgeschlossen` : `Punkte · Ziel: ${f.ziel} Punkte und alle ${f.gesamt} Aufgaben bearbeitet`;
    pct = Math.min(100, Math.round((f.punkte / f.ziel) * 100));
  } else {
    gross = st.abgeschlossen ? 'Erledigt' : '–';
    klein = st.abgeschlossen ? 'Abteilung abgeschlossen' : 'Aufträge in Vorbereitung';
    pct = st.abgeschlossen ? 100 : 0;
  }
  view.innerHTML = `
  <section class="desk" style="--f:${abt.farbe}">
    <div class="wrap">
      <a class="back" href="#/">${IC.zurueck} Zum Schreibtisch</a>
      <div class="abt-kopf">
        <div>
          <p class="kick">Abteilung ${esc(abt.reiter)}</p>
          <h1>${esc(abt.titel)}</h1>
          <p class="lead">${esc(abt.text)}</p>
        </div>
        <div class="stand">
          <div class="gross">${gross}</div>
          <div class="klein">${klein}</div>
          <div class="bar"><i style="width:${pct}%"></i></div>
        </div>
      </div>
    </div>
  </section>
  <section class="band">
    <div class="wrap abt-body" style="--f:${abt.farbe}">
      <article class="brief">
        ${abteilungBild(abt, st.abgeschlossen ? 'zufrieden' : 'neutral')}
        <h2>Auftrag der Chefin</h2>
        <p>${esc(abt.brief)}</p>
        <ul>${abt.lernen.map((l) => `<li>${esc(l)}</li>`).join('')}</ul>
        <div class="sig">${CHEFIN.kurz}</div>
      </article>
      <div class="auftraege">
        ${spiel ? spiel.uebersicht(abt, st) : `
        <h2>Aufträge</h2>
        <div class="leer">
          <span class="t">Die Aufträge werden gerade vorbereitet</span>
          <p>Sobald die Übungen dieser Abteilung fertig sind, erscheinen sie hier. Die anderen Mappen auf dem Schreibtisch lassen sich unabhängig davon bearbeiten.</p>
          ${lokal ? `<button class="btn sec" type="button" id="vorschau">${st.abgeschlossen ? 'Vorschau zurücksetzen' : 'Abschluss als Vorschau zeigen'}</button><span class="klein">Nur in der lokalen Vorschau sichtbar, nicht online</span>` : ''}
        </div>`}
      </div>
    </div>
  </section>`;
  $('#vorschau')?.addEventListener('click', () => {
    if (st.abgeschlossen) {
      st.abgeschlossen = false;
      speichern();
      zeigen();
      return;
    }
    const vorher = rang();
    st.abgeschlossen = true;
    speichern();
    namensschild();
    if (rang() > vorher) befoerderung(abt, '#/');
    else zeigen();
  });
}

// ---------- Beförderung
function befoerderung(abt, ziel) {
  if (abgeschlossen() >= PROTOTYP_AB && !prototypFrei()) {
    freigabe(ziel);
    return;
  }
  const heute = new Date().toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' });
  dlg.innerHTML = `<div class="sheet brief-befoerderung">
    <div class="briefkopf"><span>Oberstufenlektorat · ${CHEFIN.rolle}</span><span>${heute}</span></div>
    <p class="an">An: ${esc(S.name)}</p>
    <h2>Beförderung</h2>
    <p>Liebe Kollegin, lieber Kollege,</p>
    <p>mit dem Abschluss der Abteilung ${esc(abt.reiter)} hast du gezeigt, dass man sich auf dein Urteil verlassen kann. Ab heute arbeitest du im Rang</p>
    <p class="neuer-rang">${RAENGE[rang()]}</p>
    <div class="sig">${CHEFIN.name}</div>
    ${stempel('Befördert')}
    <div class="zeile"><button class="btn pri" type="button" id="ok">Weiterarbeiten</button></div>
  </div>`;
  dlg.showModal();
  $('#ok').addEventListener('click', () => dlg.close());
  dlg.addEventListener('close', () => {
    if (location.hash === ziel) zeigen();
    else location.hash = ziel;
  }, { once: true });
}

// Beförderung auf Rang 4: Die Chefin vergibt den Prototyp-Tester.
// Der Bildschirm verdeckt alles. Währenddessen wird die Tür im Hauptmenü auf „offen“ gestellt.
function freigabe(ziel) {
  S.prototypFreigeschaltet = true;
  speichern();
  namensschild();
  const heute = new Date().toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' });
  dlg.classList.add('vollbild');
  dlg.innerHTML = `<div class="freigabe">
    ${buehne('zufrieden')}
    <div class="sheet brief-befoerderung brief-freigabe" tabindex="-1" autofocus>
      <div class="briefkopf"><span>Oberstufenlektorat · ${CHEFIN.rolle}</span><span>${heute}</span></div>
      <p class="an">An: ${esc(S.name)}</p>
      <h2>Herzlichen Glückwunsch zur Beförderung</h2>
      <p class="neuer-rang-zeile">Neuer Rang: <b>${RAENGE[rang()]}</b></p>
      <p>Du hast inzwischen vier Abteilungen durchlaufen und dabei eine Menge Erfahrung gesammelt. Deshalb habe ich eine besondere Aufgabe für dich.</p>
      <p>Unsere Technikabteilung hat eine neue Maschine entwickelt: den Satzscanner. Er prüft Sätze automatisch auf typische Schwächen. Testen dürfen ihn nicht alle, dafür braucht man eine gewisse Erfahrung. Die hast du jetzt.</p>
      <div class="achtung">
        <svg class="ic" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>
        <p><b>Achtung, Prototyp.</b> Der Satzscanner ist noch nicht perfekt. Er meldet manchmal Fehlalarme und kann nicht beurteilen, ob ein Satz insgesamt gut ist. Bei jedem Hinweis entscheidest du deshalb selbst: Hat die Maschine recht, oder ist es ein Fehlalarm?</p>
      </div>
      <p>Gib ihm am besten Sätze aus deinen eigenen Texten. Dafür ist er gebaut. Du findest ihn hinter der Tür mit dem Schild „Prototyp“, gleich neben deinen Mappen.</p>
      <div class="sig">${CHEFIN.name}</div>
      <div class="zeile"><button class="btn pri" type="button" id="ok">Zurück ins Büro</button></div>
    </div>
  </div>`;
  if (!dlg.open) dlg.showModal();
  dlg.scrollTop = 0;
  $('#ok').addEventListener('click', () => dlg.close());
  dlg.addEventListener('close', () => {
    dlg.classList.remove('vollbild');
    if (location.hash === ziel || (ziel === '#/' && !location.hash.replace(/^#\/?/, ''))) zeigen();
    else location.hash = ziel;
  }, { once: true });
}

// ---------- Einstellungen
function einstellungen() {
  dlg.innerHTML = `<form class="sheet" id="setf">
    <h2>Einstellungen</h2>
    <div class="feld"><label for="setname">Name auf dem Namensschild</label><input id="setname" maxlength="40" value="${esc(S.name)}"></div>
    <fieldset class="kuerzel">
      <legend>Korrekturzeichen am Rand (Rotstift)</legend>
      ${ROTSTIFT_TYPEN.map((t) => `<div class="feld"><label for="kz-${t.id}">${t.name}</label><input id="kz-${t.id}" data-typ="${t.id}" maxlength="4" placeholder="${esc(t.kuerzel)}" value="${esc(S.kuerzel?.[t.id] || '')}"></div>`).join('')}
      <p class="klein">Leer lassen für die Vorgabe.</p>
    </fieldset>
    <div class="zeile"><button class="btn pri" type="submit">Speichern</button><button class="btn sec" type="button" id="abbrechen">Abbrechen</button></div>
    <hr>
    <p class="warn">Zurücksetzen löscht Namen, Ergebnisse und Rang in diesem Browser.</p>
    <div class="zeile"><button class="btn sec" type="button" id="reset">Fortschritt zurücksetzen</button></div>
  </form>`;
  dlg.showModal();
  $('#setf').addEventListener('submit', (e) => {
    e.preventDefault();
    S.name = $('#setname').value.trim();
    S.kuerzel = {};
    for (const f of dlg.querySelectorAll('[data-typ]')) if (f.value.trim()) S.kuerzel[f.dataset.typ] = f.value.trim();
    speichern();
    dlg.close();
    zeigen();
  });
  $('#abbrechen').addEventListener('click', () => dlg.close());
  const rb = $('#reset');
  rb.addEventListener('click', () => {
    if (rb.dataset.sicher) {
      zuruecksetzen();
      dlg.close();
      location.hash = '#/';
      zeigen();
      return;
    }
    rb.dataset.sicher = '1';
    rb.textContent = 'Wirklich alles löschen';
    rb.classList.replace('sec', 'gefahr');
  });
}

// ---------- Navigation: #/ · #/wortwahl · #/wortwahl/a · #/wortwahl/a/3 · #/wortwahl/a/ende
function zeigen() {
  namensschild();
  const [id, teil, nr] = location.hash.replace(/^#\/?/, '').split('/');
  const abt = ABTEILUNGEN.find((x) => x.id === id);
  const spiel = abt && spielVon(abt);
  if (id === 'prototyp' && S.name && prototypFrei()) {
    prototyp.raum(view, dlg);
  } else if (!abt || !S.name) {
    schreibtisch();
    // Mappe ohne Namensschild angetippt: erst den Namen eintragen, danach öffnet sich die Mappe
    const feld = abt && $('#name');
    if (feld) {
      const form = $('#antritt');
      if (!form.querySelector('.antritt-hinweis')) {
        const h = document.createElement('p');
        h.className = 'antritt-hinweis';
        h.setAttribute('role', 'status');
        h.textContent = `Trag zuerst deinen Namen ein, dann öffnet sich die Mappe „${abt.titel}“.`;
        form.querySelector('button').before(h);
      }
      feld.focus({ preventScroll: true });
    }
  } else if (spiel && teil && abt.teile.some((t) => t.id === teil)) {
    const st = stand(abt.id);
    if (nr === 'ende') spiel.teilEnde(view, abt, st, teil);
    else {
      const anzahl = abt.aufgaben.filter((a) => a.teil === teil).length;
      const i = nr ? Math.min(Math.max(1, parseInt(nr, 10) || 1), anzahl) - 1 : spiel.startIndex(abt, st, teil);
      spiel.spielen(view, abt, st, teil, i, { gespeichert, weiter });
    }
  } else {
    abteilung(abt);
  }
  window.scrollTo(0, 0);
}

$('#gear').addEventListener('click', einstellungen);
window.addEventListener('hashchange', zeigen);
bilderPruefen().then(zeigen);
