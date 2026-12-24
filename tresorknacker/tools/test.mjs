// Prüft die Rechenlogik gegen die Tabellen im Spielkonzept.
// Aufruf im Ordner tresorknacker:  node tools/test.mjs
import * as M from '../js/mathe.js';
import * as A from '../js/aufgaben.js';

let fehler = 0;
let ok = 0;
function gleich(ist, soll, was) {
  const a = JSON.stringify(ist);
  const b = JSON.stringify(soll);
  if (a === b) ok++;
  else { fehler++; console.log(`FEHLER ${was}: ist ${a}, soll ${b}`); }
}

// Grundregeln
gleich(M.istPrim(1), false, '1 ist keine Primzahl');
gleich(M.istPrim(2), true, '2 ist eine Primzahl');
gleich(M.istPrim(91), false, '91');
gleich(M.primfaktoren(84), [2, 2, 3, 7], 'Zerlegung 84');

// Stockwerk 1
const lampen = { 130: [2, 5, 10], 45: [5], 76: [2], 213: [], 590: [2, 5, 10], 1005: [5], 348: [2], 777: [] };
gleich(A.FAECHER.length, 8, 'acht Fächer');
for (const n of A.FAECHER) gleich(M.lampenFuer(n), lampen[n], `Lampen ${n}`);
gleich(M.pruefeFach(45, [5, 10], false).text, '45 endet auf 5. Durch 10 teilbar ist nur, was auf 0 endet.', 'Rückmeldung 45 mit 10');
gleich(M.pruefeFach(130, [2, 10], false).text.includes('Prüfe noch die 5'), true, 'Rückmeldung 130 ohne 5');
gleich(M.pruefeFach(213, [], true).richtig, true, '213 keine passt');

// Stockwerk 2
const rad = { '5x4': [0, 3, 6, 9], '2x7': [0, 9], x18: [9], '3x5': [1], '71x': [4], '46x': [5], '8x2': [2, 5] };
for (const s of A.SCHLOESSER) gleich(M.loesungRad(s), rad[s.id], `Zahlenrad ${s.muster}`);
gleich(M.pruefeRad(A.SCHLOESSER[0], [1]).text, '514 hat die Quersumme 5 + 1 + 4 = 10. 10 ist nicht durch 3 teilbar.', 'Rückmeldung 5_4 mit 1');
gleich(M.pruefeRad(A.SCHLOESSER[0], [0, 3]).text.startsWith('Beide stimmen. Es gibt noch weitere.'), true, 'Rückmeldung 5_4 nur 0 und 3');
gleich(M.pruefeRad(A.SCHLOESSER[2], [0, 9]).richtig, false, 'führende 0 ist falsch');
for (let i = 0; i < 50; i++) { const z = M.zufallsSchloss(); const l = M.loesungRad(z); if (l.length < 1 || l.length > 4) gleich(l.length, 'zwischen 1 und 4', 'Zufallsschloss'); }

// Stockwerk 3
const wegA = [[0, 0], [0, 1], [1, 1], [1, 2], [2, 2], [2, 3], [2, 4], [1, 4], [1, 5]];
const wegB = [[2, 0], [2, 1], [1, 1], [1, 2], [0, 2], [0, 3], [0, 4], [1, 4], [2, 4], [2, 5]];
const wA = M.sichereWege(A.RAEUME[0].gitter);
const wB = M.sichereWege(A.RAEUME[1].gitter);
gleich(wA.length, 1, 'Raum A hat genau einen Weg');
gleich(wB.length, 1, 'Raum B hat genau einen Weg');
gleich(wA[0].map(([z, s]) => A.RAEUME[0].gitter[z][s]), [2, 3, 7, 11, 17, 23, 29, 43, 47], 'Weg A');
gleich(wB[0].map(([z, s]) => A.RAEUME[1].gitter[z][s]), [2, 5, 19, 13, 31, 37, 41, 53, 59, 61], 'Weg B');
gleich(wA[0], wegA, 'Felder Weg A');
gleich(wB[0], wegB, 'Felder Weg B');
// Keine Primzahl außerhalb des Wegs
for (const [r, w] of [[A.RAEUME[0], wA[0]], [A.RAEUME[1], wB[0]]]) {
  const aufWeg = new Set(w.map(([z, s]) => `${z},${s}`));
  r.gitter.forEach((zeile, z) => zeile.forEach((n, s) => { if (M.istPrim(n) && !aufWeg.has(`${z},${s}`)) gleich(n, 'keine Primzahl', `Raum ${r.id}`); }));
}
gleich(M.grundKeinePrimzahl(1), '1 hat nur einen Teiler. Eine Primzahl hat genau zwei.', 'Laser 1');
gleich(M.grundKeinePrimzahl(91), '91 = 7 · 13. Prüfe bei großen Zahlen auch die 7.', 'Laser 91');
let raeume = 0;
for (let i = 0; i < 30; i++) { const g = M.zufallsRaum(); if (g) { raeume++; gleich(M.sichereWege(g).length, 1, 'Zufallsraum eindeutig'); } }
gleich(raeume > 20, true, 'Zufallsräume entstehen');

