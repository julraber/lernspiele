// Prüft die Aufgaben der Abteilung „Textfluss“: node tools/check-textfluss.mjs [--zeigen]
// --zeigen gibt alle erzeugten Rückmeldungen aus (Teil A: jedes Nomen für jedes Pronomen, Teil D: Regeltexte), zum Gegenlesen.
import { AUFGABEN, TEILE, KOMPASS } from '../js/aufgaben-textfluss.js';
import {
  zerlegen, klartext, passt, bewerteBezug, punkteBezug, nachher, pfeilZiel,
  beziehung, bewerteOption, einsatzText, fuellen, vorfeld, satzOhne, leiste,
  pruefeOrdnung, regelOk, regelText, verbindungen, wortStelle,
} from '../js/textfluss-regeln.js';

const zeigen = process.argv.includes('--zeigen');
const fehler = [];
const pruefe = (ok, msg) => { if (!ok) fehler.push(msg); };
const zeilen = [];
const out = (t = '') => zeilen.push(t);
const ids = new Set();
const ZEICHEN = { r: '✔', m: '◐', f: '✘' };
const zaehle = (hay, nadel) => hay.split(nadel).length - 1;

function optionenPruefen(name, optionen, min = 3, max = 4) {
  pruefe(optionen.some((o) => o.s === 'r'), `${name}: keine richtige Option`);
  pruefe(optionen.length >= min && optionen.length <= max, `${name}: ${optionen.length} Optionen`);
  pruefe(new Set(optionen.map((o) => o.text)).size === optionen.length, `${name}: doppelte Option`);
  for (const o of optionen) {
    pruefe(o.s === 'r' || o.erkl, `${name}: „${o.text}“ ohne Erklärung`);
    pruefe(!/!/.test(o.erkl || ''), `${name}: Ausrufezeichen`);
  }
}

