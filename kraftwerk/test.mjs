import assert from 'node:assert/strict';
import { pool, formen, choose, correct } from './js/motor.js';
import { daten } from './js/daten.js';
import { profiles, standard } from './js/config.js';
const verb = (v) => daten.find((x) => x.v === v);
assert.equal(new Set(daten.map((x) => x.v)).size, 200);
assert.deepEqual(formen(verb('gehen'), false).b, ['sei', 'gegangen']);
assert.deepEqual(formen(verb('schlafen'), false).e, ['hätte', 'geschlafen']);
assert.deepEqual(formen(verb('schreiben'), true).f, ['werde', 'geschrieben', 'worden', 'sein']);
assert.deepEqual(formen(verb('erklären'), true).b, ['sei', 'erklärt', 'worden']);
assert.deepEqual(formen(verb('vorbereiten'), false).a, ['bereite', 'vor']);
assert.deepEqual(formen(verb('zeichnen'), false).e, ['hätte', 'gezeichnet']);
const list = pool(standard);
assert.ok(
  list.some((q) => q.full?.includes('Der Versuch sei der Klasse von Samira mit einer Skizze erklärt worden')),
);
assert.ok(list.some((q) => q.full?.includes('um Hilfe bei der Suche gebeten')));
assert.ok(!list.some((q) => q.v === 'schlafen' && q.title.includes('Passiv')));
for (const o of Object.values(profiles)) {
  for (const bonus of [true, false]) {
    const all = pool(o, bonus);
    assert.ok(all.length);
    for (const q of all) {
      assert.ok(correct(q, q.answer));
      assert.ok(!JSON.stringify(q).includes('undefined'));
      if (!bonus) assert.ok(!q.title.includes('Futur II'));
      if (!o.passiv) assert.ok(!q.title.includes('Passiv'));
    }
    console.log(bonus ? 'Bonus' : 'Basis', all.length);
  }
}
const s = { errors: { bp: 3 }, recent: [], round: ['aa'], verbs: [] };
const random = Math.random;
Math.random = () => 0.1;
assert.equal(choose(list, s, true).id, 'bp');
Math.random = random;
console.log('OK');
import { board, flow, turn } from './js/netz.js';
for (let n = 0; n < 800; n++) {
  const b = board(n);
  assert.ok(!flow(b.tiles).won);
  for (const i of b.path) {
    let j = 0;
    while (b.tiles[i] !== b.solution[i] && j++ < 4) b.tiles[i] = turn(b.tiles[i]);
  }
  assert.ok(flow(b.tiles).won);
}
console.log('800 Schaltpläne lösbar');
