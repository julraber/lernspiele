// Prototyp-Tester: der Satzscanner (Sonderbereich ab Rang 4, keine Abteilung)
//
// Datenschutz: Der Text bleibt nur im Arbeitsspeicher dieser Seite (für den Rückweg aus einer
// Abteilung). Gespeichert wird allein das Testprotokoll, und das enthält nur Zahlen.

import { $, esc } from './util.js';
import { S, speichern } from './store.js';
import { IC } from './grafik.js';
import { kuerzel } from './rotstift.js';
import { scannen, saetze, REGELN, BEISPIELE, MAX_ZEICHEN, MAX_SAETZE, lampe } from './scanner-regeln.js';

const sitzung = { feld: '', serie: false, ergebnis: null, entscheid: {}, gesehen: new Set(), vorher: null, beispiel: -1, dank: false };
const ruhig = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const anzahl = (n, ein, mehr) => `${n} ${n === 1 ? ein : mehr}`;
const hinweise = (n) => (n === 0 ? 'keine Hinweise' : anzahl(n, 'Hinweis', 'Hinweise'));
const gross = (t) => t.charAt(0).toUpperCase() + t.slice(1);

const INFO = `<svg class="ic" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>`;

function protokoll() {
  S.testprotokoll = Object.assign({ texte: 0, hinweise: 0, berechtigt: 0, fehlalarm: 0, arten: {}, dank: false }, S.testprotokoll);
  return S.testprotokoll;
}

