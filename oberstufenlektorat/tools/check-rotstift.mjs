// Prüft die Texte der Abteilung „Rotstift“: node tools/check-rotstift.mjs
import { AUFGABEN, TYPEN, TEILE } from '../js/aufgaben-rotstift.js';
import { stuecke, saetze, ohneMarken, zitat, textErgebnis, punkteStelle, statistik, schwaechster } from '../js/rotstift-regeln.js';

const fehler = [];
const typen = TYPEN.map((t) => t.id);
const zaehler = {};
const ausgabe = process.argv.includes('--zeigen');

for (const a of AUFGABEN) {
  const ids = Object.keys(a.fehler);
  const st = stuecke(a.text);
  const nach = stuecke(a.nachher);
  if (!TEILE.some((t) => t.id === a.teil)) fehler.push(`${a.id}: Teil ${a.teil} fehlt`);
  if (ohneMarken(a.text).includes('[') || ohneMarken(a.nachher).includes('[')) fehler.push(`${a.id}: Klammer nicht geschlossen`);

  for (const id of ids) {
    const f = a.fehler[id];
    const nr = `${a.nr}.${ids.indexOf(id) + 1}`;
    zaehler[f.typ] = (zaehler[f.typ] || 0) + 1;
    if (!typen.includes(f.typ)) fehler.push(`${nr}: Typ ${f.typ} unbekannt`);
    if (f.zweit && (!typen.includes(f.zweit.typ) || f.zweit.typ === f.typ || !f.zweit.text)) fehler.push(`${nr}: zweiter Typ fehlerhaft`);
    if (!st.some((s) => s.art === 'w' && s.id === id && !s.extra)) fehler.push(`${nr}: kein Trefferbereich im Text`);
    if (!nach.some((s) => s.id === id)) fehler.push(`${nr}: keine Markierung im korrigierten Text`);
    if (f.optionen.length < 3 || f.optionen.length > 4) fehler.push(`${nr}: ${f.optionen.length} Optionen`);
    if (!f.optionen.some((o) => o.s === 'r')) fehler.push(`${nr}: keine richtige Verbesserung`);
    if (f.optionen.some((o) => !['r', 'm', 'f'].includes(o.s))) fehler.push(`${nr}: Stufe einer Option unbekannt`);
    if (f.optionen.some((o) => o.s !== 'r' && !o.erkl)) fehler.push(`${nr}: Option ohne Rückmeldung`);
    if (!f.merke) fehler.push(`${nr}: „So geht’s“ fehlt`);
    // Trefferbereich eines Fehlers liegt in einem Satz, der Hinweis markiert also die richtige Stelle
    const saetzeDesFehlers = new Set(st.filter((s) => s.id === id && !s.extra).map((s) => s.satz));
    if (saetzeDesFehlers.size !== 1) fehler.push(`${nr}: Trefferbereich über ${saetzeDesFehlers.size} Sätze`);
  }
  for (const s of [...st, ...nach]) if (s.id && !ids.includes(s.id)) fehler.push(`${a.id}: Marke ${s.id} ohne Fehler`);

  // Punkte: alles richtig = max, nichts gefunden = 0
  const voll = Object.fromEntries(ids.map((id) => [id, { g: true, h: false, t: 'r', v: 'r' }]));
  if (textErgebnis(a, voll).punkte !== a.max || textErgebnis(a, voll).stufe !== 'richtig') fehler.push(`${a.id}: volle Punkte stimmen nicht`);
  if (textErgebnis(a, {}).punkte !== 0) fehler.push(`${a.id}: leere Abgabe gibt Punkte`);

  if (ausgabe) {
    console.log(`\nText ${a.nr} · ${a.titel} · ${ids.length} Fehler · ${a.max} Punkte`);
    saetze(a.text).forEach((t, i) => console.log(`  ${i + 1}. ${t}`));
    for (const id of ids) console.log(`  ${a.nr}.${ids.indexOf(id) + 1} ${a.fehler[id].typ.padEnd(2)} „${zitat(a.text, id)}“`);
    console.log(`  korrigiert: ${ohneMarken(a.nachher)}`);
  }
}

// Verteilung laut Konzept
const soll = { WW: 7, A: 6, S: 5, B: 5, W: 1 };
for (const [t, n] of Object.entries(soll)) if (zaehler[t] !== n) fehler.push(`Typ ${t}: ${zaehler[t]} statt ${n}`);
const anzahl = AUFGABEN.map((a) => Object.keys(a.fehler).length).join(',');
if (anzahl !== '3,3,4,4,5,5') fehler.push(`Fehler je Text: ${anzahl}`);

// Einzelne Bewertungen
const probe = [
  [{ g: true, h: false, t: 'r', v: 'r' }, 3],
  [{ g: true, h: true, t: 'r', v: 'r' }, 2],
  [{ g: true, h: false, t: 'm', v: 'm' }, 2],
  [{ g: true, h: false, t: 'f', v: 'f' }, 1],
  [{ g: false }, 0],
];
for (const [d, p] of probe) if (punkteStelle(d) !== p) fehler.push(`Punkte ${JSON.stringify(d)}: ${punkteStelle(d)} statt ${p}`);
const alle = { 'rs-1': { a: { g: true, t: 'r', v: 'r' }, b: { g: true, t: 'f', v: 'm' }, c: { g: false } } };
const stat = statistik(AUFGABEN, alle);
if (schwaechster(stat, typen) !== 'A') fehler.push(`schwächster Typ: ${schwaechster(stat, typen)}`);

if (fehler.length) {
  console.log(fehler.join('\n'));
  process.exit(1);
}
console.log(`${AUFGABEN.length} Texte, ${Object.values(zaehler).reduce((s, n) => s + n, 0)} Fehler, ${AUFGABEN.reduce((s, a) => s + a.max, 0)} Punkte. Alles in Ordnung.`);
