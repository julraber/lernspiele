// Prüft alle Szenen: Antworten passend, Lücken vollständig, Bilder zeichenbar.
// Aufruf: node tools/check.mjs
import { SCENES, resultSentence } from '../js/scenes.js';
import { WER, WANN, VERBEN, buildSentence, drawBaukasten } from '../js/baukasten.js';

let errors = 0;
const fail = (id, msg) => {
  errors++;
  console.log(`✗ ${id}: ${msg}`);
};

const ids = new Set();
for (const s of SCENES) {
  if (ids.has(s.id)) fail(s.id, 'doppelte id');
  ids.add(s.id);
  if (!/\[.+?\]/.test(s.sentence)) fail(s.id, 'kein markiertes Wort');
  for (const after of [false, true]) {
    let actors;
    try {
      actors = s.draw(after, s.build ? { floors: s.build.need } : undefined);
    } catch (e) {
      fail(s.id, `Bild ${after ? 'nachher' : 'vorher'} wirft Fehler: ${e.message}`);
      continue;
    }
    const keys = actors.map((a) => a.k);
    const dup = keys.filter((k, i) => keys.indexOf(k) !== i);
    if (dup.length) fail(s.id, `doppelte Bildteile ${dup.join(', ')}`);
    for (const a of actors) if (!a.svg || a.svg.includes('undefined') || a.svg.includes('NaN')) fail(s.id, `Bildteil ${a.k} kaputt`);
  }
  const refs = s.draw(false, s.build ? { floors: s.build.min } : undefined).filter((a) => a.ref).map((a) => a.ref);
  for (const a of s.ask) {
    if (a.type === 'ref') {
      for (const r of [].concat(a.answer)) if (!refs.includes(r)) fail(s.id, `Bezug ${r} ist im Bild nicht antippbar`);
    } else if (!a.options.includes(a.answer)) fail(s.id, `Antwort ${a.answer} fehlt bei ${a.label}`);
  }
  const kind = s.kind || 'gap';
  if (kind === 'gap' || kind === 'build') {
    const gaps = (s.gap.match(/\{\}/g) || []).length;
    if (gaps !== s.answers.length) fail(s.id, `${gaps} Lücken, aber ${s.answers.length} Antworten`);
    if (!s.hint) fail(s.id, 'kein Tipp');
  }
  if (kind === 'build' && !(s.build.need > s.build.min && s.build.need <= s.build.max)) fail(s.id, 'Bauwerte passen nicht');
  if (resultSentence(s).includes('{}')) fail(s.id, 'Ergebnissatz unvollständig');
}

let n = 0;
for (const w of WER) for (const t of WANN) for (const v of Object.keys(VERBEN)) for (const h of [0, 1, 2, 3]) {
  const r = buildSentence(w.id, t.id, v, h);
  if (/undefined|\s\s/.test(r.text)) fail('baukasten', r.text);
  if (drawBaukasten(w.id, v, h).some((a) => !a.svg)) fail('baukasten', 'Bild kaputt');
  n++;
}

console.log(errors ? `\n${errors} Fehler` : `Alles in Ordnung: ${SCENES.length} Szenen, ${n} Baukasten-Sätze`);
process.exit(errors ? 1 : 0);
