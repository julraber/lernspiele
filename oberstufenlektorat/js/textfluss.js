// Abteilung „Textfluss“
// Teil A: Bezugspfeile – Pronomen antippen, Bezugswort antippen oder „Bezug unklar“, unklare Bezüge reparieren.
// Teil B: Verknüpfungen – Lücken mit dem passenden Satzanfang füllen; jede Option zeigt danach ihre Beziehung.
// Teil C: Satzanfänge – die Vorfelder stehen links als Leiste; eintönige Anfänge ersetzen.
// Teil D: Absatz ordnen – Karten ziehen, prüfen, zweiter Versuch, Lösung mit Verbindungslinien.
import { esc, mischen } from './util.js';
import { ZEICHEN } from './grafik.js';
import { ziehbar } from './ziehen.js';
import { LOB, KOPF, STIMMUNG, geruest, sichern, rueckmeldung, punkteZeile, weiterText, weiterZiel, rueckZeigen } from './ablauf.js';
import { MERKKARTE, KOMPASS, KOMPASS_WORTSTELLUNG } from './aufgaben-textfluss.js';
import {
  WERT, STUFE, stufeAus, zerlegen, bewerteBezug, pronomenWort, nachher, pfeilZiel,
  beziehung, bewerteOption, einsatzText, eingesetzt, fuellen, vorfeld, satzOhne, leiste,
  pruefeOrdnung, verbindungen, wortStelle,
} from './textfluss-regeln.js';

export { fortschritt, startIndex, uebersicht, teilEnde } from './ablauf.js';

const KURZ = { richtig: 'Passt.', moeglich: KOPF.moeglich, fehler: 'So nicht.' };
const gross = (t) => t.charAt(0).toUpperCase() + t.slice(1);

export function spielen(view, abt, st, teil, idx, ctx) {
  const g = geruest(view, abt, st, teil, idx);
  g.blatt.closest('.play')?.classList.add('play-tf');
  const k = { ...g, abt, st, teil, idx, ctx, a: g.liste[idx] };
  let stimmung = 'neutral';
  k.sagen = (opt) => {
    const neu = opt.stimmung || 'neutral';
    k.rueck.innerHTML = rueckmeldung({ ...opt, stimmung: neu, auftritt: neu !== stimmung });
    stimmung = neu;
    k.rueck.querySelector('#weiter')?.addEventListener('click', opt.beiWeiter || (() => ctx.weiter(weiterZiel(abt, teil, idx, g.liste))));
  };
  k.zwischen = (stufe, inhalt, weiter, beiWeiter) => {
    k.sagen({ stufe, kopf: KURZ[stufe], stimmung: STIMMUNG[stufe], inhalt, weiter, beiWeiter });
    if (weiter) k.rueck.querySelector('#weiter')?.focus({ preventScroll: true });
    rueckZeigen(k.rueck);
  };
  k.abschluss = (stufe, punkte, inhalt = '') => {
    sichern(st, k.a, { stufe, punkte });
    ctx.gespeichert();
    g.markenNeu();
    k.sagen({
      stufe, kopf: stufe === 'richtig' ? LOB[idx % LOB.length] : KOPF[stufe], inhalt, merke: k.a.merke,
      punkte: punkteZeile(stufe, punkte), weiter: weiterText(idx, g.liste), stimmung: STIMMUNG[stufe],
    });
    rueckZeigen(k.rueck);
  };
  // Merkkarte und Kompass
  k.blatt.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-karte]');
    if (b) karteZeigen(b.dataset.karte);
  });
  ({ bezug, verknuepfung, satzanfang, ordnen })[k.a.art](k);
}

const rand = (stufe) => `<div class="rand${stufe ? ` s-${stufe}` : ''}" aria-hidden="true">${stufe ? ZEICHEN[stufe] : ''}</div>`;

// Kopf des Blatts mit den Nachschlagekarten
function kopfHTML(k) {
  const merk = k.st.ergebnisse['tf-a1'];
  const knopf = (art, text) => `<button type="button" class="tf-werkzeug" data-karte="${art}">${text}</button>`;
  return `<div class="tf-kopf">
    <p class="blatt-kopf">Textfluss · ${esc(k.a.titel)}</p>
    <div class="tf-werkzeuge">${merk ? knopf('merk', 'Merkkarte') : ''}${k.teil !== 'a' ? knopf('kompass', 'Verknüpfungs-Kompass') : ''}</div>
  </div>`;
}

function karteZeigen(art) {
  const dlg = document.querySelector('#dialog');
  const inhalt = art === 'merk'
    ? `<h2>${esc(MERKKARTE.titel)}</h2><ul class="tf-merk">${MERKKARTE.punkte.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>`
    : `<h2>Verknüpfungs-Kompass</h2>
      <table class="tf-kompass"><thead><tr><th scope="col">Beziehung</th><th scope="col">Verknüpfungswörter</th></tr></thead>
      <tbody>${KOMPASS.map(([b, w]) => `<tr><th scope="row">${esc(b)}</th><td>${esc(w)}</td></tr>`).join('')}</tbody></table>
      <div class="tipp"><span class="tipp-kopf">Wortstellung</span>${esc(KOMPASS_WORTSTELLUNG)}</div>`;
  dlg.innerHTML = `<div class="sheet tf-nachschlag">${inhalt}<div class="zeile"><button class="btn sec" type="button" id="karte-zu">Schließen</button></div></div>`;
  dlg.showModal();
  dlg.querySelector('#karte-zu').addEventListener('click', () => dlg.close());
}

