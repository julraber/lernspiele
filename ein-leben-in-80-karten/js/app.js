// Ein Leben in 80 Karten: Oberfläche und Bedienung
import * as S from './speicher.js';
import {
  BEREICHE, BEREICH, PHASEN, EREIGNISSE, STAPEL, STAPEL_HINWEIS, STAPEL_MODELL, GEWOHNHEIT_HINWEIS, NOA,
  TAUSCH_MAX, SCHLUSS, SENECA, HEFT, AUFTRAEGE, LEITFRAGE, LANGSAM_MINUTEN, URTEIL,
} from './inhalte.js';
import {
  zahl, zahlInPhase, handKarten, gelegtGesamt, kartenImBereich, minutenProKarte, zeitText, ziehbar, maxEreignisse,
  rueckenwind, umlegbar, bewerte, gaeste, auftragErfuellt, fremdeLeitsaetze, tauschStarten, tauschen, tauschZurueck,
  neuesLeben,
} from './regeln.js';
import { icon, esc, karteInnen, drehung, titelbild } from './grafik.js';
import { BILDER, BILD_TEXT } from './bilder.js';

// Schloss-Schild für Pflichtkarten: liegen fest, lassen sich nicht wegnehmen
const SCHILD = `<span class="schild" aria-hidden="true">${icon('schloss', 10)}</span>`;

const app = document.getElementById('app');
const nav = document.getElementById('nav');
const totals = document.getElementById('totals');
const ansageEl = document.getElementById('ansage');
const ruhig = window.matchMedia('(prefers-reduced-motion: reduce)');

// Zustand nur im Speicher (wird nicht gesichert)
let ansicht = null;        // 'start', wenn man während des Spiels zur Startseite geht
let auswahl = null;        // gewählte Karte: { p, i }
let leitsatzWahl = [];     // Auswahl der Leitsätze vor dem Start
let bestaetigen = null;    // 'neu' | 'beenden'
let hinweis = '';          // kurzer Hinweis unter einer Auswahl
let letzteAnsicht = '';

const fmt = (x, d = 1) => x.toLocaleString('de-DE', { maximumFractionDigits: d });
const istNoa = () => S.get().modus === 'noa';
const dir = (du, noa) => (istNoa() ? noa : du);

function ansage(text) {
  ansageEl.textContent = '';
  setTimeout(() => { ansageEl.textContent = text; }, 30);
}

function speichern() { S.speichern(); }

// ---------- Bausteine

const badge = (b, g = 14) => `<span class="badge b-${b}">${icon(b, g)}</span>`;

function knopf(text, aktion, { art = 'zweit', ic = '', ic2 = '', daten = '', aus = false, fokus = '' } = {}) {
  return `<button type="button" class="knopf ${art}" data-aktion="${aktion}" ${daten} ${aus ? 'disabled' : ''} data-fokus="${fokus || aktion}">${ic ? icon(ic) : ''}<span>${text}</span>${ic2 ? icon(ic2) : ''}</button>`;
}

function bild(schluessel, klasse) {
  if (!BILDER[schluessel]) return '';
  return `<img class="${klasse}" src="${esc(BILDER[schluessel])}" alt="${esc(BILD_TEXT[schluessel] || '')}" width="1200" height="800" decoding="async">`;
}

function leitsatzZeile(b, extra = '') {
  return `<li class="leitsatz-zeile">${badge(b)}<div><span class="leitsatz-bereich">${esc(BEREICH[b].name)}</span><span class="leitsatz-text">„${esc(BEREICH[b].leitsatz)}“</span>${extra}</div></li>`;
}

// Lebensbild: alle 36 Karten in vier Spalten, Pflichtkarten mit hellem Rand und Schloss
function lebensbild(frei, { titel = '', klein = false, markiert = null } = {}) {
  const spalten = PHASEN.map((ph, p) => {
    let kacheln = '';
    for (const b of BEREICHE) {
      const pflicht = b.id === 'arbeit' ? ph.arbeit : b.id === 'familie' ? ph.haushalt : 0;
      for (let k = 0; k < pflicht; k++) {
        kacheln += `<span class="mini b-${b.id} pflicht" title="Pflichtkarte: ${b.id === 'arbeit' ? 'Arbeit und Lernen' : 'Haushalt'}">${icon(b.id, 12)}${SCHILD}</span>`;
      }
      frei[p].forEach((x, i) => {
        if (x !== b.id) return;
        const neu = markiert && markiert[p][i] !== x;
        kacheln += `<span class="mini b-${b.id}${neu ? ' getauscht' : ''}" title="Freie Karte: ${esc(b.name)}">${icon(b.id, 12)}</span>`;
      });
    }
    return `<div class="lb-spalte"><div class="lb-kopf"><span class="lb-name">${ph.name}</span> <span class="lb-alter">(${ph.von}–${ph.bis})</span></div><div class="lb-karten">${kacheln}</div></div>`;
  }).join('');
  return `<figure class="lebensbild${klein ? ' klein' : ''}">${titel ? `<figcaption>${titel}</figcaption>` : ''}<div class="lb-spalten">${spalten}</div></figure>`;
}

function legende() {
  return `<ul class="legende">${BEREICHE.map((b) => `<li><span class="mini b-${b.id}">${icon(b.id, 12)}</span>${esc(b.kurz)}</li>`).join('')}<li><span class="mini b-arbeit pflicht">${icon('arbeit', 12)}${SCHILD}</span>Pflicht</li></ul>`;
}

// ---------- Startseite

function startAnsicht() {
  const s = S.get();
  const laeuft = !!s.modus && !S.istVorschau();
  let aktionen;
  if (bestaetigen === 'neu') {
    aktionen = `<div class="bestaetigung" role="alert"><p>Dein bisheriges Spiel wird von diesem Gerät gelöscht.</p><div class="knopf-reihe">${knopf('Neu beginnen', 'neu-ja', { art: 'primaer', ic: 'zurueck' })}${knopf('Abbrechen', 'abbrechen')}</div></div>`;
  } else if (laeuft) {
    aktionen = `<div class="knopf-reihe">${knopf('Weiterspielen', 'weiter-spielen', { art: 'primaer', ic2: 'pfeil' })}${knopf('Neu beginnen', 'neu', { ic: 'zurueck' })}</div>`;
  } else {
    aktionen = `
      <p class="frage" id="wie">Wie möchtest du spielen?</p>
      <div class="wege" role="group" aria-labelledby="wie">
        <button type="button" class="weg" data-aktion="modus" data-wert="selbst" data-fokus="modus-selbst">
          <span class="weg-ic">${icon('person', 18)}</span>
          <span class="weg-text"><span class="weg-titel">Ich spiele mich selbst</span><span class="weg-sub">Du triffst die Entscheidungen für dein eigenes Leben.</span></span>
        </button>
        <button type="button" class="weg" data-aktion="modus" data-wert="noa" data-fokus="modus-noa">
          <span class="weg-ic">${icon('figur', 18)}</span>
          <span class="weg-text"><span class="weg-titel">Ich spiele Noa</span><span class="weg-sub">${esc(NOA)}</span></span>
        </button>
      </div>
      <p class="klein-text">Beide Wege sind gleichwertig. Was du legst, bleibt auf diesem Gerät und ist nur für dich.</p>`;
  }
  const lehrkraft = S.allesFrei() && !S.istVorschau()
    ? `<div class="lehrkraft-box"><p><span class="lk-titel">Für Lehrkräfte</span> Ein fertig gespieltes Beispielleben zeigt den Rückblick am 80. Geburtstag. Es wird nicht gespeichert.</p>${knopf('Beispielleben ansehen', 'beispiel', { ic: 'auge' })}</div>`
    : '';
  return `
  <section class="start" data-ansicht="start">
    <div class="start-text">
      <p class="ueberzeile">Ethik · Klasse 9 · etwa 30 Minuten</p>
      <h1 class="titel-gross" tabindex="-1">Ein Leben in 80 Karten</h1>
      <p class="lead">Rechnet man Kindheit, Schlaf, Essen und Pflichten heraus, bleiben von 80 Lebensjahren nur 24 Jahre freie Zeit. Du verteilst sie auf sieben Lebensbereiche und prüfst an deinem 80. Geburtstag, ob dein Leben zu dem passt, was dir wichtig war.</p>
      ${aktionen}
      ${lehrkraft}
    </div>
    <div class="start-bild">${bild('titel', 'foto') || titelbild()}</div>
  </section>`;
}