// ---------- Raum
export function raum(view, dlg) {
  view.innerHTML = `
  <section class="desk pt-desk">
    <div class="wrap">
      <a class="back" href="#/">${IC.zurueck} Zum Schreibtisch</a>
      <div class="pt-kopf">
        <div class="pt-links">
          <div class="pt-titel">
            <div>
              <p class="kick">Technikabteilung · Prototyp</p>
              <h1>Prototyp-Tester</h1>
            </div>
            <button class="pt-info-knopf" type="button" id="pt-info">${INFO}Info</button>
          </div>
          <p class="lead">Der Satzscanner prüft deine Sätze auf typische Schwächen. Bei jedem Hinweis entscheidest du selbst: Hat die Maschine recht, oder ist es ein Fehlalarm?</p>
          <form class="pt-eingabe" id="pt-form">
            <label for="pt-text">Dein Text, ein bis fünf Sätze</label>
            <textarea id="pt-text" maxlength="${MAX_ZEICHEN}" rows="6" placeholder="Füge hier Sätze aus deinem eigenen Aufsatz ein"></textarea>
            <p class="pt-zaehler" id="pt-zaehler" aria-live="polite"></p>
            <div class="pt-knoepfe">
              <button class="btn pri" type="submit" id="pt-scan">Scannen</button>
              <button class="btn sec" type="button" id="pt-beispiel">Beispielsatz laden</button>
              <button class="btn sec" type="button" id="pt-leeren">Leeren</button>
            </div>
            <p class="pt-vorbehalt">Prototyp: Hinweise sind Prüffragen, keine Urteile. Keine Hinweise heißt nicht automatisch, dass dein Text gut ist.</p>
          </form>
        </div>
        <figure class="scanner" id="scanner">
          <img src="bilder/satzscanner.webp" alt="Der Satzscanner: eine Maschine mit Papiereinzug, Lupe, Anzeige und drei Lampen" width="1000" height="1000">
          <div class="sc-einzug" aria-hidden="true"><div class="sc-blatt"></div></div>
          <div class="sc-anzeige" aria-hidden="true"><span class="sc-linie"></span><span class="sc-text" id="sc-text"></span></div>
          <span class="sc-lampe l-gruen" aria-hidden="true"></span><span class="sc-lampe l-gelb" aria-hidden="true"></span><span class="sc-lampe l-rot" aria-hidden="true"></span>
          <figcaption class="sr" id="sc-status" aria-live="polite"></figcaption>
        </figure>
      </div>
    </div>
  </section>
  <section class="band pt-ergebnis" id="pt-ergebnis" hidden></section>
  <section class="band">
    <div class="wrap pt-unten">
      <div class="klemmbrett" id="pt-protokoll"></div>
      <div class="pt-so">
        <h2>So arbeitet der Prototyp</h2>
        <p>Der Satzscanner arbeitet ohne künstliche Intelligenz, nur mit Wortlisten und Mustern. Er kennt elf typische Schwächen, von zu langen Sätzen bis zu Vermischungen wie „handelt um“.</p>
        <p>Er läuft vollständig in diesem Browser. Dein Text wird weder gespeichert noch übertragen. Das Testprotokoll speichert nur Zahlen.</p>
        <p class="pt-zeichen">Die Korrekturzeichen am Rand kennst du aus dem Rotstift: ${['WW', 'S', 'B', 'A', 'W'].map((z) => `<span class="kz">${esc(kuerzel(z))}</span>`).join(' ')}</p>
      </div>
    </div>
  </section>`;

  const feld = $('#pt-text');
  const scanner = $('#scanner');
  const ergebnis = $('#pt-ergebnis');
  const knopf = $('#pt-scan');

  // ---------- Eingabe
  function zaehlen() {
    const t = feld.value;
    const n = t.trim() ? saetze(t).length : 0;
    const zuViel = n > MAX_SAETZE;
    $('#pt-zaehler').innerHTML = `<span>${t.length.toLocaleString('de-DE')} / ${MAX_ZEICHEN.toLocaleString('de-DE')} Zeichen · ${anzahl(n, 'Satz', 'Sätze')}</span>${zuViel ? '<span class="pt-warn">Höchstens fünf Sätze. Kürze den Text oder scanne ihn in Teilen.</span>' : ''}`;
    knopf.disabled = !n || zuViel || scanner.classList.contains('laeuft');
    knopf.textContent = sitzung.serie ? 'Erneut scannen' : 'Scannen';
  }
  feld.addEventListener('input', () => {
    sitzung.feld = feld.value;
    if (!feld.value.trim()) sitzung.serie = false;
    zaehlen();
  });

  function ruhe() {
    sitzung.serie = false;
    sitzung.ergebnis = null;
    ergebnis.hidden = true;
    ergebnis.innerHTML = '';
    scanner.className = 'scanner';
    $('#sc-status').textContent = '';
  }
  $('#pt-leeren').addEventListener('click', () => {
    feld.value = '';
    sitzung.feld = '';
    ruhe();
    zaehlen();
    feld.focus();
  });
  $('#pt-beispiel').addEventListener('click', () => {
    let i;
    do i = Math.floor(Math.random() * BEISPIELE.length); while (i === sitzung.beispiel && BEISPIELE.length > 1);
    sitzung.beispiel = i;
    feld.value = BEISPIELE[i];
    sitzung.feld = feld.value;
    ruhe();
    zaehlen();
  });
  $('#pt-info').addEventListener('click', () => {
    dlg.innerHTML = `<div class="sheet">
      <h2>Was der Scanner nicht prüfen kann</h2>
      <p class="pt-info-text">Der Prototyp erkennt keine Satzglieder im Nachfeld, keine falschen Verknüpfungswörter, keine Sinnfehler und keine Rechtschreibung. Dafür brauchst du weiterhin deinen eigenen Blick, und den hast du in den Abteilungen trainiert.</p>
      <div class="zeile"><button class="btn pri" type="button" id="pt-zu">Schließen</button></div>
    </div>`;
    dlg.showModal();
    $('#pt-zu').addEventListener('click', () => dlg.close());
  });

  // ---------- Scannen
  $('#pt-form').addEventListener('submit', (e) => {
    e.preventDefault();
    if (knopf.disabled) return;
    const text = feld.value;
    scanner.className = 'scanner laeuft';
    $('#sc-text').textContent = 'Scanne …';
    $('#sc-status').textContent = 'Der Scanner prüft deinen Text.';
    for (const b of document.querySelectorAll('.pt-knoepfe .btn')) b.disabled = true;
    setTimeout(() => {
      auswerten(text);
      for (const b of document.querySelectorAll('.pt-knoepfe .btn')) b.disabled = false;
      zaehlen();
    }, ruhig() ? 0 : 1400);
  });

  function auswerten(text) {
    const erg = scannen(text);
    const p = protokoll();
    if (!sitzung.serie) {
      p.texte++;
      sitzung.gesehen = new Set();
      sitzung.entscheid = {};
      sitzung.vorher = null;
    } else {
      sitzung.vorher = sitzung.ergebnis ? sitzung.ergebnis.befunde.length : null;
    }
    for (const b of erg.befunde) {
      if (sitzung.gesehen.has(b.schluessel)) continue;
      sitzung.gesehen.add(b.schluessel);
      p.hinweise++;
    }
    sitzung.dank = p.texte >= 10 && !p.dank;
    if (sitzung.dank) p.dank = true;
    speichern();
    sitzung.serie = true;
    sitzung.ergebnis = { text, befunde: erg.befunde, saetze: erg.saetze.length };
    zeigen(true);
  }

  // ---------- Ergebnis
  function lampeSetzen() {
    const n = sitzung.ergebnis.befunde.length;
    scanner.className = `scanner fertig lampe-${lampe(n)}`;
    $('#sc-text').textContent = gross(hinweise(n));
    $('#sc-status').textContent = `Scan beendet: ${hinweise(n)}. Lampe ${{ gruen: 'grün', gelb: 'gelb', rot: 'rot' }[lampe(n)]}.`;
  }

  function zeigen(neu = false) {
    lampeSetzen();
    zeichnen();
    protokollZeichnen();
    if (neu && !ruhig()) {
      const oben = ergebnis.getBoundingClientRect().top;
      if (oben > window.innerHeight * 0.6) ergebnis.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function zeichnen(fokus = null) {
    const { text, befunde, saetze: zahlSaetze } = sitzung.ergebnis;
    const vergleich = sitzung.vorher === null ? '' : `<p class="pt-vergleich">Vorher: ${anzahl(sitzung.vorher, 'Hinweis', 'Hinweise')}. Jetzt: ${anzahl(befunde.length, 'Hinweis', 'Hinweise')}.</p>`;
    const offen = befunde.filter((b) => !['ja', 'nein'].includes(sitzung.entscheid[b.schluessel])).length;
    ergebnis.hidden = false;
    ergebnis.innerHTML = `<div class="wrap">
      <div class="kopf pt-ergebnis-kopf">
        <h2>Scanergebnis</h2>
        ${vergleich}
      </div>
      ${sitzung.dank ? `<div class="zettel pt-dank"><p class="pt-dank-kopf">Notiz der Technikabteilung</p><p>Danke für deine Tests. Deine Rückmeldungen zu den Fehlalarmen helfen uns, den Satzscanner zu verbessern.</p></div>` : ''}
      <div class="pt-ergebnis-grid">
        <div class="blatt pt-blatt">
          <div class="rand rand-rs" aria-hidden="true"></div>
          <div class="blatt-inhalt">
            <p class="blatt-kopf">${anzahl(zahlSaetze, 'Satz', 'Sätze')} gescannt · ${gross(hinweise(befunde.length))}${befunde.length && offen ? ` · ${offen} noch nicht entschieden` : ''}</p>
            <div class="pt-text" id="pt-markiert">${markiert(text, befunde)}</div>
          </div>
        </div>
        <div class="pt-karten">
          ${befunde.length ? befunde.map(karte).join('') : `<div class="pt-leer">
            <p class="pt-leer-kopf">Keine Hinweise</p>
            <p>Der Scanner hat keines seiner elf Muster gefunden. Das heißt nicht automatisch, dass dein Text gut ist: Sinn, Verknüpfungen und Rechtschreibung prüft er nicht.</p>
          </div>`}
        </div>
      </div>
    </div>`;
    randSetzen();
    if (fokus !== null) $(`#pt-k${fokus}`)?.focus({ preventScroll: true });
  }

  // Ein Hinweis-Status für die Markierung: offen, ja (berechtigt) oder nein (Fehlalarm)
  const status = (b) => ({ ja: 'ja', nein: 'nein' }[sitzung.entscheid[b.schluessel]] || 'offen');
  const rang = { offen: 0, ja: 1, nein: 2 };
  const vorrang = (liste) => liste.sort((x, y) => rang[x] - rang[y])[0];

  function markiert(text, befunde) {
    const grenzen = new Set([0, text.length]);
    const enden = {};
    befunde.forEach((b, i) => {
      for (const [s, e] of b.stellen) { grenzen.add(s); grenzen.add(e); }
      const e = b.stellen[b.stellen.length - 1][1];
      (enden[e] = enden[e] || []).push(i);
    });
    const g = [...grenzen].sort((x, y) => x - y);
    let html = '';
    for (let k = 0; k < g.length - 1; k++) {
      const [a, z] = [g[k], g[k + 1]];
      const treffer = [];
      befunde.forEach((b, i) => { if (b.stellen.some(([s, e]) => s <= a && e >= z)) treffer.push(i); });
      const roh = text.slice(a, z);
      const sups = enden[z] ? enden[z].map((i) => `<button type="button" class="pt-sup s-${status(befunde[i])}" data-h="${i}" aria-label="Zu Hinweis ${i + 1}">${i + 1}</button>`).join('') : '';
      // Das letzte Wort und die Nummer brechen nicht auseinander
      const schnitt = sups ? roh.search(/\S+$/) : -1;
      const [kopf, schwanz] = schnitt > -1 ? [roh.slice(0, schnitt), roh.slice(schnitt)] : [roh, ''];
      let auf = (t) => esc(t);
      if (treffer.length) {
        const flaeche = treffer.filter((i) => befunde[i].flaeche).map((i) => status(befunde[i]));
        const linie = treffer.filter((i) => !befunde[i].flaeche).map((i) => status(befunde[i]));
        const cls = [flaeche.length ? `f-${vorrang(flaeche)}` : '', linie.length ? `l-${vorrang(linie)}` : ''].join(' ').trim();
        auf = (t) => (t ? `<span class="pt-m ${cls}" data-h="${treffer.join(' ')}">${esc(t)}</span>` : '');
      }
      html += auf(kopf);
      if (sups) html += `<span class="pt-nw">${auf(schwanz)}${sups}</span>`;
    }
    return html;
  }

  const kurz = (t, max = 90) => (t.length > max ? `${t.slice(0, max).replace(/\s+\S*$/, '')} …` : t);

  function karte(b, i) {
    const r = REGELN[b.code];
    const wahl = sitzung.entscheid[b.schluessel];
    const st = status(b);
    let teil;
    if (wahl === 'ja') {
      teil = `<div class="pt-auf pt-auf-ja">
        <p class="tipp-kopf">So geht’s</p>
        <p>${esc(r.tipp)}</p>
        ${r.link ? `<a class="pt-link" href="${r.link[0]}">Weiter üben: ${esc(r.link[1])} ${IC.pfeil}</a>` : ''}
      </div>
      <p class="pt-entschieden">Deine Entscheidung: berechtigt · <button class="link" type="button" data-wahl="aendern">ändern</button></p>`;
    } else if (wahl === 'nein') {
      teil = `<div class="pt-auf pt-auf-nein">
        <p class="tipp-kopf">Wann es ein Fehlalarm ist</p>
        <p>${esc(b.fehlalarm || r.fehlalarm)}</p>
      </div>
      <p class="pt-entschieden">Deine Entscheidung: Fehlalarm · <button class="link" type="button" data-wahl="aendern">ändern</button></p>`;
    } else if (wahl === 'frage') {
      teil = `<div class="pt-rueckfrage">
        <p>${esc(r.rueckfrage)}</p>
        <div class="pt-wahl">
          <button class="btn sec klein" type="button" data-wahl="ja">Doch berechtigt</button>
          <button class="btn sec klein" type="button" data-wahl="nein">Bei Fehlalarm bleiben</button>
        </div>
      </div>`;
    } else {
      teil = `<div class="pt-wahl">
        <button class="btn sec klein" type="button" data-wahl="ja">Berechtigt</button>
        <button class="btn sec klein" type="button" data-wahl="${b.stufe === 'wahrscheinlich' ? 'frage' : 'nein'}">Fehlalarm</button>
      </div>`;
    }
    return `<article class="pt-karte s-${st}" id="pt-k${i}" data-i="${i}" tabindex="-1">
      <p class="pt-karte-kopf">
        <span class="pt-nr">${i + 1}</span>
        <span class="kz">${esc(kuerzel(b.zeichen))}</span>
        <span class="pt-art">${esc(r.name)}</span>
        <span class="pt-stufe">${b.stufe === 'wahrscheinlich' ? 'Wahrscheinlich' : 'Prüffrage'}</span>
      </p>
      <p class="pt-zitat">„${esc(kurz(b.ausschnitt))}“</p>
      <p class="pt-hinweis-text">${esc(b.text)}</p>
      ${teil}
    </article>`;
  }

  // Korrekturzeichen am Rand, auf Höhe der Zeile, in der die Stelle beginnt
  function randSetzen() {
    const rand = ergebnis.querySelector('.rand-rs');
    if (!rand || !sitzung.ergebnis) return;
    const oben = rand.getBoundingClientRect().top;
    const zeilen = [];
    sitzung.ergebnis.befunde.forEach((b, i) => {
      const el = ergebnis.querySelector(`.pt-m[data-h~="${i}"]`);
      if (!el) return;
      const y = Math.round(el.getClientRects()[0].top - oben);
      let z = zeilen.find((x) => Math.abs(x.y - y) < 8);
      if (!z) zeilen.push((z = { y, l: [] }));
      z.l.push({ text: kuerzel(b.zeichen), st: status(b) });
    });
    rand.innerHTML = zeilen.map((z) => `<span class="rk" style="top:${z.y}px">${z.l.map((e) => `<b class="rk-${e.st}">${esc(e.text)}</b>`).join(' ')}</span>`).join('');
  }

  // ---------- Bedienung der Karten und Markierungen
  ergebnis.addEventListener('click', (e) => {
    const w = e.target.closest('[data-wahl]');
    if (w) {
      const i = Number(w.closest('.pt-karte').dataset.i);
      entscheiden(sitzung.ergebnis.befunde[i], w.dataset.wahl);
      zeichnen(i);
      protokollZeichnen();
      return;
    }
    const m = e.target.closest('.pt-sup, .pt-m');
    if (m) {
      const i = m.dataset.h.split(' ')[0];
      const k = $(`#pt-k${i}`);
      if (!k) return;
      k.scrollIntoView({ behavior: ruhig() ? 'auto' : 'smooth', block: 'nearest' });
      k.focus({ preventScroll: true });
    }
  });
  const hervorheben = (i, an) => {
    for (const el of ergebnis.querySelectorAll(`.pt-m[data-h~="${i}"], .pt-sup[data-h="${i}"]`)) el.classList.toggle('aktiv', an);
  };
  for (const art of ['mouseover', 'focusin']) {
    ergebnis.addEventListener(art, (e) => {
      const k = e.target.closest('.pt-karte');
      for (const el of ergebnis.querySelectorAll('.aktiv')) el.classList.remove('aktiv');
      if (k) hervorheben(k.dataset.i, true);
    });
  }
  ergebnis.addEventListener('mouseleave', () => {
    for (const el of ergebnis.querySelectorAll('.aktiv')) el.classList.remove('aktiv');
  });

  let breite = 0;
  new ResizeObserver(([e]) => {
    const b = Math.round(e.contentRect.width);
    if (b !== breite && ergebnis.isConnected) { breite = b; randSetzen(); }
  }).observe(ergebnis);

  // ---------- Zustand wiederherstellen (Rückweg aus einer Abteilung)
  feld.value = sitzung.feld;
  if (sitzung.ergebnis) zeigen();
  zaehlen();
  protokollZeichnen();
}

// Entscheidung speichern und im Protokoll mitzählen (nur Zahlen)
function entscheiden(b, wahl) {
  const p = protokoll();
  const alt = sitzung.entscheid[b.schluessel];
  if (alt === 'ja') { p.berechtigt--; p.arten[b.code] = Math.max(0, (p.arten[b.code] || 1) - 1); }
  if (alt === 'nein') p.fehlalarm--;
  if (wahl === 'aendern') delete sitzung.entscheid[b.schluessel];
  else sitzung.entscheid[b.schluessel] = wahl;
  if (wahl === 'ja') { p.berechtigt++; p.arten[b.code] = (p.arten[b.code] || 0) + 1; }
  if (wahl === 'nein') p.fehlalarm++;
  speichern();
}

// ---------- Testprotokoll (Klemmbrett)
function protokollZeichnen() {
  const el = $('#pt-protokoll');
  if (!el) return;
  const p = protokoll();
  const codes = Object.keys(REGELN);
  const top = codes.filter((c) => (p.arten[c] || 0) > 0).sort((a, b) => p.arten[b] - p.arten[a] || codes.indexOf(a) - codes.indexOf(b))[0];
  const r = top && REGELN[top];
  el.innerHTML = `<div class="kb-papier"><h2>Testprotokoll</h2>
    <p class="klein">Satzscanner · Prototyp · nur Zahlen, keine Texte</p>
    <dl class="pt-zahlen">
      <div><dt>Gescannte Texte</dt><dd>${p.texte}</dd></div>
      <div><dt>Hinweise insgesamt</dt><dd>${p.hinweise}</dd></div>
      <div class="ein"><dt>davon berechtigt</dt><dd>${p.berechtigt}</dd></div>
      <div class="ein"><dt>davon Fehlalarm</dt><dd>${p.fehlalarm}</dd></div>
    </dl>
    <div class="pt-haeufig">
      ${r ? `<p class="pt-haeufig-kopf">Am häufigsten: ${esc(r.name)} (${esc(kuerzel(r.zeichen))})</p>
        <p>${esc(r.tipp)}</p>
        ${r.link ? `<a class="pt-link" href="${r.link[0]}">Weiter üben: ${esc(r.link[1])} ${IC.pfeil}</a>` : ''}`
      : '<p class="leise">Sobald du Hinweise als berechtigt markierst, steht hier, welche Schwäche bei dir am häufigsten vorkommt.</p>'}
    </div></div>`;
}
