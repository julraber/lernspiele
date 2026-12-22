// Prüft alle Hinweise: Antworten, Bezüge, Maskulinprobe und Bilder. Aufruf: node tools/check.mjs
import { CLUES, ARTEN, FAELLE, ARTIKEL, drawClue, markedWord, HERO, ENDING, HINT_REF } from '../js/scenes.js';
import { staticScene } from '../js/stage.js';
import { ADULTS, SUSPECTS, CULPRIT, FEATURES } from '../js/world.js';

const errors = [];
const err = (h, m) => errors.push(`${h.id}: ${m}`);
const ids = new Set();
for (const h of CLUES) {
  if (ids.has(h.id)) err(h, 'doppelte id');
  ids.add(h.id);
  if ((h.text.match(/\[/g) || []).length !== 1) err(h, 'genau ein markiertes Wort nötig');
  if (!ARTEN.includes(h.art)) err(h, 'unbekannte Art ' + h.art);
  if (!FAELLE.includes(h.fall)) err(h, 'unbekannter Fall ' + h.fall);
  const pm = h.probe.match(/\[([^\s\]]+)/);
  if (!pm) err(h, 'Probe ohne [ ]');
  else if (ARTIKEL[pm[1].toLowerCase()] !== h.fall) err(h, `Probe zeigt ${pm[1]}, Fall ist ${h.fall}`);
  if ((h.gap.match(/\{\}/g) || []).length !== 1) err(h, 'Lücke braucht genau ein {}');
  if (!h.options.includes(h.answer)) err(h, 'Antwort fehlt in den Optionen');
  if (new Set(h.options).size !== h.options.length) err(h, 'doppelte Optionen');
  if (h.ref && !HINT_REF[h.art]) err(h, 'Bezug ohne Tipp für ' + h.art);
  for (const after of [false, true]) {
    const actors = drawClue(h, after);
    const keys = actors.map((a) => a.k);
    if (new Set(keys).size !== keys.length) err(h, 'doppelte Schlüssel ' + keys.join(','));
    for (const a of actors) if (![a.x, a.y, a.s].every(Number.isFinite)) err(h, 'Position fehlt bei ' + a.k);
    const svg = staticScene(h.bg, actors, null);
    if (/undefined|NaN/.test(svg)) err(h, 'undefined/NaN im Bild');
    if (h.ref) {
      const refs = [].concat(h.ref);
      if (!refs.some((r) => actors.some((a) => a.ref === r))) err(h, 'Bezug nicht im Bild: ' + refs);
    }
  }
  if (!markedWord(h.text)) err(h, 'kein Wort markiert');
}
for (const sc of [HERO, ENDING]) if (/undefined|NaN/.test(staticScene(sc.bg, sc.actors, null))) errors.push('HERO/ENDING kaputt');
// Gegenüberstellung: am Ende darf nur der Täter übrig bleiben, und jedes Merkmal schließt jemanden aus
const feats = CLUES.filter((h) => h.feature).map((h) => h.feature);
if (feats.length !== 5 || feats.some((f) => !FEATURES[f])) errors.push('Merkmale fehlen: ' + feats);
const left = SUSPECTS.filter((id) => feats.every((f) => FEATURES[f].has(ADULTS[id])));
if (left.length !== 1 || left[0] !== CULPRIT) errors.push('Am Ende bleiben übrig: ' + left);
let alive = [...SUSPECTS];
for (const f of feats) {
  const next = alive.filter((id) => FEATURES[f].has(ADULTS[id]));
  if (next.length === alive.length) errors.push(`Merkmal ${f} schließt niemanden aus`);
  alive = next;
}
const count = (k) => CLUES.reduce((m, h) => ((m[h[k]] = (m[h[k]] || 0) + 1), m), {});
if (errors.length) {
  console.log(errors.join('\n'));
  process.exit(1);
}
console.log('Arten:', JSON.stringify(count('art')));
console.log('Fälle:', JSON.stringify(count('fall')));
console.log(`Alles in Ordnung: ${CLUES.length} Hinweise, Täter eindeutig.`);