// ---------- Der schrumpfende Stapel

const STAPEL_ARTEN = (() => {
  const liste = [];
  for (const st of STAPEL.slice(1)) for (let k = 0; k < st.minus; k++) liste.push(st.art);
  while (liste.length < 80) liste.push('frei');
  return liste;
})();

function stapelAnsicht() {
  const s = S.get();
  if (s.stapel >= STAPEL.length) return gewohnheitAnsicht();
  const schritt = STAPEL[s.stapel];
  const weg = new Set(STAPEL.slice(1, s.stapel + 1).map((x) => x.art));
  const karten = STAPEL_ARTEN.map((art, i) => {
    const ist = weg.has(art);
    const neu = ist && art === schritt.art;
    return `<span class="sk${ist ? ` weg weg-${art}` : ''}${neu ? ' neu' : ''}" style="--i:${i % 24}"></span>`;
  }).join('');
  const bisher = STAPEL.slice(1, s.stapel + 1).map((x) => `<li class="${x.art === schritt.art ? 'aktuell' : ''}"><span class="sk-muster weg-${x.art}"></span><span>${esc(x.titel)}</span><span class="zahl">−${x.minus}</span></li>`).join('');
  const letzter = s.stapel === STAPEL.length - 1;
  return `
  <section class="stapel-seite" data-ansicht="stapel">
    <div class="tisch" data-licht="morgen">
      <div class="stapel-raster" aria-hidden="true">${karten}</div>
      <p class="tisch-zahl" aria-live="polite"><span class="gross">${schritt.rest}</span> ${schritt.rest === 24 ? 'freie Karten bleiben' : 'Karten'}</p>
    </div>
    <div class="stapel-text">
      <p class="ueberzeile">Schritt ${s.stapel + 1} von ${STAPEL.length}</p>
      <h1 class="titel" tabindex="-1">${esc(schritt.titel)}</h1>
      ${schritt.minus ? `<p class="rechnung"><span class="zahl minus">−${schritt.minus}</span><span>${esc(schritt.rechnung)}</span></p>` : `<p class="rechnung"><span class="zahl">80</span><span>${esc(schritt.rechnung)}</span></p>`}
      <p>${esc(schritt.text)}</p>
      <div class="knopf-reihe">
        ${knopf(letzter ? '24 Karten gehören dir' : 'Weiter', 'stapel-weiter', { art: 'primaer', ic2: 'pfeil' })}
        ${s.stapel > 0 ? knopf('Zurück', 'stapel-zurueck') : ''}
      </div>
      ${s.stapel === 0 ? `<p class="merke">${icon('info')}<span>${esc(STAPEL_HINWEIS)}</span></p>` : ''}
      ${letzter ? `<p class="merke">${icon('info')}<span>${esc(STAPEL_MODELL)}</span></p>` : ''}
      ${bisher ? `<ul class="stapel-liste">${bisher}</ul>` : ''}
    </div>
  </section>`;
}

function gewohnheitText(h) {
  const k = (h * 65) / 24;
  const anteil = k / 24;
  const worte = [[1 / 4, 'ein Viertel'], [1 / 3, 'ein Drittel'], [1 / 2, 'die Hälfte'], [2 / 3, 'zwei Drittel'], [3 / 4, 'drei Viertel']];
  const treffer = worte.find(([w]) => Math.abs(anteil - w) < 0.025);
  const teil = treffer ? `rund ${treffer[1]}` : `rund ${Math.round(anteil * 100)} Prozent`;
  const stunden = h === 1 ? 'Eine Stunde' : `${fmt(h)} Stunden`;
  return {
    k,
    satz: `${stunden} am Tag kosten ${fmt(k)} Karten. Das ist ${teil} der 24 freien Karten.`,
  };
}

function gewohnheitKarten(h) {
  const weg = Math.min(24, Math.round((h * 65) / 24));
  return Array.from({ length: 24 }, (_, i) => `<span class="sk${i >= 24 - weg ? ' weg weg-gewohnheit' : ''}"></span>`).join('');
}

function gewohnheitAnsicht() {
  const s = S.get();
  const g = gewohnheitText(s.gewohnheit);
  return `
  <section class="stapel-seite" data-ansicht="gewohnheit">
    <div class="tisch" data-licht="morgen">
      <div class="stapel-raster frei24" aria-hidden="true" id="gewohnheit-karten">${gewohnheitKarten(s.gewohnheit)}</div>
      <p class="tisch-zahl"><span class="gross" id="gewohnheit-zahl">${fmt(g.k)}</span> Karten für eine Gewohnheit</p>
    </div>
    <div class="stapel-text">
      <p class="ueberzeile">Bevor es losgeht</p>
      <h1 class="titel" tabindex="-1">Was kostet eine Gewohnheit?</h1>
      <p>Etwas, das du jeden Tag tust, kostet über 65 Jahre gerechnet ganze Karten. Rechnung: Stunden pro Tag × 65 ÷ 24.</p>
      <div class="regler-feld">
        <label class="regler-label" for="gewohnheit">Stunden am Tag <output id="gewohnheit-wert" for="gewohnheit">${fmt(s.gewohnheit)}</output></label>
        <input class="regler" id="gewohnheit" type="range" min="0.5" max="6" step="0.5" value="${s.gewohnheit}">
      </div>
      <p class="ergebnis" id="gewohnheit-satz" aria-live="polite">${esc(g.satz)}</p>
      <p class="merke">${icon('info')}<span>${esc(GEWOHNHEIT_HINWEIS)}</span></p>
      <div class="knopf-reihe">
        ${knopf(dir('Weiter zu deinen Leitsätzen', 'Weiter zu Noas Leitsätzen'), 'zu-leitsaetzen', { art: 'primaer', ic2: 'pfeil' })}
        ${knopf('Zurück', 'stapel-zurueck')}
      </div>
    </div>
  </section>`;
}

// ---------- Leitsätze wählen

function leitsaetzeAnsicht() {
  const n = leitsatzWahl.length;
  const karten = BEREICHE.map((b) => {
    const an = leitsatzWahl.includes(b.id);
    return `<button type="button" class="leitsatz-karte b-${b.id}" data-aktion="leitsatz" data-bereich="${b.id}" aria-pressed="${an}" data-fokus="leit-${b.id}">
      <span class="lk-kopf">${badge(b.id)}<span class="lk-name">${esc(b.name)}</span><span class="lk-haken">${an ? icon('haken') : ''}</span></span>
      <span class="lk-satz">„${esc(b.leitsatz)}“</span>
    </button>`;
  }).join('');
  return `
  <section class="seite" data-ansicht="leitsaetze">
    <div class="seiten-kopf">
      <p class="ueberzeile">Drei von sieben</p>
      <h1 class="titel" tabindex="-1">${dir('Was ist dir wichtig?', 'Was ist Noa wichtig?')}</h1>
      <p class="lead">Wähle drei Leitsätze. Sie bleiben während des ganzen Spiels sichtbar und sind am Ende der einzige Maßstab für den Rückblick.</p>
    </div>
    <div class="leitsatz-raster">${karten}</div>
    <p class="klein-text">Familie meint alle Menschen, die sich wie Familie anfühlen.</p>
    <div class="leiste-unten">
      <p class="zaehler" aria-live="polite"><span class="zahl">${n}</span> von 3 gewählt${hinweis ? ` · <span class="hinweis">${esc(hinweis)}</span>` : ''}</p>
      ${knopf('Mit diesen drei Sätzen leben', 'leitsaetze-fertig', { art: 'primaer', ic2: 'pfeil', aus: n !== 3 })}
    </div>
  </section>`;
}

// ---------- Zweites Leben: Auftrag wählen

