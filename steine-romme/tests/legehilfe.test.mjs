// Prüft das Anlegen, Teilen und Herausnehmen auf dem Tisch. Aufruf: node steine-romme/tests/legehilfe.test.mjs
import assert from 'node:assert/strict';
import { einfuegen, passt, herausnehmen, beginnSuchen, brettMass, aufstellen, verteilen, HOEHE, RAND } from '../js/legehilfe.js';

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
// Jede übliche Handgröße steht auf einem kleinen Handy in zwei Reihen
for (let n = 1; n <= 40; n++) for (const [w, h] of [[351, 72], [296, 60], [303, 52]]) {
  const { b, platz } = brettMass(n, w, h, 48);
  assert.ok(platz * 2 >= n && platz * (b + 3) - 3 <= w && b * HOEHE <= h, `${n} Steine in ${w}x${h}`);
}
// Erst oben, dann unten. Danach bleibt jeder Stein in seiner Reihe, solange Platz ist
assert.deepEqual(aufstellen([1, 2, 3, 4, 5], 3), [[1, 2, 3], [4, 5]]);
assert.deepEqual(aufstellen([1, 2], 3), [[1, 2], []]);
assert.deepEqual(aufstellen([1, 3, 4, 5], 3, new Set([4, 5])), [[1, 3], [4, 5]]);
assert.deepEqual(aufstellen([1, 2, 3, 4, 5], 3, new Set([5])), [[1, 2, 3], [4, 5]]);
assert.deepEqual(aufstellen([1, 2, 3, 4], 3, new Set([1, 2, 3, 4])), [[1], [2, 3, 4]]);
assert.ok(verteilen([13], 351, 300, 48, 24).b * 13 + 13 + RAND <= 351);

// Gruppen auf dem Tisch: nichts überlappt, nichts ragt hinaus, erst eine Gruppe je Zeile, enger erst bei Bedarf
const FLAECHEN = [[351, 260, 42, 26], [520, 190, 42, 28], [1040, 470, 56, 28], [1660, 760, 56, 28]];
for (const [w, h, max, min] of FLAECHEN) {
  let vorher = null;
  let gescrollt = 0;
  for (let n = 1; n <= 30; n++) {
    const laengen = Array.from({ length: n }, (_, k) => 3 + ((k * 7) % 5));
    const v = verteilen(laengen, w, h, max, min);
    const kasten = v.orte.map((o, k) => ({ l: o.x, r: o.x + laengen[k] * (v.b + 1) + RAND, o: o.y, u: o.y + v.b * HOEHE + RAND }));
    kasten.forEach((a, i) => {
      assert.ok(a.l >= 0 && a.r <= w, `${n} Gruppen ragen in ${w}x${h} hinaus`);
      kasten.slice(i + 1).forEach((b) => assert.ok(a.r < b.l || b.r < a.l || a.u < b.o || b.u < a.o, `${n} Gruppen überlappen in ${w}x${h}`));
    });
    if (v.hoehe > h + 1) { assert.equal(v.b, min, 'gescrollt wird erst mit den kleinsten Steinen'); gescrollt++; } else assert.equal(gescrollt, 0);
    if (vorher) assert.ok(v.b <= vorher.b && v.stufe >= vorher.stufe, 'mehr Gruppen, nie größere Steine');
    const jeZeile = Math.max(...v.orte.map((o) => v.orte.filter((p) => p.y === o.y).length));
    if (n * (max * HOEHE + RAND + max * 0.36 + 1) <= h) assert.equal(jeZeile, 1, 'erst eine Gruppe je Zeile');
    // Im selben Zug geht es von der gemerkten Stufe aus weiter
    const enger = verteilen(laengen, w, h, max, min, { stufe: 1, b: max - 8 });
    assert.ok(enger.stufe >= 1 && enger.b <= max - 8);
    vorher = v;
  }
}
assert.deepEqual(verteilen([], 351, 260, 42, 26).orte, []);
console.log('Alles in Ordnung');