// Umschalter Vorher/Nachher
const umschalter = (ansicht) => `<div class="tf-umschalter" role="group" aria-label="Ansicht">
  <button type="button" data-ansicht="vorher" aria-pressed="${ansicht === 'vorher'}">Vorher</button>
  <button type="button" data-ansicht="nachher" aria-pressed="${ansicht === 'nachher'}">Nachher</button>
</div>`;

// Eine Option als Knopf; nach der Wahl mit Stufe und (in Teil B) der Beziehung
function optKnopf(o, i, wahl, bewS, mitRel, text = o.text) {
  let cls = '';
  if (wahl) cls = o === wahl ? ` gewaehlt s-${STUFE[bewS]}` : o.s === 'r' && !o.abh ? ' loesung' : '';
  const rel = mitRel && wahl ? beziehung(o) : null;
  return `<button type="button" class="opt opt-text tf-opt${cls}" data-opt="${i}"${wahl ? ' disabled' : ''}><span class="opt-t">${esc(text)}</span>${rel ? `<span class="tf-rel">${esc(rel.wort)} = ${esc(rel.rel)}</span>` : ''}</button>`;
}

// ---------- Pfeile: eckig geführt, mit ausgefüllter Spitze
// Spitze wie eine Kompassnadel: (x, y) ist die Spitze, (dx, dy) die Richtung. ende = Kerbe, dort endet die Linie.
function nadel(x, y, dx, dy, l = 10, b = 4.5, kerbe = 3.5) {
  const px = -dy;
  const py = dx;
  const bx = x - dx * l;
  const by = y - dy * l;
  const kx = x - dx * (l - kerbe);
  const ky = y - dy * (l - kerbe);
  return { d: `M${x} ${y} L${bx + px * b} ${by + py * b} L${kx} ${ky} L${bx - px * b} ${by - py * b} Z`, kx, ky };
}
const pfeilG = (klasse, linie, spitze, start) => `<g class="${klasse}"><path class="linie" d="${linie}"/><path class="spitze" d="${spitze}"/><circle cx="${start[0]}" cy="${start[1]}" r="2.5"/></g>`;

// Teil A: von der Oberkante des Pronomens senkrecht hoch, waagerecht zum Bezugswort, senkrecht hinein.
// Gleiche Zeile: über dem Text. Andere Zeile: durch den Zwischenraum unter (oder über) dem Bezugswort.
// Mehrere Pfeile bekommen versetzte Bahnen, damit sie nicht aufeinanderliegen.
// pfeile: [{ von: Element, nach: Element, art: 'ok' | 'fehler' | 'unklar' | 'k0' …, gestrichelt }]
function pfeileZeichnen(box, pfeile) {
  const svg = box?.querySelector('.tf-pfeile');
  if (!svg) return;
  const b = box.getBoundingClientRect();
  svg.setAttribute('width', b.width);
  svg.setAttribute('height', b.height);
  svg.setAttribute('viewBox', `0 0 ${b.width} ${b.height}`);
  const rect = (el) => {
    const r = el.getClientRects()[0] || el.getBoundingClientRect();
    return { x: Math.round(r.left + r.width / 2 - b.left) + 0.5, top: r.top - b.top, bottom: r.bottom - b.top };
  };
  svg.innerHTML = pfeile.map((p, i) => {
    const s = rect(p.von);
    const z = rect(p.nach);
    const bahn = (i % 3) * 5;
    let sy;
    let zy;
    let g;
    if (Math.abs(s.top - z.top) < 6) {
      sy = s.top + 1;
      zy = z.top + 1;
      g = Math.min(sy, zy) - 12 - bahn;
    } else if (z.top < s.top) {
      sy = s.top + 1;
      zy = z.bottom - 1;
      g = z.bottom + 6 + bahn;
    } else {
      sy = s.bottom - 1;
      zy = z.top + 1;
      g = z.top - 6 - bahn;
    }
    const n = nadel(z.x, zy, 0, zy > g ? 1 : -1);
    const linie = `M${s.x} ${sy} V${g} H${z.x} V${n.ky}`;
    return pfeilG(`tf-pfeil ${p.art}${p.gestrichelt ? ' gestrichelt' : ''}`, linie, n.d, [s.x, sy]);
  }).join('');
}