function auftragAnsicht() {
  const eigene = S.get().leben[0]?.leitsaetze || [];
  return `
  <section class="seite" data-ansicht="auftrag">
    <div class="seiten-kopf">
      <p class="ueberzeile">Zusatzaufgabe</p>
      <h1 class="titel" tabindex="-1">Zweites Leben</h1>
      <p class="lead">Du spielst noch einmal, diesmal mit einem Auftrag. Alle drei Aufträge sind erfüllbar. Am Ende liegen beide Lebensbilder nebeneinander.</p>
    </div>
    <div class="auftraege">
      ${AUFTRAEGE.map((a) => `<button type="button" class="auftrag-karte" data-aktion="auftrag" data-wert="${a.id}" data-fokus="auftrag-${a.id}">
        <span class="auftrag-titel">${esc(a.titel)}</span><span class="auftrag-text">${esc(a.text)}</span>
        ${a.id !== 'fremde' ? `<span class="auftrag-eigene">${eigene.map((b) => badge(b, 12)).join('')}<span>mit ${dir('deinen', 'Noas')} drei Leitsätzen</span></span>` : ''}
      </button>`).join('')}
    </div>
    <div class="knopf-reihe">${knopf('Zurück zum Rückblick', 'auftrag-zurueck', { ic: 'zurueck' })}</div>
  </section>`;
}

// ---------- Eine Lebensphase

function seitenleiste(L) {
  const auftrag = L.auftrag ? AUFTRAEGE.find((a) => a.id === L.auftrag) : null;
  const phasen = PHASEN.map((ph, p) => {
    const status = p < L.phase ? 'vorbei' : p === L.phase ? 'jetzt' : 'spaeter';
    const zeichen = status === 'vorbei' ? icon('schloss', 14) : status === 'jetzt' ? '<span class="punkt"></span>' : '';
    return `<li class="ph-zeile ${status}"><span class="ph-zeichen">${zeichen}</span><span class="ph-name">${ph.name}</span><span class="ph-alter">${ph.von}–${ph.bis}</span></li>`;
  }).join('');
  const bisher = L.phase > 0 ? `<div class="seiten-block"><h2 class="block-titel">Bisher gelebt</h2>${bisherGelebt(L)}</div>` : '';
  return `
  <aside class="seite-rechts" aria-label="${dir('Deine Leitsätze', 'Noas Leitsätze')} und Phasen">
    <div class="seiten-block">
      <h2 class="block-titel">${dir('Deine Leitsätze', 'Noas Leitsätze')}</h2>
      <ul class="leitsatz-liste">${L.leitsaetze.map((b) => leitsatzZeile(b)).join('')}</ul>
    </div>
    ${auftrag ? `<div class="seiten-block auftrag-box"><h2 class="block-titel">Auftrag: ${esc(auftrag.titel)}</h2><p>${esc(auftrag.text)}</p></div>` : ''}
    <div class="seiten-block">
      <h2 class="block-titel">Lebensphasen</h2>
      <ol class="ph-liste">${phasen}</ol>
    </div>
    ${bisher}
  </aside>`;
}

// Freie Karten der abgeschlossenen Phasen je Bereich: wichtig für Rückenwind
function bisherGelebt(L) {
  const zeilen = BEREICHE.map((b) => {
    const n = zahl(L.frei, b.id, L.phase);
    return `<li class="bisher-zeile${n ? '' : ' leer'}">${badge(b.id, 12)}<span>${esc(b.kurz)}</span><span class="zahl">${n}</span></li>`;
  }).join('');
  return `<ul class="bisher-liste" aria-label="Freie Karten aus früheren Phasen">${zeilen}</ul>`;
}

function karteKnopf(L, p, i, b, { waehlbar = false, aus = false, imHand = false } = {}) {
  const id = `${p}-${i}`;
  const gewaehlt = auswahl && auswahl.p === p && auswahl.i === i;
  const label = b ? `Freie Karte bei ${BEREICH[b].name}` : 'Freie Karte, noch nicht gelegt';
  return `<button type="button" class="karte${b ? ` gelegt b-${b}` : ' leer'}${gewaehlt ? ' gewaehlt' : ''}${waehlbar ? ' waehlbar' : ''}${imHand ? ' in-hand' : ''}"
    data-aktion="karte" data-p="${p}" data-i="${i}" data-karte="${id}" data-fokus="karte-${id}" ${aus ? 'disabled' : 'data-ziehbar'}
    aria-label="${esc(label)}" aria-pressed="${gewaehlt}" style="--dreh:${drehung(id)}deg">${karteInnen(b)}</button>`;
}

function ablage(L, b) {
  const p = L.phase;
  const ph = PHASEN[p];
  const pflicht = b.id === 'arbeit' ? ph.arbeit : b.id === 'familie' ? ph.haushalt : 0;
  const offen = L.offen;
  const umlegen = offen && offen.wahl === 'umlegen' && !offen.fertig;
  const ziel = offen ? EREIGNISSE[offen.id].ziel : null;
  const kandidaten = umlegen ? umlegbar(L, offen.id) : [];
  let karten = '';
  for (let k = 0; k < pflicht; k++) {
    const id = `pf-${p}-${b.id}-${k}`;
    karten += `<span class="karte pflicht b-${b.id}" data-karte="${id}" style="--dreh:${drehung(id)}deg; z-index:${pflicht - k + 1}" title="Pflichtkarte: ${b.id === 'arbeit' ? 'Arbeit und Lernen' : 'Haushalt'}" role="img" aria-label="Pflichtkarte ${b.id === 'arbeit' ? 'Arbeit und Lernen' : 'Haushalt'}">${karteInnen(b.id)}${SCHILD}</span>`;
  }
  L.frei[p].forEach((x, i) => {
    if (x !== b.id) return;
    const waehlbar = umlegen && kandidaten.includes(i);
    const aus = L.stufe === 'verteilen' ? false : !waehlbar;
    karten += karteKnopf(L, p, i, x, { waehlbar, aus });
  });
  const n = pflicht + zahlInPhase(L.frei, p, b.id);
  const zeit = zeitText(kartenImBereich(L.frei, p, b.id) * minutenProKarte(p));
  const ablegbar = L.stufe === 'verteilen';
  const istZiel = ziel === b.id;
  return `<div class="ablage b-${b.id}${istZiel ? ' ist-ziel' : ''}${ablegbar && (auswahl || handKarten(L)) ? ' bereit' : ''}" data-ablage="${b.id}">
    <button type="button" class="ablage-kopf" data-aktion="ablegen" data-bereich="${b.id}" data-fokus="ablage-${b.id}" ${ablegbar ? '' : 'disabled'}
      aria-label="${esc(b.name)}, ${n} ${n === 1 ? 'Karte' : 'Karten'}, ${zeit}${ablegbar ? '. Hier ablegen' : ''}">
      ${badge(b.id)}<span class="ablage-name"><span class="lang">${esc(b.name)}</span><span class="kurz">${esc(b.kurz)}</span></span>
    </button>
    <div class="reihe" style="--n:${Math.max(n, 1)}">${karten || '<span class="platzhalter" aria-hidden="true"></span>'}</div>
    <p class="ablage-zeit">${zeit}</p>
  </div>`;
}