for (const a of AUFGABEN) {
  pruefe(!ids.has(a.id), `${a.id}: doppelte id`);
  ids.add(a.id);
  pruefe(TEILE.some((t) => t.id === a.teil), `${a.id}: unbekannter Teil`);
  pruefe(a.merke, `${a.id}: kein „So geht’s“`);
  out(`\n=== ${a.id} ${a.titel} (${a.max} Punkte)`);

  if (a.art === 'bezug') {
    const st = zerlegen(a.text);
    const nrs = st.filter((s) => s.art === 'p').map((s) => s.nr);
    const nomenIds = new Set(st.filter((s) => s.art === 'n').map((s) => s.id));
    pruefe(JSON.stringify(nrs) === JSON.stringify(Object.keys(a.pronomen).map(Number)), `${a.id}: Pronomen im Text passen nicht zu pronomen`);
    for (const id of Object.keys(a.nomen)) pruefe(nomenIds.has(id), `${a.id}: Nomen ${id} nicht im Text`);
    for (const id of nomenIds) pruefe(a.nomen[id], `${a.id}: Nomen ${id} ohne Merkmale`);
    pruefe(a.max === punkteBezug(a), `${a.id}: max stimmt nicht`);
    const plain = klartext(a.text);
    out(plain);
    for (const [nr, p] of Object.entries(a.pronomen)) {
      const name = `${a.id} [${nr}]`;
      const pi = st.findIndex((s) => s.nr === Number(nr));
      if (p.bezug) {
        pruefe(a.nomen[p.bezug], `${name}: Bezug ${p.bezug} unbekannt`);
        pruefe(passt(a.nomen[p.bezug], p), `${name}: richtiger Bezug passt grammatisch nicht`);
        pruefe(p.richtig, `${name}: kein Text für richtig`);
        pruefe(pfeilZiel(st, pi, p.bezug) >= 0, `${name}: kein Pfeilziel`);
      } else {
        for (const k of [p.gemeint, ...p.kandidaten]) pruefe(a.nomen[k], `${name}: Kandidat ${k} unbekannt`);
        pruefe(p.kandidaten.includes(p.gemeint), `${name}: gemeint fehlt in kandidaten`);
        for (const k of p.kandidaten) pruefe(passt(a.nomen[k], p), `${name}: Kandidat ${k} passt grammatisch nicht`);
        pruefe(zaehle(plain, p.ersetzt) === 1, `${name}: „${p.ersetzt}“ kommt nicht genau einmal vor`);
        optionenPruefen(name, p.reparatur);
      }
      out(`  [${nr}] ${p.bezug ? `eindeutig → ${a.nomen[p.bezug][2]}` : `unklar (${p.warum})`}`);
      for (const ant of ['unklar', ...Object.keys(a.nomen)]) {
        const b = bewerteBezug(a, nr, ant);
        pruefe(b.text, `${name}: leere Rückmeldung für ${ant}`);
        if (zeigen) out(`    ${ZEICHEN[b.s]} ${ant === 'unklar' ? 'unklar' : a.nomen[ant][2]} · ${b.code}: ${b.text}`);
      }
      if (!p.bezug && zeigen) for (const o of p.reparatur) out(`    Reparatur ${ZEICHEN[o.s]} ${o.text}${o.erkl ? ` → ${o.erkl}` : ''}`);
    }
    const n = nachher(a);
    const ersetzt = n.filter((x) => x.neu).length;
    pruefe(ersetzt === Object.values(a.pronomen).filter((p) => !p.bezug).length, `${a.id}: Nachher-Text ersetzt nicht alle Stellen`);
    out(`  Nachher: ${n.map((x) => (x.neu ? `[${x.text}]` : x.text)).join('')}`);
  }

  if (a.art === 'verknuepfung') {
    const nrs = [...a.text.matchAll(/\[(\d)\]/g)].map((m) => m[1]);
    pruefe(JSON.stringify(nrs) === JSON.stringify(Object.keys(a.luecken)), `${a.id}: Lücken im Text passen nicht`);
    const richtig = {};
    for (const [nr, opts] of Object.entries(a.luecken)) {
      optionenPruefen(`${a.id} Lücke ${nr}`, opts, 4, 4);
      for (const o of opts) {
        const b = beziehung(o);
        pruefe(b, `${a.id} Lücke ${nr}: keine Beziehung für „${o.text}“`);
        if (o.abh) pruefe(a.luecken[o.abh.luecke] && o.abh.luecke !== Number(nr), `${a.id} Lücke ${nr}: Abhängigkeit ungültig`);
        if (zeigen) out(`  ${nr} ${ZEICHEN[o.s]} ${o.text}  [${b?.wort} = ${b?.rel}]${o.erkl ? ` → ${o.erkl}` : ''}${o.abh ? ` (wenn Lücke ${o.abh.luecke} „${o.abh.beginnt}“: ${ZEICHEN[o.abh.s]})` : ''}`);
      }
      richtig[nr] = einsatzText(opts.find((o) => o.s === 'r'));
    }
    // Abhängigkeit greift?
    for (const [nr, opts] of Object.entries(a.luecken)) for (const o of opts.filter((x) => x.abh)) {
      const ausloeser = a.luecken[o.abh.luecke].find((x) => einsatzText(x).startsWith(o.abh.beginnt));
      pruefe(ausloeser && bewerteOption(o, { [o.abh.luecke]: ausloeser }).s === o.abh.s, `${a.id} Lücke ${nr}: Abhängigkeit greift nicht`);
    }
    out(`  Fertig: ${fuellen(a.text, richtig)}`);
  }

  if (a.art === 'satzanfang') {
    pruefe(a.start.includes('|'), `${a.id}: Startsatz ohne Vorfeld`);
    a.saetze.forEach((s, i) => {
      const name = `${a.id} Satz ${i + 2}`;
      optionenPruefen(name, s.optionen);
      for (const o of s.optionen) pruefe(zaehle(o.text, '|') === 1, `${name}: „${o.text}“ ohne Vorfeld-Strich`);
      if (s.vorher) pruefe(s.vorher.includes('|'), `${name}: vorher ohne Vorfeld-Strich`);
      for (const o of s.optionen.filter((x) => x.abh)) {
        const ausl = a.saetze[o.abh.satz - 2]?.optionen.find((x) => x.text.startsWith(o.abh.beginnt));
        pruefe(ausl && bewerteOption(o, { [o.abh.satz]: ausl }, 'satz').s === o.abh.s, `${name}: Abhängigkeit greift nicht`);
      }
      if (zeigen) for (const o of s.optionen) out(`  ${i + 2} ${ZEICHEN[o.s]} ${satzOhne(o.text)}${o.erkl ? ` → ${o.erkl}` : ''}`);
    });
    const vor = [a.start, ...a.saetze.map((s) => s.vorher || null)];
    const nach = [a.start, ...a.saetze.map((s) => s.optionen.find((o) => o.s === 'r').text)];
    out(`  Leiste vorher: ${leiste(vor).map((x) => x.vorfeld || '—').join(' / ')}`);
    out(`  Leiste nachher: ${leiste(nach).map((x) => x.vorfeld).join(' / ')}`);
    pruefe(!leiste(nach).some((x) => x.gleich), `${a.id}: Musterlösung wiederholt einen Satzanfang`);
    out(`  Fertig: ${nach.map(satzOhne).join(' ')}`);
  }

  if (a.art === 'ordnen') {
    pruefe(a.karten.length === 5, `${a.id}: nicht fünf Karten`);
    const kids = a.karten.map((k) => k.id);
    const soll = Object.fromEntries(Object.entries(pruefeOrdnung(a.karten, kids)).map(([k, v]) => [k, v.richtig]));
    pruefe(Object.values(soll).every(Boolean), `${a.id}: richtige Reihenfolge wird nicht als richtig erkannt`);
    for (const k of a.karten) for (const r of k.regeln) {
      pruefe(regelOk(r, k.id, kids), `${a.id} ${k.id}: Regel ${r.k} in der richtigen Reihenfolge verletzt`);
      for (const ref of [].concat(r.ref || [], r.nach || [], r.vor || [])) pruefe(kids.includes(ref), `${a.id} ${k.id}: Verweis ${ref} unbekannt`);
      if (r.wort) pruefe(wortStelle(k.text, r.wort), `${a.id} ${k.id}: „${r.wort}“ nicht im Text`);
      if (zeigen) out(`  ${k.id} ${r.k}: ${regelText(r, k, a.karten)}`);
    }
    out(`  Reihenfolge: ${a.karten.map((k) => k.text).join(' ')}`);
    // Alle 120 Reihenfolgen: jede falsch liegende Karte bekommt eine Rückmeldung
    let allgemein = 0;
    let falschGesamt = 0;
    const perm = (l) => (l.length < 2 ? [l] : l.flatMap((x, i) => perm([...l.slice(0, i), ...l.slice(i + 1)]).map((r) => [x, ...r])));
    for (const ord of perm(kids)) {
      const erg = pruefeOrdnung(a.karten, ord);
      for (const [id, e] of Object.entries(erg)) {
        if (e.richtig) continue;
        falschGesamt++;
        pruefe(e.text, `${a.id}: keine Rückmeldung für ${id} in ${ord.join('')}`);
        if (e.text.startsWith('Diese Karte')) allgemein++;
      }
    }
    out(`  Verbindungen: ${verbindungen(a.karten).map((v) => `${v.von + 1}→${v.nach + 1} „${v.woerter.join(', ')}“`).join(', ')}`);
    out(`  Allgemeine Rückmeldung bei ${allgemein} von ${falschGesamt} falsch liegenden Karten (alle Reihenfolgen)`);
  }
}

pruefe(KOMPASS.length === 8, 'Kompass unvollständig');
const punkte = AUFGABEN.reduce((s, a) => s + a.max, 0);
if (zeigen || fehler.length) console.log(zeilen.join('\n'));
for (const f of fehler) console.log(`FEHLER: ${f}`);
console.log(`\n${AUFGABEN.length} Aufgaben, ${punkte} Punkte. ${fehler.length ? `${fehler.length} Fehler.` : 'Alles in Ordnung.'}`);
process.exit(fehler.length ? 1 : 0);