// ---------- Teil A: Bezugspfeile
function bezug(k) {
  const { a, blatt } = k;
  const st = zerlegen(a.text);
  const nrs = st.filter((s) => s.art === 'p').map((s) => s.nr);
  const pIndex = Object.fromEntries(st.map((s, i) => [s.nr, i]).filter(([nr]) => nr !== undefined));
  const unklar = (nr) => !a.pronomen[nr].bezug;
  const opts = Object.fromEntries(nrs.filter(unklar).map((nr) => [nr, mischen(a.pronomen[nr].reparatur)]));
  const antw = {};
  const rep = {};
  let aktiv = nrs[0];
  let ansicht = 'vorher';

  const erledigt = (nr) => antw[nr] && (!unklar(nr) || rep[nr]);
  const fertig = () => nrs.every(erledigt);
  const phase = () => (fertig() ? 'fertig' : !antw[aktiv] ? 'bezug' : unklar(aktiv) && !rep[aktiv] ? 'reparatur' : 'warten');
  const punkte = () => nrs.reduce((s, nr) => s + (antw[nr] ? WERT[antw[nr].s] : 0) + (rep[nr] ? WERT[rep[nr].s] : 0), 0);

  // Farben der Bezugsketten: jede Person oder Sache, auf die etwas zeigt
  const ketten = [];
  for (const nr of nrs) {
    const p = a.pronomen[nr];
    for (const id of p.bezug ? [p.bezug] : p.kandidaten) if (!ketten.includes(id)) ketten.push(id);
  }
  const farbe = (id) => `k${ketten.indexOf(id) % 6}`;

  function textHTML() {
    const ph = phase();
    return st.map((s, i) => {
      if (s.art === 't') return esc(s.text);
      if (s.art === 'n') {
        const an = ph === 'bezug';
        const kette = ph === 'fertig' && ansicht === 'vorher' && ketten.includes(s.id) ? ` kette ${farbe(s.id)}` : '';
        const gewaehlt = Object.values(antw).some((x) => x.ant === s.id && x.i === i) ? ' getippt' : '';
        return `<span class="tf-n${an ? ' an' : ''}${kette}${gewaehlt}" data-i="${i}"${an ? ` role="button" tabindex="0" aria-label="Bezugswort ${esc(s.text)}"` : ''}>${esc(s.text)}</span>`;
      }
      const nr = s.nr;
      const cls = ['tf-p'];
      if (ph === 'fertig' && ansicht === 'vorher') cls.push(a.pronomen[nr].bezug ? `kette ${farbe(a.pronomen[nr].bezug)}` : 'unklar');
      else if (antw[nr]) cls.push(`s-${STUFE[antw[nr].s]}`);
      if (nr === aktiv && ph !== 'fertig') cls.push('aktiv');
      const label = `Pronomen ${nr}: ${s.text}${antw[nr] ? '' : ', noch offen'}`;
      return `<span role="button" tabindex="0" class="${cls.join(' ')}" data-nr="${nr}" aria-label="${esc(label)}"${nr === aktiv ? ' aria-current="true"' : ''}><span class="tf-nr">${nr}</span>${esc(s.text)}</span>${antw[nr]?.ant === 'unklar' && ph !== 'fertig' ? '<span class="tf-fragezeichen" aria-hidden="true">?</span>' : ''}`;
    }).join('');
  }

  function reparaturHTML() {
    if (phase() !== 'reparatur' && !(phase() === 'warten' && rep[aktiv])) return '';
    const p = a.pronomen[aktiv];
    const w = rep[aktiv]?.o;
    return `<div class="korrektur">
      <p class="blatt-label">Schritt 2 · Reparatur für ${aktiv} ‚${esc(pronomenWort(a, aktiv))}‘</p>
      <div class="optionen lang" role="group" aria-label="Reparatur">${opts[aktiv].map((o, i) => optKnopf(o, i, w, w?.s, false)).join('')}</div>
    </div>`;
  }

  function nachherHTML() {
    return nachher(a, Object.fromEntries(Object.entries(rep).map(([nr, r]) => [nr, r.o])))
      .map((s) => (s.neu ? `<ins>${esc(s.text)}</ins>` : esc(s.text))).join('');
  }

  function zeichnen() {
    const ph = phase();
    const p = punkte();
    blatt.innerHTML = `${rand(ph === 'fertig' ? stufeAus(p, a.max) : '')}<div class="blatt-inhalt">
      ${kopfHTML(k)}
      ${ph === 'fertig' ? umschalter(ansicht) : ''}
      ${ph === 'fertig' && ansicht === 'nachher'
        ? `<p class="tf-text fertig">${nachherHTML()}</p><p class="klein tf-legende">Grün unterlegt: die reparierten Stellen.</p>`
        : `<div class="tf-textbox"><p class="tf-text">${textHTML()}</p><svg class="tf-pfeile" aria-hidden="true"></svg></div>`}
      ${ph === 'fertig' && ansicht === 'vorher' ? '<p class="klein tf-legende">Jede Farbe ist eine Person oder Sache. Durchgezogen: eindeutiger Bezug. Grau gestrichelt: unklar, mehrere Bezugswörter möglich.</p>' : ''}
      ${ph === 'bezug' ? `<div class="zeile tf-unklar-zeile"><span class="klein">Schritt 1 · Worauf bezieht sich ${aktiv} ‚${esc(pronomenWort(a, aktiv))}‘?</span><button type="button" class="btn sec klein" id="unklar">Bezug unklar</button></div>` : ''}
      ${ph !== 'fertig' ? `<p class="sw-stand">${nrs.filter(erledigt).length} von ${nrs.length} Pronomen bearbeitet</p>` : ''}
      ${reparaturHTML()}
    </div>`;
    const box = blatt.querySelector('.tf-textbox');
    const malen = () => { if (box?.isConnected) pfeileZeichnen(box, pfeile()); };
    requestAnimationFrame(malen);
    if (box) new ResizeObserver(malen).observe(box);
  }

  function pfeile() {
    const el = (i) => blatt.querySelector(`[data-i="${i}"]`);
    const pr = (nr) => blatt.querySelector(`.tf-p[data-nr="${nr}"]`);
    const out = [];
    const fertigVorher = phase() === 'fertig' && ansicht === 'vorher';
    for (const nr of nrs) {
      const p = a.pronomen[nr];
      const von = pr(nr);
      if (!von) continue;
      if (fertigVorher) {
        if (p.bezug) out.push({ von, nach: el(pfeilZiel(st, pIndex[nr], p.bezug)), art: farbe(p.bezug) });
        else for (const id of p.kandidaten) out.push({ von, nach: el(pfeilZiel(st, pIndex[nr], id)), art: 'unklar', gestrichelt: true });
        continue;
      }
      const x = antw[nr];
      if (!x || x.ant === 'unklar') continue;
      out.push({ von, nach: el(x.i), art: x.s === 'r' ? 'ok' : 'fehler' });
      if (x.s !== 'r' && p.bezug) out.push({ von, nach: el(pfeilZiel(st, pIndex[nr], p.bezug)), art: 'ok', gestrichelt: true });
    }
    return out.filter((x) => x.nach);
  }

  function anfang() {
    k.sagen({
      kopf: `Worauf bezieht sich ‚${esc(pronomenWort(a, aktiv))}‘?`,
      inhalt: `<p>Tipp im Text auf das Nomen, auf das sich das Pronomen ${aktiv} bezieht. Passen mehrere, wähle „Bezug unklar“.</p>
        <p class="klein">Ein Versuch je Pronomen. Die Reihenfolge kannst du frei wählen: Tipp dazu auf ein anderes nummeriertes Wort.</p>`,
    });
  }

  function naechstes() {
    const start = nrs.indexOf(aktiv);
    for (let j = 1; j <= nrs.length; j++) {
      const nr = nrs[(start + j) % nrs.length];
      if (!erledigt(nr)) return nr;
    }
    return null;
  }

  function abschliessen(inhalt) {
    const p = punkte();
    ansicht = 'vorher';
    const neu = a.id === 'tf-a1' ? '<p class="klein">Neu am Blatt: die Merkkarte „So stellst du Bezüge klar“. Du kannst sie ab jetzt jederzeit öffnen.</p>' : '';
    k.abschluss(stufeAus(p, a.max), p, `${inhalt}<p class="klein">Am Text siehst du jetzt alle Bezugsketten. Mit „Nachher“ liest du die reparierte Fassung.</p>${neu}`);
    zeichnen();
  }

  function weiterNach(stufe, inhalt) {
    if (fertig()) { abschliessen(inhalt); return; }
    k.zwischen(stufe, inhalt, 'Nächstes Pronomen', () => {
      aktiv = naechstes();
      zeichnen();
      anfang();
      blatt.querySelector(`.tf-p[data-nr="${aktiv}"]`)?.focus({ preventScroll: true });
    });
  }

  function beantworten(ant, i) {
    const b = bewerteBezug(a, aktiv, ant);
    antw[aktiv] = { ant, i, s: b.s };
    zeichnen();
    const stufe = STUFE[b.s];
    const inhalt = `<p>${esc(b.text)}</p>`;
    if (unklar(aktiv)) {
      k.sagen({
        stufe, kopf: KURZ[stufe], stimmung: STIMMUNG[stufe],
        inhalt: `${inhalt}<p class="loesung-zeile">Schritt 2: Wähle unten eine Reparatur, die den Bezug eindeutig macht.</p>`,
      });
      rueckZeigen(k.rueck);
      blatt.querySelector('.korrektur .opt')?.focus({ preventScroll: true });
      return;
    }
    weiterNach(stufe, inhalt);
  }

  function reparieren(o) {
    rep[aktiv] = { o, s: o.s };
    zeichnen();
    const stufe = STUFE[o.s];
    const richtig = a.pronomen[aktiv].reparatur.find((x) => x.s === 'r');
    const inhalt = `<p>${esc(o.erkl || 'Jetzt ist der Bezug eindeutig.')}</p>${o.s === 'r' ? '' : `<p class="loesung-zeile">Besser: „${esc(richtig.text)}“</p>`}`;
    weiterNach(stufe, inhalt);
  }

  blatt.addEventListener('click', (ev) => {
    const ans = ev.target.closest('[data-ansicht]');
    if (ans) { ansicht = ans.dataset.ansicht; zeichnen(); blatt.querySelector(`[data-ansicht="${ansicht}"]`)?.focus(); return; }
    const pr = ev.target.closest('.tf-p');
    if (pr && phase() !== 'fertig' && phase() !== 'reparatur') {
      const nr = Number(pr.dataset.nr);
      if (!erledigt(nr) && nr !== aktiv) { aktiv = nr; zeichnen(); anfang(); blatt.querySelector(`.tf-p[data-nr="${nr}"]`)?.focus({ preventScroll: true }); }
      return;
    }
    const n = ev.target.closest('.tf-n.an');
    if (n && phase() === 'bezug') { const i = Number(n.dataset.i); beantworten(st[i].id, i); return; }
    if (ev.target.closest('#unklar') && phase() === 'bezug') { beantworten('unklar', null); return; }
    const o = ev.target.closest('[data-opt]');
    if (o && phase() === 'reparatur') reparieren(opts[aktiv][Number(o.dataset.opt)]);
  });
  blatt.addEventListener('keydown', (ev) => {
    const el = ev.target.closest('.tf-p, .tf-n.an');
    if (!el || (ev.key !== 'Enter' && ev.key !== ' ')) return;
    ev.preventDefault();
    el.click();
  });

  zeichnen();
  anfang();
}