function ereignisKarte(L) {
  const p = L.phase;
  const o = L.offen;
  const e = EREIGNISSE[o.id];
  const nr = L.ereignisse[p].length + 1;
  const max = maxEreignisse(L, p);
  const zielName = BEREICH[e.ziel].kurz;
  let inhalt;
  if (!o.wahl) {
    const rw = rueckenwind(L, o.id);
    const optionen = [
      `<button type="button" class="antwort" data-aktion="wahl" data-wert="umlegen" data-fokus="wahl-umlegen"><span class="antwort-titel">${icon('tausch')}Umlegen</span><span class="antwort-sub">Mehr Zeit für ${esc(zielName)}. Dafür wandert eine freie Karte aus einem anderen Bereich dorthin.</span></button>`,
      `<button type="button" class="antwort" data-aktion="wahl" data-wert="bleiben" data-fokus="wahl-bleiben"><span class="antwort-titel">${icon('anker')}Bleiben</span><span class="antwort-sub">Nichts ändert sich an deinen Karten.</span></button>`,
    ];
    if (rw.gibt) {
      optionen.push(rw.frei
        ? `<button type="button" class="antwort rw" data-aktion="wahl" data-wert="rueckenwind" data-fokus="wahl-rw"><span class="antwort-titel">${icon('wind')}Rückenwind</span><span class="antwort-sub">Frühere Zeit bei ${esc(BEREICH[rw.bereich].kurz)} zahlt sich aus. Keine Karte geht verloren.</span></button>`
        : `<button type="button" class="antwort rw" disabled aria-describedby="rw-grund"><span class="antwort-titel">${icon('wind')}Rückenwind</span><span class="antwort-sub" id="rw-grund">Dafür hätten früher zwei Karten bei ${esc(BEREICH[rw.bereich].kurz)} liegen müssen. Bisher: ${rw.n}.</span></button>`);
    }
    const schon = zahlInPhase(L.frei, p, e.ziel);
    const stand = schon === 0
      ? `Bei ${esc(zielName)} liegt in dieser Phase noch keine freie Karte.`
      : `Bei ${esc(zielName)} ${schon === 1 ? 'liegt' : 'liegen'} in dieser Phase schon <strong>${schon} freie ${schon === 1 ? 'Karte' : 'Karten'}</strong>.`;
    inhalt = `<p class="ereignis-stand">${badge(e.ziel, 12)}<span>${stand}</span></p><div class="antworten">${optionen.join('')}</div>`;
  } else if (o.wahl === 'umlegen' && !o.fertig) {
    inhalt = `<p class="auftrag-zeile">${icon('tausch')}<span>Tippe eine hervorgehobene Karte an. Sie wandert zu ${esc(zielName)}.</span></p>
      <div class="knopf-reihe">${knopf('Andere Antwort wählen', 'wahl-zurueck', { ic: 'zurueck', art: 'zweit klein' })}</div>`;
  } else {
    const text = o.wahl === 'umlegen' ? e.umlegen : o.wahl === 'bleiben' ? e.bleiben : e.rw.text;
    const weiter = L.ereignisse[p].length + 1 < max && ziehbar({ ...L, gezogen: L.gezogen }, p).length ? 'Nächstes Ereignis' : 'Weiter';
    inhalt = `<p class="folge"><span class="folge-art">${o.wahl === 'umlegen' ? 'Umgelegt' : o.wahl === 'bleiben' ? 'Geblieben' : 'Rückenwind'}</span>${esc(text)}</p>
      <div class="knopf-reihe">${knopf(weiter, 'ereignis-weiter', { art: 'primaer', ic2: 'pfeil' })}</div>`;
  }
  return `<article class="ereignis papier" aria-labelledby="ereignis-titel">
    <p class="ereignis-meta">Ereignis ${nr} von ${max}<span class="trenner"></span><span class="meta-ziel">wirbt für ${badge(e.ziel, 12)}<span>${esc(BEREICH[e.ziel].name)}</span></span></p>
    <h2 class="ereignis-titel" id="ereignis-titel" tabindex="-1">${esc(e.titel)}</h2>
    <p class="ereignis-text">${esc(e.text)}</p>
    ${inhalt}
  </article>`;
}

function phaseAnsicht(L) {
  const p = L.phase;
  const ph = PHASEN[p];
  const hand = handKarten(L);
  let oben = '';
  if (L.stufe === 'verteilen') {
    const handIdx = L.frei[p].map((b, i) => (b === null ? i : -1)).filter((i) => i >= 0);
    const handKarte = handIdx.map((i) => karteKnopf(L, p, i, null, { imHand: true })).join('');
    const zurueck = auswahl && L.frei[p][auswahl.i] !== null;
    oben = `<div class="hand${zurueck ? ' zurueck-moeglich' : ''}" data-ablage="hand">
      <div class="hand-kopf">
        <h2 class="hand-titel">${dir('Deine freien Karten', 'Noas freie Karten')}</h2>
        <p class="hand-zahl">${hand ? `Noch <span class="zahl">${hand}</span> von ${ph.frei}` : 'Alle freien Karten liegen'}</p>
      </div>
      <div class="hand-reihe">${handKarte}${zurueck ? `<button type="button" class="zur-hand" data-aktion="zur-hand" data-fokus="zur-hand">${icon('zurueck')}<span>Zurück in die Hand</span></button>` : ''}${!hand && !zurueck ? '<p class="hand-leer">Du kannst Karten noch umlegen: Karte antippen, dann einen Bereich.</p>' : ''}</div>
      ${hand && !auswahl ? '<p class="hand-tipp">Karte antippen, dann einen Bereich antippen. Ziehen geht auch.</p>' : ''}
    </div>`;
  } else if (L.stufe === 'ereignis' && L.offen) {
    oben = ereignisKarte(L);
  } else {
    const naechste = p < PHASEN.length - 1 ? `Weiter zur Phase ${PHASEN[p + 1].name}` : 'Zum 80. Geburtstag';
    oben = `<article class="papier abschluss">
      <h2 class="ereignis-titel" tabindex="-1">${ph.von} bis ${ph.bis}: Diese Jahre sind gelebt</h2>
      <p class="ereignis-text">Vergangene Jahre lassen sich nicht mehr ändern. Die Karten dieser Phase werden festgelegt.</p>
      <div class="knopf-reihe">${knopf(naechste, 'phase-abschliessen', { art: 'primaer', ic: 'schloss' })}</div>
    </article>`;
  }
  const unten = L.stufe === 'verteilen'
    ? `<div class="leiste-unten">
        <p class="zaehler">${hand ? `Lege erst alle freien Karten. Noch ${hand}.` : 'Alle Karten liegen. Bereit für die nächsten Jahre?'}</p>
        <div class="knopf-reihe">
          ${S.allesFrei() && hand ? knopf('Zufällig legen', 'zufaellig', { ic: 'zufall' }) : ''}
          ${knopf('So lebe ich', 'so-lebe-ich', { art: 'primaer', ic2: 'pfeil', aus: hand > 0 })}
        </div>
      </div>`
    : '';
  const phBild = ['aufbruch', 'aufbau', 'mitte', 'ernte'][p];
  return `
  <section class="spielflaeche" data-ansicht="phase-${p}">
    <div class="spiel-haupt">
      <header class="phase-kopf">
        ${bild(phBild, 'phase-bild')}
        <div>
          <p class="ueberzeile">Phase ${ph.nr} von 4 · ${ph.von} bis ${ph.bis} Jahre</p>
          <h1 class="titel" tabindex="-1">${ph.name}</h1>
          <p class="phase-text">${esc(ph.text)}</p>
          <p class="phase-fakt">${icon('uhr')}<span>Eine Karte bedeutet hier <strong>${zeitText(minutenProKarte(p))}</strong>.</span></p>
        </div>
      </header>
      <div class="tisch" data-licht="${ph.licht}">
        ${oben}
        <div class="ablagen">${BEREICHE.map((b) => ablage(L, b)).join('')}</div>
      </div>
      ${unten}
    </div>
    ${seitenleiste(L)}
  </section>`;
}

// ---------- Der 80. Geburtstag

function urteilBlock(u, vorher = null) {
  const wechsel = vorher && vorher.art !== u.art
    ? `<span class="urteil-wechsel">vorher: ${esc(vorher.label)}</span>` : '';
  const pips = u.proPhase.map((x, p) => `<span class="pip${x ? ' voll' : ''}" title="${PHASEN[p].name}: ${x}">${x || ''}</span>`).join('');
  return `<li class="urteil u-${u.art}">
    ${badge(u.bereich)}
    <div class="urteil-inhalt">
      <p class="urteil-satz">„${esc(BEREICH[u.bereich].leitsatz)}“</p>
      <p class="urteil-label"><span class="marke">${esc(u.label)}</span>${wechsel}</p>
      <p class="urteil-text">${esc(u.text)}</p>
    </div>
    <div class="pips" aria-label="Freie Karten je Phase: ${u.proPhase.join(', ')}">${pips}</div>
  </li>`;
}

