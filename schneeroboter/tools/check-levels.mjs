// Prüft alle Level: lösbar, Musterlösung gewinnt, Fehlersuche-Programm scheitert.
import { LEVELS } from '../js/levels.js';
import { parseMap, parseProgram, simulate, shortestArrowPath, countBlocks } from '../js/engine.js';
let bad = 0;
for (const l of LEVELS) {
  const map = parseMap(l.map);
  const widths = new Set(l.map.map((r) => r.length));
  const best = shortestArrowPath(map);
  let line = `${String(l.number).padStart(2)} ${l.title.padEnd(26)} ${map.w}x${map.h} pfeile=${best ? best.length : 'UNLÖSBAR'} ${best || ''}`;
  if (widths.size > 1 || !best || !map.start || !map.station) bad++, (line += '  << KARTE');
  if (l.ref) {
    const p = parseProgram(l.ref);
    const r = simulate(map, p);
    line += `  ref=${countBlocks(p)} blöcke ${r.won ? 'ok' : 'FEHLER'}`;
    if (!r.won) bad++;
    if (l.maxBlocks && countBlocks(p) > l.maxBlocks) bad++, (line += ' ÜBER LIMIT');
  }
  if (l.preset) {
    const r = simulate(map, parseProgram(l.preset));
    line += `  preset ${r.won ? 'GEWINNT (schlecht)' : 'scheitert ok'}`;
    if (r.won) bad++;
  }
  if (l.maxBlocks && best && best.length <= l.maxBlocks) line += '  (nur Pfeile reicht auch)';
  console.log(line);
}
console.log(bad ? `${bad} Probleme` : 'Alles in Ordnung');
process.exit(bad ? 1 : 0);