// ---------- Teil B: Verknüpfungen
function verknuepfung(k) {
  const { a, blatt } = k;
  const nrs = Object.keys(a.luecken).map(Number);
  const opts = Object.fromEntries(nrs.map((n) => [n, mischen(a.luecken[n])]));
  const wahl = {};
  const bew = {};
  const ein = {};
  const aktiv = () => nrs.find((n) => !wahl[n]) ?? null;
  const punkte = () => nrs.reduce((s, n) => s + (bew[n] ? WERT[bew[n].s] : 0), 0);

  function textHTML() {
    const akt = aktiv();
    return a.text.split(/\[(\d)\]/).map((teil, i) => {
      if (i % 2 === 0) return esc(teil);
      const n = Number(teil);
      if (wahl[n]) return `<span class="tf-gap s-${STUFE[bew[n].s]}">${esc(einsatzText(ein[n]))}</span>`;
      return `<span class="tf-gap offen${n === akt ? ' aktiv' : ''}">Lücke ${n}</span>`;
    }).join('');
  }

  function zeichnen(offenNr) {
    const fertig = aktiv() === null;
    const n = offenNr ?? aktiv();
    const w = wahl[n];
    blatt.innerHTML = `${rand(fertig ? stufeAus(punkte(), a.max) : '')}<div class="blatt-inhalt">
      ${kopfHTML(k)}
      <p class="sw-text">${textHTML()}</p>
      <p class="sw-stand">${Object.keys(wahl).length} von ${nrs.length} Lücken gefüllt</p>
      ${n != null ? `<div class="korrektur">
        <p class="blatt-label">Lücke ${n}</p>
        <div class="optionen lang" role="group" aria-label="Optionen für Lücke ${n}">${opts[n].map((o, i) => optKnopf(o, i, w, bew[n]?.s, true)).join('')}</div>
      </div>` : ''}
      ${fertig ? `<p class="blatt-label abstand">Der fertige Absatz</p><p class="fassung fertig">${esc(fuellen(a.text, Object.fromEntries(nrs.map((x) => [x, einsatzText(ein[x])]))))}</p>` : ''}
    </div>`;
  }

  function anfang() {
    k.sagen({
      kopf: 'Wie hängen die Sätze zusammen?',
      inhalt: `<p>Wähle für jede Lücke den Satzanfang, der die Beziehung zum Satz davor trifft und richtig gebaut ist.</p>
        <p class="klein">Ein Versuch je Lücke. Den Verknüpfungs-Kompass kannst du oben am Blatt jederzeit öffnen.</p>`,
    });
  }

  function waehlen(n, o) {
    wahl[n] = o;
    bew[n] = bewerteOption(o, wahl);
    ein[n] = eingesetzt(a.luecken[n], o, bew[n]);
    const fertig = aktiv() === null;
    zeichnen(fertig ? null : n);
    const stufe = STUFE[bew[n].s];
    const rel = beziehung(o);
    const erkl = bew[n].erkl || `‚${gross(rel.wort)}‘ zeigt ${rel.rel === 'Ergänzung' ? 'eine Ergänzung' : `die Beziehung „${rel.rel}“`}. Das trifft den Zusammenhang mit dem Satz davor.`;
    const inhalt = `<p>${esc(erkl)}</p>${bew[n].s === 'r' ? '' : `<p class="loesung-zeile">Eingesetzt: „${esc(einsatzText(ein[n]))}“</p>`}`;
    if (fertig) { k.abschluss(stufeAus(punkte(), a.max), punkte(), inhalt); return; }
    k.zwischen(stufe, `${inhalt}<p class="klein">An den Optionen siehst du jetzt, welche Beziehung jedes Wort ausdrückt.</p>`, 'Nächste Lücke', () => {
      zeichnen();
      anfang();
      blatt.querySelector('.korrektur .opt')?.focus({ preventScroll: true });
    });
  }

  blatt.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-opt]');
    const n = aktiv();
    if (b && n != null && !b.disabled) waehlen(n, opts[n][Number(b.dataset.opt)]);
  });

  zeichnen();
  anfang();
}