function gaesteBlock(frei, leitsaetze) {
  return `<div class="gaeste">${gaeste(frei, leitsaetze).map((g) => `
    <blockquote class="gast papier">
      <p class="gast-zitat">„${esc(g.text)}“</p>
      <footer class="gast-fuss">${badge(g.bereich, 12)}<span>Ein Gast über ${esc(BEREICH[g.bereich].name)} · ${g.n} ${g.n === 1 ? 'freie Karte' : 'freie Karten'}</span></footer>
    </blockquote>`).join('')}</div>`;
}

function tauschFlaeche(L) {
  const t = L.tausch;
  const rest = TAUSCH_MAX - t.zuege.length;
  const bloecke = PHASEN.map((ph, p) => {
    const zeilen = BEREICHE.map((b) => {
      const chips = t.frei[p].map((x, i) => {
        if (x !== b.id) return '';
        const id = `${p}-${i}`;
        const gewaehlt = auswahl && auswahl.p === p && auswahl.i === i;
        const getauscht = L.frei[p][i] !== x;
        return `<button type="button" class="mini b-${x}${gewaehlt ? ' gewaehlt' : ''}${getauscht ? ' getauscht' : ''}" data-aktion="tausch-karte" data-p="${p}" data-i="${i}" data-karte="t${id}" data-fokus="t-${id}" ${rest || gewaehlt ? 'data-ziehbar' : 'disabled'} aria-pressed="${gewaehlt}" aria-label="Freie Karte bei ${esc(b.name)}, ${ph.name}">${icon(x, 12)}</button>`;
      }).join('');
      const zielMoeglich = auswahl && auswahl.p === p && t.frei[p][auswahl.i] !== b.id;
      return `<div class="tausch-zeile${zielMoeglich ? ' bereit' : ''}" data-tausch-ziel data-p="${p}" data-bereich="${b.id}">
        <button type="button" class="tausch-ziel" data-aktion="tausch-ziel" data-p="${p}" data-bereich="${b.id}" data-fokus="tz-${p}-${b.id}" ${zielMoeglich ? '' : 'disabled'} aria-label="${esc(b.name)} in ${ph.name}${zielMoeglich ? ': hierher legen' : ''}">${badge(b.id, 12)}<span>${esc(b.kurz)}</span></button>
        <div class="tausch-chips">${chips}</div>
      </div>`;
    }).join('');
    return `<div class="tausch-block${auswahl && auswahl.p !== p ? ' gesperrt' : ''}"><h3 class="tausch-kopf">${ph.name}<span>${ph.von}–${ph.bis}</span></h3>${zeilen}</div>`;
  }).join('');
  return `
    <p class="zaehler">${rest ? `Noch <span class="zahl">${rest}</span> von ${TAUSCH_MAX} Karten. Karte antippen, dann einen anderen Bereich derselben Phase.` : 'Alle drei Karten sind getauscht.'}</p>
    <div class="tisch" data-licht="abend"><div class="tausch-bloecke">${bloecke}</div></div>
    <div class="knopf-reihe">
      ${knopf('Tauschrunde beenden', 'tausch-fertig', { art: 'primaer', ic: 'haken' })}
      ${t.zuege.length ? knopf('Letzten Tausch zurücknehmen', 'tausch-zurueck', { ic: 'zurueck' }) : ''}
    </div>`;
}

function geburtstagAnsicht(L) {
  const s = S.get();
  if (s.aktiv > 0) return zweitesLebenRueckblick(L);
  const titel = dir('Dein 80. Geburtstag', 'Noas 80. Geburtstag');
  const teile = [];
  teile.push(`
    <section class="teil">
      <h2 class="teil-titel"><span class="teil-nr">1</span>${dir('Dein Lebensbild', 'Noas Lebensbild')}</h2>
      <p>Alle 36 Karten von 15 bis 79. Pflichtkarten tragen ein Schloss. Welche Farbe verschwindet wann?</p>
      <div class="tisch" data-licht="abend">${lebensbild(L.frei)}</div>
      ${legende()}
    </section>`);
  if (L.rb >= 1) {
    teile.push(`
    <section class="teil">
      <h2 class="teil-titel"><span class="teil-nr">2</span>Leitsätze und Wirklichkeit</h2>
      <p>Für jeden Leitsatz zählen nur die freien Karten. Es gibt keine Punkte, keine Note und keine Rangliste.</p>
      <ul class="urteile">${L.leitsaetze.map((b) => urteilBlock(bewerte(L.frei, b))).join('')}</ul>
    </section>`);
  }
  if (L.rb >= 2) {
    teile.push(`
    <section class="teil">
      <h2 class="teil-titel"><span class="teil-nr">3</span>Zwei Gäste erzählen</h2>
      <p>Ein Gast spricht über den Bereich mit den meisten freien Karten, einer über den mit den wenigsten.</p>
      ${gaesteBlock(L.frei, L.leitsaetze)}
    </section>`);
  }
  if (L.rb >= 3 && L.tausch) {
    const fertig = L.tausch.fertig;
    teile.push(`
    <section class="teil">
      <h2 class="teil-titel"><span class="teil-nr">4</span>Die Tauschrunde</h2>
      <p>Du darfst bis zu drei freie Karten umlegen, jeweils innerhalb ihrer Phase. Danach rechnet das Spiel die Leitsätze neu.</p>
      ${fertig ? tauschErgebnis(L) : tauschFlaeche(L)}
    </section>`);
  }
  let weiter = '';
  const schritte = ['Weiter: Leitsätze und Wirklichkeit', 'Weiter: Zwei Gäste erzählen', 'Weiter: Die Tauschrunde'];
  if (L.rb < 3) weiter = `<div class="knopf-reihe weiter-reihe">${knopf(schritte[L.rb], 'rb-weiter', { art: 'primaer', ic2: 'pfeil' })}</div>`;
  return `
  <section class="seite rueckblick" data-ansicht="geburtstag">
    <div class="seiten-kopf geburtstag-kopf">
      ${bild('fest', 'fest-bild')}
      <p class="ueberzeile">${icon('kuchen')}<span>Rückblick in vier Teilen</span></p>
      <h1 class="titel-gross" tabindex="-1">${titel}</h1>
      <p class="lead">${dir('Alle Karten liegen. Die Gäste sind da, die Kerzen brennen. Zeit, auf dein Leben zu schauen.', 'Alle Karten liegen. Die Gäste sind da, die Kerzen brennen. Zeit, auf Noas Leben zu schauen.')}</p>
    </div>
    ${teile.join('')}
    ${weiter}
  </section>`;
}

function tauschErgebnis(L) {
  const t = L.tausch;
  const vorher = L.leitsaetze.map((b) => bewerte(L.frei, b));
  const nachher = L.leitsaetze.map((b) => bewerte(t.frei, b));
  const zuege = t.zuege.length
    ? `<ul class="zuege">${t.zuege.map((z) => `<li>${badge(z.von, 12)}<span>${esc(BEREICH[z.von].kurz)}</span>${icon('pfeil', 14, 'gedimmt')}${badge(z.nach, 12)}<span>${esc(BEREICH[z.nach].kurz)}</span><span class="zuege-phase">in ${PHASEN[z.p].name}</span></li>`).join('')}</ul>`
    : '<p class="klein-text">Du hast keine Karte getauscht.</p>';
  return `
    ${zuege}
    <div class="vorher-nachher">
      <div class="tisch" data-licht="abend">${lebensbild(L.frei, { titel: 'Vorher', klein: true })}</div>
      <div class="tisch" data-licht="abend">${lebensbild(t.frei, { titel: 'Nachher', klein: true, markiert: L.frei })}</div>
    </div>
    <ul class="urteile">${nachher.map((u, k) => urteilBlock(u, vorher[k])).join('')}</ul>
    <div class="schluss">
      <p class="schluss-text">${esc(SCHLUSS)}</p>
      <figure class="seneca"><blockquote>${esc(SENECA)}</blockquote><figcaption>Seneca, römischer Philosoph, sinngemäß</figcaption></figure>
    </div>
    ${heftKarte()}
    <div class="knopf-reihe abschluss-reihe">
      ${knopf('Zweites Leben spielen', 'zweites-leben', { art: 'primaer', ic: 'plus' })}
      ${knopf('Spiel beenden', 'beenden', { ic: 'muell' })}
    </div>
    ${beendenBestaetigung()}`;
}