// Stockwerk 4
const zerl = { 12: [2, 2, 3], 30: [2, 3, 5], 45: [3, 3, 5], 84: [2, 2, 3, 7], 126: [2, 3, 3, 7], 350: [2, 5, 5, 7], 198: [2, 3, 3, 11], 260: [2, 2, 5, 13] };
for (const n of A.TUEREN) gleich(M.primfaktoren(n), zerl[n], `Zerlegung ${n}`);
const r6 = M.pruefeRad4(84, 6);
gleich(r6.richtig, false, 'Rad 6 rastet bei 84 nicht ein');
gleich(r6.text, '6 teilt 84, ist aber keine Primzahl. Aus welchen zwei Rädern besteht die 6?', 'Hinweis Rad 6');
gleich(M.pruefeRad4(84, 5).text, '84 : 5 = 16 Rest 4. Das Rad greift nicht.', 'Hinweis Rad 5');
// Jede Reihenfolge führt zum Ziel
for (const n of A.TUEREN) {
  for (let v = 0; v < 10; v++) {
    const f = M.primfaktoren(n).sort(() => Math.random() - 0.5);
    let r = n;
    for (const p of f) { const e = M.pruefeRad4(r, p); if (!e.richtig) gleich(false, true, `Reihenfolge ${n}`); r = e.neu; }
    gleich(r, 1, `Reihenfolge ${n} endet bei 1`);
  }
}

// Stockwerk 5
const lA = [73, 17, 83, 79, 61, 47];
const lB = [72, 75, 63, 90, 45, 66];
A.RAETSEL_A.forEach((r, i) => gleich(M.loesungenRaetsel(r), [lA[i]], `Rätsel A${i + 1}: ${M.raetselText(r)}`));
A.RAETSEL_B.forEach((r, i) => gleich(M.loesungenRaetsel(r), [lB[i]], `Rätsel B${i + 1}: ${M.raetselText(r)}`));
const codes = new Set();
lA.forEach((a) => lB.forEach((b) => codes.add(`${a}${b}`)));
gleich(codes.size, 36, '36 verschiedene Codes');
gleich(M.pruefeRaetsel(A.RAETSEL_A[0], 37).zeilen.map((z) => z.ok), [true, true, false], '37 statt 73');

// Werkstatt
let vier = [];
const R = M.RAEDER;
for (let a = 0; a < 6; a++) for (let b = a + 1; b < 6; b++) for (let c = b + 1; c < 6; c++) for (let d = c + 1; d < 6; d++) {
  const p = R[a] * R[b] * R[c] * R[d];
  if (p >= 900 && p < 1000) vier.push(p);
}
gleich(vier, [910], 'Werkstatt: einzige Lösung 910');
gleich(2 ** 9 < 1000 && 2 ** 10 >= 1000, true, 'Werkstatt: höchstens 9 Räder');

console.log(`${ok} Prüfungen bestanden, ${fehler} Fehler`);
process.exit(fehler ? 1 : 0);
