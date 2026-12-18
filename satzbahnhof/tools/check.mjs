// Prüft den Satzpool: node tools/check.mjs
import { UMSTELL, DREH, SORT, HALLE, KONTROLLE, GLIEDER, KELLEN, SATZARTEN, satzText, frage, probeSatz, passendeKellen, erklaerung, mid } from '../js/saetze.js';

let errors = 0;
const fail = (m) => {
  errors++;
  console.log('FEHLER: ' + m);
};
const all = [...UMSTELL, ...DREH, ...SORT, ...HALLE, ...KONTROLLE];
const ids = new Set();
for (const s of all) {
  if (ids.has(s.id)) fail(`${s.id}: doppelte Kennung`);
  ids.add(s.id);
  if (!SATZARTEN[s.art]) fail(`${s.id}: unbekannte Satzart ${s.art}`);
  if (!s.lok) fail(`${s.id}: kein Prädikat (P)`);
  for (const t of s.teile) if (!GLIEDER[t.tag] && !['P', 'S', 'K'].includes(t.tag)) fail(`${s.id}: unbekanntes Kürzel ${t.tag}`);
  if (s.art === 'nebensatz' && !s.konj) fail(`${s.id}: Nebensatz ohne Konjunktion (K)`);
  if (s.art === 'nebensatz' && s.teile[s.teile.length - 1].tag !== 'P') fail(`${s.id}: im Nebensatz steht das gebeugte Verb (P) ganz am Ende`);
  if (s.art === 'aussage' && s.teile[1]?.tag !== 'P') fail(`${s.id}: im Aussagesatz steht P an Platz 2`);
  if (['ja-nein', 'aufforderung', 'ausruf'].includes(s.art) && s.teile[0].tag !== 'P') fail(`${s.id}: P gehört an Platz 1`);
  if (!s.glieder.some((t) => t.tag === 'sub') && !s.ohneSubjekt) fail(`${s.id}: kein Subjekt`);
}
for (const s of HALLE) if (s.art !== 'aussage') fail(`${s.id}: in der Kuppelhalle nur Aussagesätze`);
for (const s of HALLE) if (!s.aufloesung) fail(`${s.id}: Auflösungstext fehlt`);
for (const s of KONTROLLE) {
  if (s.glieder.length < 3 || s.glieder.length > 5) fail(`${s.id}: Frachtkontrolle braucht 3 bis 5 Waggons`);
  if (!s.inf) fail(`${s.id}: Infinitiv (inf) fehlt`);
  for (const t of s.glieder) {
    const g = GLIEDER[t.tag];
    if (g.fall && !t.probe) fail(`${s.id}: „${t.text}“ braucht einen Ersatz für die Maskulinprobe`);
    if (t.tag === 'praed' && !['sein', 'werden', 'bleiben'].includes(s.inf)) fail(`${s.id}: Prädikativ nur mit sein, werden, bleiben`);
    for (const k of passendeKellen(t)) if (!KELLEN.find((x) => x.id === k)) fail(`${s.id}: Kelle ${k} fehlt`);
  }
}
const arten = KONTROLLE.reduce((a, s) => ((a[s.art] = (a[s.art] || 0) + 1), a), {});
console.log('Satzarten in der Frachtkontrolle:', arten);
console.log('\nBeispiele:');
console.log('  ' + satzText(DREH[2], DREH[2].teile));
console.log('  ' + frage(KONTROLLE[1], KONTROLLE[1].glieder[1], KELLEN[2]));
console.log('  ' + frage(KONTROLLE[3], KONTROLLE[3].glieder[1], KELLEN[2]) + '   (falsche Kelle)');
console.log('  ' + probeSatz(KONTROLLE[1], KONTROLLE[1].glieder[1]));
console.log('  ' + probeSatz(KONTROLLE[8], KONTROLLE[8].glieder[2]));
console.log('  ' + frage(KONTROLLE[8], KONTROLLE[8].glieder[0], KELLEN[0]));
console.log('  ' + erklaerung(KONTROLLE[4], KONTROLLE[4].glieder[2]));
for (const s of KONTROLLE) for (const t of s.glieder) console.log(`  ${s.id} ${mid(t).padEnd(28)} ${frage(s, t, KELLEN.find((k) => k.id === passendeKellen(t)[0]))}`);
console.log(errors ? `\n${errors} Fehler.` : `\nAlles in Ordnung: ${all.length} Sätze.`);
process.exit(errors ? 1 : 0);