function heftKarte() {
  return `<div class="heft papier">
    <p class="heft-kopf">${icon('heft', 18)}<span>Ins Ethikheft</span></p>
    <p>Schreib diesen Satz von Hand ab und ergänze ihn:</p>
    <p class="heft-satz">${HEFT.map(esc).join('<br>')}</p>
  </div>`;
}

function beendenBestaetigung() {
  if (bestaetigen !== 'beenden') return '';
  return `<div class="bestaetigung" role="alert"><p>Dein Spielstand wird von diesem Gerät gelöscht. Das ist gut, wenn sich mehrere ein Gerät teilen.</p>
    <div class="knopf-reihe">${knopf('Spielstand löschen', 'beenden-ja', { art: 'primaer', ic: 'muell' })}${knopf('Abbrechen', 'abbrechen')}</div></div>`;
}

function zweitesLebenRueckblick(L) {
  const s = S.get();
  const erstes = s.leben[0];
  const auftrag = AUFTRAEGE.find((a) => a.id === L.auftrag);
  const erg = auftragErfuellt(L);
  let ergText = '';
  if (L.auftrag === 'fremde') ergText = `${erg.getragen} von 3 fremden Leitsätzen haben dieses Leben getragen.`;
  if (L.auftrag === 'alles') {
    ergText = `${erg.getragen} von 3 Leitsätzen haben dieses Leben getragen.`;
    ergText += erg.leer.length ? ` Leer ausgegangen: ${erg.leer.map((b) => BEREICH[b].kurz).join(', ')}.` : ' Kein Bereich ist ganz leer ausgegangen.';
  }
  if (L.auftrag === 'rueckenwind') ergText = erg.erfuellt ? 'Du hast Rückenwind genutzt.' : 'Rückenwind kam in diesem Leben nicht zum Zug.';
  return `
  <section class="seite rueckblick" data-ansicht="zweites">
    <div class="seiten-kopf">
      <p class="ueberzeile">${icon('kuchen')}<span>Zusatzaufgabe: ${esc(auftrag?.titel || '')}</span></p>
      <h1 class="titel-gross" tabindex="-1">Zwei Leben nebeneinander</h1>
      <p class="lead">${esc(auftrag?.text || '')}</p>
    </div>
    <section class="teil">
      <div class="auftrag-ergebnis ${erg.erfuellt ? 'erfuellt' : 'offen'}">${icon(erg.erfuellt ? 'haken' : 'info', 18)}<p><strong>${erg.erfuellt ? 'Auftrag erfüllt' : 'Auftrag nicht ganz erfüllt'}</strong> ${esc(ergText)}</p></div>
      <div class="vorher-nachher">
        <div class="tisch" data-licht="abend">${lebensbild(erstes.frei, { titel: 'Erstes Leben', klein: true })}</div>
        <div class="tisch" data-licht="abend">${lebensbild(L.frei, { titel: 'Zweites Leben', klein: true })}</div>
      </div>
      ${legende()}
    </section>
    <section class="teil">
      <h2 class="teil-titel">Leitsätze im zweiten Leben</h2>
      <ul class="urteile">${L.leitsaetze.map((b) => urteilBlock(bewerte(L.frei, b))).join('')}</ul>
    </section>
    <section class="teil">
      <h2 class="teil-titel">Zwei Gäste erzählen</h2>
      ${gaesteBlock(L.frei, L.leitsaetze)}
    </section>
    <div class="schluss"><p class="schluss-text">${esc(LEITFRAGE)}</p></div>
    <div class="knopf-reihe abschluss-reihe">${knopf('Spiel beenden', 'beenden', { art: 'primaer', ic: 'muell' })}</div>
    ${beendenBestaetigung()}
  </section>`;
}

// ---------- Kopfleiste

function kopfleiste() {
  const s = S.get();
  const L = S.leben();
  let stand = '';
  let zahlHtml = '';
  if (ansicht !== 'start' && s.schritt === 'leben' && L) {
    stand = L.phase < PHASEN.length ? `Phase ${L.phase + 1} · ${PHASEN[L.phase].name}` : (s.aktiv ? 'Zweites Leben' : '80. Geburtstag');
    const n = gelegtGesamt(L.frei);
    zahlHtml = `${icon('karten')}<span class="zahl">${n}</span><span class="von"> von 24</span>`;
    totals.setAttribute('aria-label', `${n} von 24 freien Karten gelegt`);
  }
  nav.innerHTML = stand ? `<span class="nav-stand">${esc(stand)}</span>` : '';
  totals.innerHTML = zahlHtml;
  if (S.istVorschau()) nav.innerHTML = '<span class="nav-stand vorschau">Beispielleben</span>';
}

// ---------- Zeichnen

function ansichtWaehlen() {
  const s = S.get();
  if (ansicht === 'start' || s.schritt === 'start') return startAnsicht();
  if (s.schritt === 'stapel') return stapelAnsicht();
  if (s.schritt === 'leitsaetze') return leitsaetzeAnsicht();
  if (s.schritt === 'auftrag') return auftragAnsicht();
  const L = S.leben();
  if (!L) return startAnsicht();
  return L.phase < PHASEN.length ? phaseAnsicht(L) : geburtstagAnsicht(L);
}

function lage(el) {
  const ort = el.closest('[data-ablage], .tausch-zeile');
  const key = ort ? (ort.dataset.ablage || `${ort.dataset.p}-${ort.dataset.bereich}`) : '';
  return { r: el.getBoundingClientRect(), o: ort ? ort.getBoundingClientRect() : { left: 0, top: 0 }, ort: key };
}

function render({ fokus = null } = {}) {
  // Positionen der Karten merken, damit sie nach dem Neuzeichnen weich an ihren Platz gleiten
  // Karten, die im selben Bereich bleiben, bewegen sich nur, wenn sich ihr Platz im Bereich ändert,
  // nicht wenn der ganze Tisch verrutscht (etwa wenn ein Ereignis erscheint).
  const vorher = new Map();
  app.querySelectorAll('[data-karte]').forEach((el) => vorher.set(el.dataset.karte, lage(el)));
  const aktiv = fokus || document.activeElement?.dataset?.fokus || null;

  let html = ansichtWaehlen();
  if (S.istVorschau()) {
    html = `<div class="vorschau-band"><span>${icon('auge')}Beispielleben für Lehrkräfte. Nichts davon wird gespeichert.</span>${knopf('Vorschau beenden', 'vorschau-ende', { art: 'zweit klein', ic: 'x' })}</div>${html}`;
  }
  app.innerHTML = html;
  kopfleiste();

  const neu = app.querySelector('[data-ansicht]')?.dataset.ansicht || '';
  if (neu !== letzteAnsicht) {
    letzteAnsicht = neu;
    window.scrollTo({ top: 0 });
    app.querySelector('h1')?.focus({ preventScroll: true });
  } else if (aktiv) {
    const el = app.querySelector(`[data-fokus="${CSS.escape(aktiv)}"]`);
    if (el && !el.disabled) el.focus({ preventScroll: true });
  }

  if (!ruhig.matches) {
    app.querySelectorAll('[data-karte]').forEach((el) => {
      const alt = vorher.get(el.dataset.karte);
      if (!alt) return;
      const neu = lage(el);
      const gleich = alt.ort && alt.ort === neu.ort;
      const dx = gleich ? (alt.r.left - alt.o.left) - (neu.r.left - neu.o.left) : alt.r.left - neu.r.left;
      const dy = gleich ? (alt.r.top - alt.o.top) - (neu.r.top - neu.o.top) : alt.r.top - neu.r.top;
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
      el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'translate(0, 0)' }], { duration: 360, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
    });
  }
}

// ---------- Spielzüge