// ---------- Teil C: Satzanfänge
function satzanfang(k) {
  const { a, blatt } = k;
  const opts = a.saetze.map((s) => mischen(s.optionen));
  const wahl = [];
  const bew = [];
  const ein = [];
  let ansicht = 'nachher';
  const aktiv = () => { const i = a.saetze.findIndex((_, j) => !wahl[j]); return i < 0 ? null : i; };
  const punkte = () => bew.reduce((s, b) => s + (b ? WERT[b.s] : 0), 0);
  const mitVorher = a.saetze.every((s) => s.vorher);

  const aktuell = () => [a.start, ...a.saetze.map((s, i) => (ein[i] ? ein[i].text : s.vorher || null))];
  const vorherListe = () => [a.start, ...a.saetze.map((s) => s.vorher || null)];

  function reihenHTML(saetze, aktivIdx) {
    const l = leiste(saetze);
    return `<ol class="tf-reihen">${saetze.map((s, i) => {
      const status = i === 0 ? '' : ein[i - 1] ? ` s-${STUFE[bew[i - 1].s]}` : ' offen';
      const akt = i - 1 === aktivIdx ? ' aktiv' : '';
      if (!s) return `<li class="tf-reihe leer${akt}"><span class="tf-vf">Satz ${i + 1}</span><span class="tf-rest klein">noch offen</span></li>`;
      const rest = s.slice(s.indexOf('|') + 1);
      return `<li class="tf-reihe${status}${akt}"><span class="tf-vf${l[i].gleich ? ' gleich' : ''}">${esc(vorfeld(s))}</span><span class="tf-rest">${esc(rest)}</span></li>`;
    }).join('')}</ol>`;
  }

  function zeichnen(offenIdx) {
    const fertig = aktiv() === null;
    const i = offenIdx ?? aktiv();
    const w = i != null ? wahl[i] : null;
    const liste = fertig && ansicht === 'vorher' ? vorherListe() : aktuell();
    blatt.innerHTML = `${rand(fertig ? stufeAus(punkte(), a.max) : '')}<div class="blatt-inhalt">
      ${kopfHTML(k)}
      ${fertig && mitVorher ? umschalter(ansicht) : ''}
      <div class="tf-leiste-kopf" aria-hidden="true"><span>Satzanfang (Vorfeld)</span><span>Rest des Satzes</span></div>
      ${reihenHTML(liste, fertig ? -1 : i)}
      ${!fertig ? `<p class="sw-stand">${wahl.filter(Boolean).length} von ${a.saetze.length} Sätzen überarbeitet</p>` : ''}
      ${i != null ? `<div class="korrektur">
        <p class="blatt-label">Satz ${i + 2}: Welche Fassung passt am besten?</p>
        <div class="optionen lang" role="group" aria-label="Fassungen für Satz ${i + 2}">${opts[i].map((o, j) => optKnopf(o, j, w, bew[i]?.s, false, satzOhne(o.text))).join('')}</div>
      </div>` : ''}
      ${fertig ? `<p class="blatt-label abstand">${ansicht === 'vorher' ? 'Der Absatz vorher' : 'Der überarbeitete Absatz'}</p><p class="fassung${ansicht === 'vorher' ? '' : ' fertig'}">${esc(liste.filter(Boolean).map(satzOhne).join(' '))}</p>` : ''}
    </div>`;
  }

  function anfang() {
    k.sagen({
      kopf: 'Sorge für Abwechslung am Satzanfang.',
      inhalt: `<p>Links siehst du die Satzanfänge (Vorfelder) untereinander. Orange heißt: gleicher Anfang wie im Satz davor.</p>
        <p class="klein">Wähle für jeden Satz eine Fassung. Ins Vorfeld gehört, was an den vorigen Satz anknüpft. Neues steht hinten. Ein Versuch je Satz.</p>`,
    });
  }

  function waehlen(i, o) {
    wahl[i] = o;
    bew[i] = bewerteOption(o, Object.fromEntries(wahl.map((x, j) => [j + 2, x]).filter(([, x]) => x)), 'satz');
    ein[i] = eingesetzt(a.saetze[i].optionen, o, bew[i]);
    const fertig = aktiv() === null;
    ansicht = 'nachher';
    zeichnen(fertig ? null : i);
    const stufe = STUFE[bew[i].s];
    const inhalt = `<p>${esc(bew[i].erkl || 'Abwechslung und Anschluss stimmen: Der Satz knüpft vorn an und bringt das Neue hinten.')}</p>${bew[i].s === 'r' ? '' : `<p class="loesung-zeile">Eingesetzt: „${esc(satzOhne(ein[i].text))}“</p>`}`;
    if (fertig) {
      k.abschluss(stufeAus(punkte(), a.max), punkte(), `${inhalt}${mitVorher ? '<p class="klein">Mit „Vorher“ und „Nachher“ vergleichst du die Satzanfänge.</p>' : ''}`);
      return;
    }
    k.zwischen(stufe, inhalt, 'Nächster Satz', () => {
      zeichnen();
      anfang();
      blatt.querySelector('.korrektur .opt')?.focus({ preventScroll: true });
    });
  }

  blatt.addEventListener('click', (ev) => {
    const ans = ev.target.closest('[data-ansicht]');
    if (ans) { ansicht = ans.dataset.ansicht; zeichnen(); blatt.querySelector(`[data-ansicht="${ansicht}"]`)?.focus(); return; }
    const b = ev.target.closest('[data-opt]');
    const i = aktiv();
    if (b && i != null && !b.disabled) waehlen(i, opts[i][Number(b.dataset.opt)]);
  });

  zeichnen();
  anfang();
}

