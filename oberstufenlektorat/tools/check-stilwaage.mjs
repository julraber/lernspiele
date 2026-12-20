// Prüft die Aufgaben der Stilwaage: node tools/check-stilwaage.mjs [--zeigen]
// --zeigen gibt jeden Satz mit allen ✔-, ◐- und ✘-Fassungen aus, zum Gegenlesen.
import { AUFGABEN, TEILE, VERBEN } from '../js/aufgaben-stilwaage.js';
import { zerlegen, zusammensetzen, ersatzVon, optionLabel, erklaerung, neigung, NEIGUNG } from '../js/stilwaage-regeln.js';

const zeigen = process.argv.includes('--zeigen');
const fehler = [];
const pruefe = (ok, msg) => { if (!ok) fehler.push(msg); };
const zeilen = [];
const ids = new Set();
const benutzt = new Set();
const STUFE = { r: '✔', m: '◐', f: '✘' };

function optionenPruefen(name, optionen, minimal = 3) {
  pruefe(optionen.some((o) => o.s === 'r'), `${name}: keine richtige Option`);
  pruefe(optionen.length >= minimal && optionen.length <= 4, `${name}: ${optionen.length} Optionen`);
  const labels = optionen.map(optionLabel);
  pruefe(new Set(labels).size === labels.length, `${name}: doppelte Option`);
  for (const o of optionen) {
    pruefe(['r', 'm', 'f'].includes(o.s), `${name}: unbekannte Stufe`);
    pruefe(o.s === 'r' || o.erkl, `${name}: ${optionLabel(o)} ohne Erklärung`);
    pruefe(!o.v || VERBEN[o.v], `${name}: unbekanntes Verb ${o.v}`);
    if (o.v) benutzt.add(o.v);
    pruefe(!/[!]/.test(o.erkl || ''), `${name}: Ausrufezeichen in Erklärung`);
  }
}

for (const a of AUFGABEN) {
  pruefe(!ids.has(a.id), `${a.id}: doppelte id`);
  ids.add(a.id);
  pruefe(TEILE.some((t) => t.id === a.teil), `${a.id}: unbekannter Teil`);
  pruefe(a.merke, `${a.id}: So geht’s fehlt`);
  if (a.art === 'stellen') {
    const st = zerlegen(a.text);
    const marken = st.filter((s) => s.art === 'm');
    const mids = marken.map((s) => s.id);
    pruefe(new Set(mids).size === mids.length, `${a.id}: Stelle doppelt markiert`);
    pruefe(mids.join() === Object.keys(a.stellen).join(), `${a.id}: Markierungen ${mids} passen nicht zu den Stellen ${Object.keys(a.stellen)}`);
    pruefe(!/[[\]|]/.test(zusammensetzen(st)), `${a.id}: Markierung kaputt`);
    for (const s of marken) optionenPruefen(`${a.id} ${s.id}`, a.stellen[s.id]);
    // Fassung mit allen ersten ✔
    const ersatz = Object.fromEntries(marken.map((s) => [s.id, ersatzVon(a.stellen[s.id].find((o) => o.s === 'r'), s.wort)]));
    const fertig = zusammensetzen(st, ersatz);
    pruefe(/^[A-ZÄÖÜ]/.test(fertig) && /[.]$/.test(fertig) && !/\s[,.]|\s{2}/.test(fertig), `${a.id}: fertiger Text fehlerhaft: ${fertig}`);
    zeilen.push(`${a.id} ${a.titel} (${marken.length} Stellen)\n  ${fertig}`);
    if (zeigen) {
      for (const s of marken) {
        for (const o of a.stellen[s.id]) {
          const t = zusammensetzen(st, { [s.id]: ersatzVon(o, s.wort) });
          zeilen.push(`    ${s.id} ${STUFE[o.s]} ${optionLabel(o).padEnd(28)} ${t}`);
        }
      }
    }
  } else {
    pruefe((a.satz.match(/___/g) || []).length === 1, `${a.id}: Satz braucht genau eine Lücke`);
    pruefe(a.wer && a.zitat, `${a.id}: Quelle fehlt`);
    optionenPruefen(a.id, a.optionen, 4);
    pruefe(a.optionen.every((o) => o.v), `${a.id}: jede Option braucht ein Verb`);
    zeilen.push(`${a.id} ${a.titel}\n  ${a.wer}: „${a.zitat}“`);
    for (const o of a.optionen) zeilen.push(`    ${STUFE[o.s]} ${a.satz.replace('___', o.text)}${zeigen ? `\n        ${erklaerung(o, VERBEN)}` : ''}`);
  }
}

// Waage
pruefe(neigung([], 3) === -NEIGUNG, 'Waage: Anfang');
pruefe(neigung(['r', 'r', 'r'], 3) === NEIGUNG, 'Waage: alles richtig');
pruefe(neigung(['m', 'm'], 2) === 0, 'Waage: alles halb');

const unbenutzt = Object.keys(VERBEN).filter((v) => !benutzt.has(v));
const summe = AUFGABEN.reduce((s, a) => s + a.max, 0);
console.log(zeilen.join('\n'));
if (unbenutzt.length) console.log(`\nNicht verwendete Verben: ${unbenutzt.join(', ')}`);
if (fehler.length) {
  console.log(`\n${fehler.length} Fehler:\n- ${fehler.join('\n- ')}`);
  process.exit(1);
}
console.log(`\n${AUFGABEN.length} Aufgaben, ${summe} Punkte. Alles in Ordnung.`);