function naechstesEreignis(L) {
  const p = L.phase;
  if (L.ereignisse[p].length >= maxEreignisse(L, p)) {
    L.stufe = 'abschluss';
    L.offen = null;
    return;
  }
  const pool = ziehbar(L, p);
  if (!pool.length) {
    L.stufe = 'abschluss';
    L.offen = null;
    return;
  }
  const id = pool[Math.floor(Math.random() * pool.length)];
  L.gezogen[p].push(id);
  L.offen = { id, wahl: null, karte: null, von: null, fertig: false };
  ansage(`Ereignis: ${EREIGNISSE[id].titel}. ${EREIGNISSE[id].text}`);
}

function legen(L, p, i, bereich) {
  const vorher = L.frei[p][i];
  if (vorher === bereich) return;
  L.frei[p][i] = bereich;
  auswahl = null;
  speichern();
  if (bereich) {
    const zeit = zeitText(kartenImBereich(L.frei, p, bereich) * minutenProKarte(p));
    ansage(`Karte bei ${BEREICH[bereich].name}. Jetzt ${zeit}.`);
  } else {
    ansage('Karte zurück in der Hand.');
  }
}

function umlegenMit(L, i) {
  const o = L.offen;
  const p = L.phase;
  if (!o || o.wahl !== 'umlegen' || o.fertig || !umlegbar(L, o.id).includes(i)) return;
  const ziel = EREIGNISSE[o.id].ziel;
  o.von = L.frei[p][i];
  o.karte = i;
  L.frei[p][i] = ziel;
  o.fertig = true;
  speichern();
  ansage(`Karte von ${BEREICH[o.von].name} zu ${BEREICH[ziel].name} umgelegt.`);
}

function phaseAbschliessen(L) {
  const s = S.get();
  L.phase += 1;
  L.stufe = 'verteilen';
  L.offen = null;
  auswahl = null;
  // Langsamer Verlauf: In Phase 4 kommt nur ein Ereignis
  if (L.phase === PHASEN.length - 1) {
    L.maxLetzte = L.start && Date.now() - L.start > LANGSAM_MINUTEN * 60 * 1000 ? 1 : 2;
  }
  if (L.phase >= PHASEN.length && s.aktiv === 0) {
    S.speichern();
    S.erstesLebenFertig();
  }
  speichern();
}

function beispielLeben() {
  const L = neuesLeben(['freunde', 'traeume', 'gesundheit']);
  L.frei = [
    ['freunde', 'musse', 'traeume'],
    ['arbeit', 'freunde', 'familie', 'traeume', 'musse'],
    ['freunde', 'familie', 'familie', 'freunde', 'musse', 'engagement', 'traeume'],
    ['freunde', 'traeume', 'gesundheit', 'engagement', 'musse', 'musse', 'familie', 'familie', 'engagement'],
  ];
  L.phase = PHASEN.length;
  L.stufe = 'abschluss';
  L.start = Date.now();
  return { v: 1, modus: 'selbst', schritt: 'leben', stapel: 0, gewohnheit: 3, leben: [L], aktiv: 0 };
}

function zufaelligLegen(L) {
  const p = L.phase;
  L.frei[p] = L.frei[p].map((b) => b || BEREICHE[Math.floor(Math.random() * BEREICHE.length)].id);
  auswahl = null;
  speichern();
}

// Eine Karte wurde auf einen Bereich gezogen oder ein Bereich angetippt
function ablegenAuf(bereich) {
  const L = S.leben();
  if (!L || L.stufe !== 'verteilen') return;
  const p = L.phase;
  if (auswahl && auswahl.p === p) {
    legen(L, p, auswahl.i, bereich);
  } else {
    const i = L.frei[p].indexOf(null);
    if (i >= 0) legen(L, p, i, bereich);
    else ansage('Wähle zuerst eine Karte aus, die du umlegen möchtest.');
  }
}

function tauschAuf(p, bereich) {
  const L = S.leben();
  if (!L?.tausch || !auswahl || auswahl.p !== p) return;
  if (tauschen(L, p, auswahl.i, bereich, TAUSCH_MAX)) {
    ansage(`Getauscht: jetzt bei ${BEREICH[bereich].name}. Noch ${TAUSCH_MAX - L.tausch.zuege.length}.`);
    auswahl = null;
    speichern();
  }
}

const AKTIONEN = {
  start() { ansicht = 'start'; bestaetigen = null; },
  modus(d) {
    const s = S.get();
    s.modus = d.wert;
    s.schritt = 'stapel';
    s.stapel = 0;
    ansicht = null;
    speichern();
  },
  'weiter-spielen'() { ansicht = null; bestaetigen = null; },
  neu() { bestaetigen = 'neu'; },
  'neu-ja'() { S.loeschen(); ansicht = null; bestaetigen = null; auswahl = null; leitsatzWahl = []; },
  abbrechen() { bestaetigen = null; },
  'stapel-weiter'() { S.get().stapel += 1; speichern(); },
  'stapel-zurueck'() { const s = S.get(); s.stapel = Math.max(0, s.stapel - 1); speichern(); },
  'zu-leitsaetzen'() { const s = S.get(); s.schritt = 'leitsaetze'; leitsatzWahl = []; hinweis = ''; speichern(); },
  leitsatz(d) {
    const b = d.bereich;
    hinweis = '';
    if (leitsatzWahl.includes(b)) leitsatzWahl = leitsatzWahl.filter((x) => x !== b);
    else if (leitsatzWahl.length < 3) leitsatzWahl.push(b);
    else hinweis = 'Nimm erst einen anderen zurück.';
    if (!hinweis) ansage(`${leitsatzWahl.length} von 3 gewählt.`);
  },
  'leitsaetze-fertig'() {
    if (leitsatzWahl.length !== 3) return;
    const reihe = BEREICHE.map((b) => b.id).filter((id) => leitsatzWahl.includes(id));
    S.lebenBeginnen(reihe);
    S.leben().start = Date.now();
    speichern();
  },
  karte(d) {
    const L = S.leben();
    const p = Number(d.p);
    const i = Number(d.i);
    if (!L || p !== L.phase) return;
    if (L.stufe === 'ereignis') { umlegenMit(L, i); return; }
    if (L.stufe !== 'verteilen') return;
    auswahl = auswahl && auswahl.p === p && auswahl.i === i ? null : { p, i };
    if (auswahl) ansage(L.frei[p][i] ? 'Karte gewählt. Tippe einen anderen Bereich an oder lege sie zurück in die Hand.' : 'Karte gewählt. Tippe jetzt einen Bereich an.');
  },
  ablegen(d) { ablegenAuf(d.bereich); },
  'zur-hand'() {
    const L = S.leben();
    if (L && auswahl && L.stufe === 'verteilen') legen(L, auswahl.p, auswahl.i, null);
  },
  zufaellig() { const L = S.leben(); if (L && S.allesFrei()) zufaelligLegen(L); },
  'so-lebe-ich'() {
    const L = S.leben();
    if (!L || handKarten(L) > 0) return;
    L.stufe = 'ereignis';
    auswahl = null;
    naechstesEreignis(L);
    speichern();
  },
  wahl(d) {
    const L = S.leben();
    const o = L?.offen;
    if (!o || o.wahl) return;
    if (d.wert === 'rueckenwind' && !rueckenwind(L, o.id).frei) return;
    o.wahl = d.wert;
    o.fertig = d.wert !== 'umlegen';
    speichern();
    if (d.wert === 'umlegen') ansage('Tippe eine hervorgehobene Karte an.');
  },
  'wahl-zurueck'() { const o = S.leben()?.offen; if (o && !o.fertig) { o.wahl = null; speichern(); } },
  'ereignis-weiter'() {
    const L = S.leben();
    const o = L?.offen;
    if (!o || !o.fertig) return;
    L.ereignisse[L.phase].push({ id: o.id, wahl: o.wahl, karte: o.karte, von: o.von });
    L.offen = null;
    naechstesEreignis(L);
    speichern();
  },
  'phase-abschliessen'() { const L = S.leben(); if (L && L.stufe === 'abschluss') phaseAbschliessen(L); },
  'rb-weiter'() {
    const L = S.leben();
    if (!L) return;
    L.rb = Math.min(3, L.rb + 1);
    if (L.rb === 3 && !L.tausch) tauschStarten(L);
    speichern();
    requestAnimationFrame(() => {
      const teile = app.querySelectorAll('.teil');
      const letzt = teile[teile.length - 1];
      letzt?.scrollIntoView({ behavior: ruhig.matches ? 'auto' : 'smooth', block: 'start' });
      letzt?.querySelector('h2')?.setAttribute('tabindex', '-1');
      letzt?.querySelector('h2')?.focus({ preventScroll: true });
    });
  },
  'tausch-karte'(d) {
    const p = Number(d.p);
    const i = Number(d.i);
    auswahl = auswahl && auswahl.p === p && auswahl.i === i ? null : { p, i };
    if (auswahl) ansage(`Karte gewählt. Tippe einen anderen Bereich in ${PHASEN[p].name} an.`);
  },
  'tausch-ziel'(d) { tauschAuf(Number(d.p), d.bereich); },
  'tausch-zurueck'() { const L = S.leben(); if (L) { tauschZurueck(L); auswahl = null; speichern(); } },
  'tausch-fertig'() {
    const L = S.leben();
    if (!L?.tausch) return;
    L.tausch.fertig = true;
    L.rb = 4;
    L.fertig = true;
    auswahl = null;
    speichern();
  },
  'zweites-leben'() { const s = S.get(); s.schritt = 'auftrag'; bestaetigen = null; speichern(); },
  'auftrag-zurueck'() { const s = S.get(); s.schritt = 'leben'; s.aktiv = 0; speichern(); },
  auftrag(d) {
    const s = S.get();
    const eigene = s.leben[0].leitsaetze;
    const leit = d.wert === 'fremde' ? fremdeLeitsaetze(eigene) : eigene;
    s.leben = s.leben.slice(0, 1);
    S.lebenBeginnen(leit, d.wert);
    S.leben().start = Date.now();
    speichern();
  },
  beenden() { bestaetigen = 'beenden'; },
  'beenden-ja'() {
    S.loeschen();
    bestaetigen = null;
    ansicht = null;
    auswahl = null;
    leitsatzWahl = [];
    ansage('Der Spielstand ist gelöscht.');
  },
  beispiel() { S.vorschauSetzen(beispielLeben()); ansicht = null; auswahl = null; },
  'vorschau-ende'() { S.vorschauBeenden(); ansicht = null; auswahl = null; bestaetigen = null; },
};