// ---------- Teil D: Absatz ordnen
function ordnen(k) {
  const { a, blatt } = k;
  const soll = a.karten.map((x) => x.id);
  const karte = (id) => a.karten.find((x) => x.id === id);
  const nummer = (id) => soll.indexOf(id);
  let ordnung;
  do { ordnung = mischen(soll); } while (ordnung.every((id, i) => id === soll[i]));
  let versuch = 1;
  let erg = null;
  const fest = new Set();
  const halb = new Set();
  let fertig = false;

  const punkte = () => fest.size + 0.5 * halb.size;
  const beweglich = (id) => !fertig && !fest.has(id) && !halb.has(id);

  // Feste Karten bleiben an ihrem Platz, die anderen rücken in der gezogenen Reihenfolge nach
  function setzen(neu) {
    const lose = neu.filter((id) => !fest.has(id));
    ordnung = soll.map((id, i) => (fest.has(id) && ordnung[i] === id ? id : null)).map((x) => x ?? lose.shift());
  }

  function signalHTML(x) {
    const stellen = x.regeln.filter((r) => r.wort && ['K2', 'K3', 'K4'].includes(r.k))
      .map((r) => wortStelle(x.text, r.wort)).filter(Boolean).sort((p, q) => p[0] - q[0]);
    let out = '';
    let pos = 0;
    for (const [s, e] of stellen) {
      if (s < pos) continue;
      out += esc(x.text.slice(pos, s)) + `<mark class="tf-signal">${esc(x.text.slice(s, e))}</mark>`;
      pos = e;
    }
    return out + esc(x.text.slice(pos));
  }

  function hinweise(x) {
    return x.regeln.map((r) => {
      if (r.k === 'K2') return `„${r.wort}“ → ${r.ziel} (Satz ${nummer([].concat(r.ref)[0]) + 1})`;
      if (r.k === 'K3') {
        const refs = [].concat(r.ref).map((x) => nummer(x) + 1);
        return `„${r.wort}“ → Satz ${refs.join(' und ')} (braucht ${r.direkt === false ? 'davor' : 'direkt davor'} ${r.was})`;
      }
      if (r.k === 'K4' && r.nach) return `„${r.wort}“ → nach Satz ${nummer(r.nach) + 1}`;
      if (r.k === 'K1') return `Einstieg: nennt ${r.was}`;
      if (r.k === 'K5') return `„${r.wort}“ → Zusammenfassung oder Folgerung am Ende`;
      return null;
    }).filter(Boolean);
  }

  function kartenHTML() {
    const liste = fertig ? soll : ordnung;
    return `<div class="tf-stapel${fertig ? ' loesung' : ''}">
      ${fertig ? '<svg class="tf-linien" aria-hidden="true"></svg>' : ''}
      <ol class="tf-karten" data-ziel="linie" aria-label="Sätze in deiner Reihenfolge">${liste.map((id, pos) => {
        const x = karte(id);
        const b = nummer(id);
        const zieh = beweglich(id);
        let cls = 'tf-karte';
        let marke = '';
        if (fertig) {
          const s = fest.has(id) ? 'richtig' : halb.has(id) ? 'moeglich' : 'fehler';
          cls += ` s-${s}`;
          marke = `<span class="tf-marke s-${s}" aria-label="${s === 'richtig' ? 'im ersten Versuch richtig' : s === 'moeglich' ? 'im zweiten Versuch richtig' : 'nicht richtig gelegt'}">${ZEICHEN[s]}</span>`;
        } else if (fest.has(id)) cls += ' fest';
        else if (erg && !erg[id].richtig) cls += ' falsch';
        return `<li class="${cls}" data-b="${b}"${zieh ? ' data-zieh' : ''}>
          <span class="tf-pos">${pos + 1}</span>
          <div class="tf-karte-text">
            <p>${fertig ? signalHTML(x) : esc(x.text)}</p>
            ${!fertig && erg && !erg[id].richtig && !fest.has(id) ? `<p class="tf-karte-hinweis">${esc(erg[id].text)}</p>` : ''}
            ${fertig ? `<ul class="tf-verweise">${hinweise(x).map((h) => `<li>${esc(h)}</li>`).join('')}</ul>` : ''}
          </div>
          ${zieh ? `<span class="tf-schieben">
            <button type="button" class="tf-hoch" data-schieben="-1" data-id="${id}" aria-label="Karte ${pos + 1} nach oben"${pos === 0 ? ' disabled' : ''}><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M6 15l6-6 6 6" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
            <button type="button" class="tf-runter" data-schieben="1" data-id="${id}" aria-label="Karte ${pos + 1} nach unten"${pos === liste.length - 1 ? ' disabled' : ''}><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
          </span>` : marke}
        </li>`;
      }).join('')}</ol>
    </div>`;
  }

  function zeichnen() {
    blatt.innerHTML = `${rand(fertig ? stufeAus(punkte(), a.max) : '')}<div class="blatt-inhalt">
      ${kopfHTML(k)}
      <p class="blatt-label">${fertig ? 'Die Lösung: Woran man die Reihenfolge erkennt' : versuch === 1 ? 'Bring die Sätze in eine logische Reihenfolge' : 'Zweiter Versuch: Die grünen Karten bleiben liegen'}</p>
      ${kartenHTML()}
      ${!fertig ? '<div class="zeile"><button type="button" class="btn pri" id="pruefen">Prüfen</button></div>' : ''}
    </div>`;
    if (fertig) {
      const box = blatt.querySelector('.tf-stapel');
      const malen = () => linienZeichnen(box);
      requestAnimationFrame(malen);
      new ResizeObserver(malen).observe(box);
    }
  }

  // Bögen links neben den Karten: von der Karte mit dem Signalwort zur Karte, auf die es verweist
  function linienZeichnen(box) {
    const svg = box.querySelector('.tf-linien');
    if (!svg) return;
    const b = box.getBoundingClientRect();
    const W = parseFloat(getComputedStyle(box).paddingLeft) || 44;
    svg.setAttribute('width', W);
    svg.setAttribute('height', b.height);
    svg.setAttribute('viewBox', `0 0 ${W} ${b.height}`);
    const karten = [...box.querySelectorAll('.tf-karte')];
    const mitte = (i) => { const r = karten[i].getBoundingClientRect(); return r.top - b.top + r.height / 2; };
    const liste = verbindungen(a.karten);
    // Ankommende Pfeile je Karte: der längste kommt oben an, damit sich keine Linien kreuzen
    const ein = {};
    [...liste].sort((p, q) => (q.von - q.nach) - (p.von - p.nach)).forEach((v) => { (ein[v.nach] ||= []).push(v); });
    svg.innerHTML = liste.map((v) => {
      const y1 = Math.round(mitte(v.von) - 10) + 0.5;
      const y2 = Math.round(mitte(v.nach) + 10 + ein[v.nach].indexOf(v) * 12) + 0.5;
      const bahn = Math.max(4, W - 14 * (v.von - v.nach)) + 0.5;
      const n = nadel(W, y2, 1, 0, 11, 5);
      return pfeilG('tf-bogen', `M${W - 2} ${y1} H${bahn} V${y2} H${n.kx}`, n.d, [W - 2, y1]);
    }).join('');
  }

  function anfang() {
    k.sagen({
      kopf: 'Welcher Satz kommt zuerst?',
      inhalt: `<p>Zieh die Karten in eine logische Reihenfolge oder verschiebe sie mit den Pfeilen. Dann „Prüfen“.</p>
        <p class="klein">Achte auf Wörter wie er, dort, das, deshalb oder schließlich. Sie verraten, welcher Satz davor stehen muss.</p>`,
    });
  }

  function pruefen() {
    erg = pruefeOrdnung(a.karten, ordnung);
    const richtigJetzt = ordnung.filter((id) => erg[id].richtig && !fest.has(id));
    if (versuch === 1) {
      richtigJetzt.forEach((id) => fest.add(id));
      if (fest.size === soll.length) { fertig = true; zeichnen(); k.abschluss('richtig', punkte(), '<p>Alle fünf Karten liegen im ersten Versuch richtig. Unten siehst du, woran man die Reihenfolge erkennt.</p>'); return; }
      versuch = 2;
      zeichnen();
      const n = fest.size;
      k.sagen({
        stufe: n >= 3 ? 'moeglich' : 'fehler', kopf: `${n} von ${soll.length} Karten liegen richtig.`, stimmung: 'nachdenklich',
        inhalt: `<p>Die rot markierten Karten liegen noch falsch. Unter jeder steht, was nicht passt.</p>
          <p class="klein">Zweiter Versuch: Die grünen Karten bleiben liegen. Ordne nur die anderen neu und prüfe noch einmal.</p>`,
      });
      rueckZeigen(k.rueck);
      return;
    }
    richtigJetzt.forEach((id) => halb.add(id));
    fertig = true;
    zeichnen();
    const p = punkte();
    const falsch = soll.length - fest.size - halb.size;
    k.abschluss(stufeAus(p, a.max), p, `<p>${halb.size ? `Im zweiten Versuch ${halb.size === 1 ? 'kam eine Karte' : `kamen ${halb.size} Karten`} dazu.` : ''}${falsch ? ` ${falsch === 1 ? 'Eine Karte liegt' : `${falsch} Karten liegen`} noch falsch.` : ''}</p>
      <p class="klein">Links verbinden Bögen jeden Satz mit dem Satz, auf den er verweist. Die Signalwörter sind markiert.</p>`);
  }

  ziehbar(blatt, (b, art, pos) => {
    if (art !== 'linie' || fertig) return;
    const id = soll[b];
    const rest = ordnung.filter((x) => x !== id);
    rest.splice(pos, 0, id);
    setzen(rest);
    zeichnen();
  });

  blatt.addEventListener('click', (ev) => {
    if (ev.target.closest('#pruefen')) { pruefen(); return; }
    const s = ev.target.closest('[data-schieben]');
    if (!s || s.disabled) return;
    const id = s.dataset.id;
    const richtung = Number(s.dataset.schieben);
    const i = ordnung.indexOf(id);
    let j = i + richtung;
    while (j >= 0 && j < ordnung.length && fest.has(ordnung[j])) j += richtung;
    if (j < 0 || j >= ordnung.length) return;
    const neu = [...ordnung];
    [neu[i], neu[j]] = [neu[j], neu[i]];
    ordnung = neu;
    zeichnen();
    const knopf = blatt.querySelector(`[data-id="${id}"][data-schieben="${richtung}"]`);
    (knopf && !knopf.disabled ? knopf : blatt.querySelector(`[data-id="${id}"][data-schieben]:not(:disabled)`))?.focus({ preventScroll: true });
  });

  zeichnen();
  anfang();
}
