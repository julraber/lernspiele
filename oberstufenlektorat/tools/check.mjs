// Prüft die Aufgaben und die Bewertung der offenen Eingabe: node tools/check.mjs
import { AUFGABEN, TEILE } from '../js/aufgaben-was-passt.js';
import { bewerteOffen, bewerteAuswahl, optionen, norm } from '../js/pruefen.js';

let fehler = 0;
const fail = (m) => { fehler++; console.log('FEHLER: ' + m); };
const ids = new Set();
for (const a of AUFGABEN) {
  if (ids.has(a.id)) fail(`${a.id}: doppelte Kennung`);
  ids.add(a.id);
  if (!TEILE.some((t) => t.id === a.teil)) fail(`${a.id}: unbekannter Teil ${a.teil}`);
  if (!a.satz && !a.frage) fail(`${a.id}: weder satz noch frage`);
  if (a.satz && !a.satz.includes('___')) fail(`${a.id}: keine Lücke ___ im Satz`);
  if (!a.richtig?.length) fail(`${a.id}: keine richtige Antwort`);
  if (a.offen && a.teil === 'a' && !a.bezug) fail(`${a.id}: bezug fehlt`);
  if (a.offen && a.teil === 'b' && !a.form) fail(`${a.id}: form fehlt`);
  const alle = [...a.richtig, ...Object.keys(a.moeglich || {}), ...Object.keys(a.fehler || {})].map(norm);
  if (new Set(alle).size !== alle.length) fail(`${a.id}: eine Antwort steht in zwei Listen`);
  for (const o of optionen(a)) if (bewerteAuswahl(a, o).stufe === 'unbekannt') fail(`${a.id}: Option ohne Bewertung`);
  if (a.offen) for (const r of a.richtig) if (bewerteOffen(a, ` ${r.toUpperCase()} `).stufe !== 'richtig') fail(`${a.id}: „${r}“ wird offen nicht erkannt`);
}
if (AUFGABEN.length !== 20) fail(`20 Aufgaben erwartet, ${AUFGABEN.length} gefunden`);

const fall = (id, eingabe, erwartet, opt) => {
  const a = AUFGABEN.find((x) => x.id === id);
  const e = bewerteOffen(a, eingabe, opt);
  const ok = e.stufe === erwartet;
  if (!ok) fail(`${id} „${eingabe}“: ${e.stufe} statt ${erwartet}`);
  console.log(`${ok ? 'ok ' : '!! '} ${id} ${JSON.stringify(eingabe).padEnd(12)} → ${e.stufe}${e.vorschlag ? ' (' + e.vorschlag + ')' : ''}${e.text ? ': ' + e.text : ''}`);
};
fall('wpz-01', 'Von ', 'richtig');
fall('wpz-01', 'um', 'fehler');
fall('wpz-01', 'vom', 'tippfehler');
fall('wpz-05', 'auff', 'tippfehler');
fall('wpz-06', 'gegen', 'fehler');
fall('wpz-06', 'darüber', 'wortart');
fall('wpz-04', 'an', 'moeglich');
fall('wpz-14', 'trift', 'tippfehler');
fall('wpz-14', 'treffen', 'form');
fall('wpz-14', 'trif', 'tippfehler');
fall('wpz-14', 'entscheidet', 'unbekannt');
fall('wpz-14', 'fällt', 'richtig');
fall('wpz-12', 'äussert', 'richtig');
fall('wpz-12', 'formuliert', 'unbekannt');
fall('wpz-11', 'erbringt', 'unbekannt');
fall('wpz-15', 'führen', 'form');
fall('wpz-15', 'macht', 'fehler');
fall('wpz-15', 'mach', 'tippfehler');
fall('wpz-10', 'übernimmt', 'unbekannt');
console.log(fehler ? `\n${fehler} Fehler` : '\nAlles in Ordnung.');
process.exit(fehler ? 1 : 0);
