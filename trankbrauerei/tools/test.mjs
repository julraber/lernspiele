// Prüft alle Tabellen aus dem Konzept gegen die berechneten Lösungen. Aufruf: node trankbrauerei/tools/test.mjs
import assert from 'node:assert/strict';
import * as A from '../js/aufgaben.js';
import * as M from '../js/mathe.js';

const kz = (b) => M.s(M.kuerzen(b));
// Station 1: Etikett, vollständig gekürzt, größter Teiler
[['3/4', 2], ['1/3', 4], ['2/3', 5], ['2/5', 4], ['2/3', 6], ['2/5', 7], ['3/4', 6], ['9/16', 1]].forEach(([k, g], i) => {
  assert.equal(kz(A.KUERZEN[i]), k); assert.equal(M.ggT(...A.KUERZEN[i]), g);
});
// Station 2
[4, 8, 15, 6, 15, 9, 12, null].forEach((l, i) => {
  const [b, m] = A.ERWEITERN[i];
  if (l === null) { assert.ok(m % b[1]); assert.ok(M.pruefePasstNicht(b, m).ok); return; }
  assert.equal(b[0] * (m / b[1]), l); assert.ok(M.pruefeErweitern(b, m, m / b[1], l).ok); assert.ok(!M.pruefePasstNicht(b, m).ok);
});
// Station 3
[['3/5', '3/5'], ['4/8', '1/2'], ['6/9', '2/3'], ['4/10', '2/5'], ['6/12', '1/2'], ['5/7', '5/7']].forEach(([sm, k], i) => {
  const [x, y] = A.GLEICH[i]; assert.equal(M.s([x[0] + y[0], x[1]]), sm); assert.equal(kz(M.summe([x, y])), k);
});
// Station 4
[[4, '3/4'], [6, '1/2'], [6, '5/6'], [8, '5/8'], [10, '7/10'], [12, '11/12'], [12, '11/12'], [30, '7/15']].forEach(([n, k], i) => {
  const [x, y] = A.UNGLEICH[i]; assert.equal(M.kgV(x[1], y[1]), n); assert.equal(kz(M.summe([x, y])), k);
  assert.ok(M.pruefeNenner(x, y, n).ok); assert.ok(M.pruefeNenner(x, y, 2 * n).ok);
});
// 1/4 + 2/3 mit Nenner 24
{ const [x, y] = [[1, 4], [2, 3]];
  assert.ok(M.pruefeNenner(x, y, 24).ok); assert.ok(M.pruefeAufNenner(x, y, 24, [6, 16]).ok);
  assert.ok(M.pruefeSumme(6, 16, 24, [22, 24]).ok); assert.ok(M.pruefeGekuerzt([22, 24], [11, 12]).ok); assert.ok(!M.pruefeUnkuerzbar([22, 24]).ok); }
// Station 5: genau eine Lösung je Regal
[[0, 1, 2], [0, 1, 2], [0, 1, 2]].forEach((l, i) => assert.deepEqual(M.tripel(A.REGALE[i]), [l]));
// Labor
assert.deepEqual(M.tripel(A.LABOR.regal), [[0, 2, 3], [1, 4, 5]]);
assert.deepEqual(M.alleStammbrueche(3), [[2, 3, 6]]);
assert.deepEqual(M.alleStammbrueche(4).map(String).sort(), ['2,3,10,15', '2,3,7,42', '2,3,8,24', '2,3,9,18', '2,4,5,20', '2,4,6,12']);
assert.equal(kz(M.summe(A.LABOR.riesen[0])), '19/12'); assert.equal(kz(M.summe(A.LABOR.riesen[1])), '23/12');
assert.ok(M.pruefeRiesen(A.LABOR.riesen[0], [1, 7, 12]).ok); assert.ok(M.pruefeRiesen(A.LABOR.riesen[1], [1, 11, 12]).ok);
// Rückmeldungen aus dem Konzept
const F = (r, art, teil) => { assert.equal(r.ok, false); assert.equal(r.art, art); assert.ok(r.text.includes(teil), r.text); };
F(M.pruefeStempel([6, 9], 1), 'nicht-fertig', '6 und 9 haben noch einen gemeinsamen Teiler');
F(M.pruefeKuerzen([10, 15], 5, [2, 15]), 'nur-zaehler', 'Teile auch den Nenner durch 5');
F(M.pruefeErweitern([2, 3], 12, 4, 2), 'zaehler-vergessen', 'viermal so groß');
F(M.pruefeErweitern([2, 3], 12, 4, 11), 'addiert', 'oben und unten 9 addiert');
F(M.pruefeSumme(1, 3, 8, [4, 16]), 'nenner-addiert', 'Achtel bleiben Achtel');
F(M.pruefeNenner([1, 2], [1, 4], 6), 'nenner-addiert', '2/6 ist kleiner als 1/2');
F(M.pruefeAufNenner([1, 3], [1, 6], 6, [1, 1]), 'zaehler-vergessen', '1/3 sind 2/6, nicht 1/6');
F(M.pruefeTrank([[1, 2], [1, 3], [1, 4]]), 'zu-viel', 'Zusammen 13/12. Das ist 1/12 zu viel');
// Zufallsaufgaben: immer lösbar, Lückenbeispiele stimmen
for (const nr of [1, 2, 3, 4, 5]) for (const t of A.aufgabenVon(nr)) for (let i = 0; i < 300; i++) {
  const n = M.aehnlich(t); assert.notEqual(M.schluessel(n), M.schluessel(t));
  if (nr === 1) assert.ok(M.ggT(...n.b) > 1);
  if (nr === 2) assert.equal(n.m % n.b[1], 0);
  if (nr >= 3 && nr <= 4) assert.ok(M.vergleiche(M.summe(n.z), [1, 1]) < 0);
  if (nr === 5) assert.equal(M.tripel(n.regal).length, 1);
  const l = M.lueckenBeispiel(M.putzAufgabe(t));
  assert.ok(l.zeilen.length >= 2 && l.zeilen.every((z) => Number.isInteger(z.loesung) && z.loesung > 0), JSON.stringify(l));
  for (const art of Object.keys(M.ARTEN)) assert.ok(M.fehlerBeispiel(art, t).length > 5);
}
// Keine richtige Eingabe wird abgelehnt, keine falsche angenommen
for (const [z, n] of A.KUERZEN) for (let t = 2; t <= 10; t++) for (let a = 0; a <= z; a++) for (let b = 0; b <= n; b++) {
  const r = M.pruefeKuerzen([z, n], t, [a, b]); if (r.ok) assert.ok(a * n === b * z && a > 0 && a < z);
}
console.log('Alle Tests bestanden.');
