// Prüft das Anlegen, Teilen und Herausnehmen auf dem Tisch. Aufruf: node steine-romme/tests/legehilfe.test.mjs
import assert from 'node:assert/strict';
import { einfuegen, passt, herausnehmen, beginnSuchen, brettBreite, tischBreite, HOEHE } from '../js/legehilfe.js';

const F = { s: 0, r: 1, b: 2, g: 3 };
const st = (t) => (t[0] === 'J' ? 200 + (t[1] ? 1 : 0) : F[t[0]] * 13 + parseInt(t.slice(1), 10) - 1 + (t.endsWith('*') ? 52 : 0));
const G = (t) => t.split(' ').map(st);
const gleich = (a, ...b) => assert.deepEqual(a, b.map(G));

gleich(einfuegen(G('b4 b5 b6'), G('b3')), 'b3 b4 b5 b6');
gleich(einfuegen(G('b4 b5 b6 b7 b8'), G('b6*')), 'b4 b5 b6*', 'b6 b7 b8');
gleich(einfuegen(G('b4 b5 b6 b7'), G('b6*')), 'b4 b5 b6 b7 b6*');
gleich(einfuegen(G('r2 r3 J r5'), G('r4')), 'r2 r3 r4 r5 J');
gleich(einfuegen(G('r2 r3 J r5 r6'), G('r4')), 'r2 r3 r4 r5 r6 J');
gleich(einfuegen(G('b3 r3 J'), G('g3')), 'b3 r3 J g3');
gleich(einfuegen(G('b3 r3 g3 J'), G('s3')), 'b3 r3 g3 s3', 'J');
gleich(einfuegen([], G('r9 r7 r8')), 'r7 r8 r9');
assert.equal(passt(G('b8 b9 b10'), G('s8 g8')), false);
assert.equal(passt(G('b8 s8 g8'), G('r8')), true);
assert.equal(passt(G('r5'), G('b5')), true);
assert.equal(passt(G('r5'), G('b6')), false);
assert.equal(passt(G('r3 r4 r5'), G('r8')), false);
gleich(herausnehmen(G('r1 r2 r3 r4 r5 r6 r7'), G('r4')), 'r1 r2 r3', 'r5 r6 r7');
gleich(herausnehmen(G('r4 r5 r6 r7 r8'), G('r6')), 'r4 r5 r7 r8');
gleich(herausnehmen(G('r4 r5 r6 r7'), G('r4')), 'r5 r6 r7');
assert.deepEqual(herausnehmen(G('r4'), G('r4')), []);
const eigene = new Set(G('r9 r10 r11 g7'));
let x = beginnSuchen([G('r9 r10 r11'), G('g4 g5 g6')], eigene, null);
assert.equal(x.punkte, 30);
x = beginnSuchen([G('r9 r10 r11 r12'), G('g4 g5 g6 g7')], eigene, x.beginn);
assert.deepEqual(x.beginn, [G('r9 r10 r11')]);
assert.equal(beginnSuchen([G('r9 r10')], eigene, x.beginn).beginn, null);
// Ohne Joker beim ersten Auslegen zählt nur, was auch ohne ihn vollständig ist
const mit = new Set(G('r9 r10 r11 r13 J s13 b13 g13'));
assert.equal(beginnSuchen([G('r10 r11 J')], mit, null, false).punkte, 0);
assert.equal(beginnSuchen([G('r10 r11 J')], mit, null, true).punkte, 33);
assert.deepEqual(beginnSuchen([G('r9 r10 r11 J r13')], mit, null, false).beginn, [G('r9 r10 r11')]);
assert.equal(beginnSuchen([G('s13 b13 g13 J')], mit, null, false).punkte, 39);
// Jede übliche Handgröße passt auf ein kleines Handy
for (let n = 1; n <= 40; n++) for (const [w, h] of [[351, 144], [330, 120], [600, 104]]) {
  const b = brettBreite(n, w, h, 48);
  const zeilen = Math.ceil(n / Math.floor((w + 3) / (b + 3)));
  assert.ok(zeilen * (b * HOEHE + 3) <= h, `${n} Steine in ${w}x${h}`);
}
assert.ok(tischBreite([13], 351, 300, 48, 24, 8, 8) * 13 + 13 + 8 <= 351);
console.log('Alles in Ordnung');