// ---------- Eingaben

let gezogenGerade = false;

app.addEventListener('click', (e) => {
  if (gezogenGerade) { e.preventDefault(); return; }
  const el = e.target.closest('[data-aktion]');
  if (el && !el.disabled && app.contains(el)) {
    const fn = AKTIONEN[el.dataset.aktion];
    if (fn) {
      const fokus = el.dataset.fokus;
      fn(el.dataset);
      render({ fokus });
    }
    return;
  }
  // Klick auf die freie Fläche eines Bereichs wirkt wie der Kopf des Bereichs
  const ab = e.target.closest('.ablage[data-ablage]');
  if (ab && S.leben()?.stufe === 'verteilen' && !e.target.closest('.karte')) {
    ablegenAuf(ab.dataset.ablage);
    render({ fokus: `ablage-${ab.dataset.ablage}` });
    return;
  }
  const tz = e.target.closest('.tausch-zeile.bereit');
  if (tz && !e.target.closest('.mini')) {
    tauschAuf(Number(tz.dataset.p), tz.dataset.bereich);
    render();
    return;
  }
  const hand = e.target.closest('.hand.zurueck-moeglich');
  if (hand && !e.target.closest('.karte')) {
    AKTIONEN['zur-hand']();
    render();
  }
});

document.querySelector('.topbar .brand')?.addEventListener('click', (e) => {
  e.preventDefault();
  AKTIONEN.start();
  render();
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && auswahl) {
    auswahl = null;
    render();
  }
});

// Gewohnheits-Regler: nur Zahlen und Karten aktualisieren, damit das Ziehen flüssig bleibt
app.addEventListener('input', (e) => {
  if (e.target.id !== 'gewohnheit') return;
  const h = Number(e.target.value);
  const g = gewohnheitText(h);
  S.get().gewohnheit = h;
  document.getElementById('gewohnheit-wert').textContent = fmt(h);
  document.getElementById('gewohnheit-zahl').textContent = fmt(g.k);
  document.getElementById('gewohnheit-satz').textContent = g.satz;
  document.getElementById('gewohnheit-karten').innerHTML = gewohnheitKarten(h);
});
app.addEventListener('change', (e) => { if (e.target.id === 'gewohnheit') speichern(); });

// Ziehen und Ablegen: mit Maus und Stift überall, am Touchscreen aus der Hand und in der Tauschrunde.
// Antippen und dann das Ziel antippen geht immer.
let zug = null;

app.addEventListener('pointerdown', (e) => {
  const el = e.target.closest('[data-ziehbar]');
  if (!el || e.button !== 0) return;
  const touch = e.pointerType === 'touch';
  if (touch && !el.classList.contains('in-hand') && !el.classList.contains('mini')) return;
  zug = { el, x: e.clientX, y: e.clientY, aktiv: false, geist: null, ziel: null, id: e.pointerId };
});

function zielUnter(x, y) {
  const unter = document.elementFromPoint(x, y);
  return unter?.closest('.ablage[data-ablage], .hand[data-ablage], .tausch-zeile[data-tausch-ziel]') || null;
}

window.addEventListener('pointermove', (e) => {
  if (!zug || e.pointerId !== zug.id) return;
  const dx = e.clientX - zug.x;
  const dy = e.clientY - zug.y;
  if (!zug.aktiv) {
    if (Math.hypot(dx, dy) < 6) return;
    zug.aktiv = true;
    const r = zug.el.getBoundingClientRect();
    const g = zug.el.cloneNode(true);
    g.classList.add('geist');
    g.removeAttribute('data-karte');
    g.style.width = `${r.width}px`;
    g.style.height = `${r.height}px`;
    g.style.left = `${r.left}px`;
    g.style.top = `${r.top}px`;
    document.body.append(g);
    zug.geist = g;
    zug.r = r;
    zug.el.classList.add('wird-gezogen');
    document.documentElement.classList.add('zieht');
  }
  e.preventDefault();
  zug.geist.style.transform = `translate(${dx}px, ${dy}px)`;
  const ziel = zielUnter(e.clientX, e.clientY);
  if (ziel !== zug.ziel) {
    zug.ziel?.classList.remove('drueber');
    ziel?.classList.add('drueber');
    zug.ziel = ziel;
  }
}, { passive: false });

function zugEnde(e) {
  if (!zug || e.pointerId !== zug.id) return;
  const z = zug;
  zug = null;
  if (!z.aktiv) return;
  z.geist.remove();
  z.el.classList.remove('wird-gezogen');
  z.ziel?.classList.remove('drueber');
  document.documentElement.classList.remove('zieht');
  gezogenGerade = true;
  setTimeout(() => { gezogenGerade = false; }, 0);
  if (e.type === 'pointercancel' || !z.ziel) return;
  const p = Number(z.el.dataset.p);
  const i = Number(z.el.dataset.i);
  const L = S.leben();
  if (!L) return;
  if (z.ziel.matches('.tausch-zeile')) {
    if (Number(z.ziel.dataset.p) !== p) { ansage('Karten bleiben in ihrer Phase.'); render(); return; }
    auswahl = { p, i };
    tauschAuf(p, z.ziel.dataset.bereich);
    auswahl = null;
    render();
    return;
  }
  if (L.stufe !== 'verteilen' || p !== L.phase) return;
  const bereich = z.ziel.dataset.ablage === 'hand' ? null : z.ziel.dataset.ablage;
  legen(L, p, i, bereich);
  render();
}
window.addEventListener('pointerup', zugEnde);
window.addEventListener('pointercancel', zugEnde);

// ---------- Start

S.melden();
render();
