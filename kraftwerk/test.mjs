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

const reports = list.filter((q) => q.target?.startsWith('Lea berichtet, '));
assert.ok(
  reports.some(
    (q) => q.v === 'korrigieren' && q.id === 'bp' && q.target.startsWith('Lea berichtet, der Text …'),
  ),
);
assert.ok(
  reports.some(
    (q) => q.v === 'halten' && q.id === 'ap' && q.target.startsWith('Lea berichtet, der Vortrag …'),
  ),
);
const contract = reports.find((q) => q.v === 'akzeptieren' && q.id === 'ca');
assert.ok(contract.target.startsWith('Lea berichtet, Mira …'));
assert.equal(contract.tip, 'Bilde das Aktiv in der dritten Person Singular („werde“ + Infinitiv).');
assert.ok(correct(contract, 'werde akzeptieren'));
for (const bonus of [false, true]) {
  for (const q of pool(profiles.Fortgeschritten, bonus)) {
    if (q.title.includes('Aktiv')) assert.doesNotMatch(q.tip, /passiv|worden/i);
    if (q.title.includes('Passiv')) assert.doesNotMatch(q.tip, /aktiv/i);
    if (q.target?.startsWith('Lea berichtet, ') && q.title.includes('Passiv')) {
      const subject = q.sentence.slice(1).split(' ').slice(0, 2).join(' ');
      assert.equal(q.target.split(' …')[0], 'Lea berichtet, ' + subject[0].toLowerCase() + subject.slice(1));
    }
  }
}
console.log('Indirekte Rede und Hinweise geprüft');
import { feedback, recordMistake } from './js/fest.js';
const stats = { miss: 0 };
assert.match(feedback(stats), /keinen Fehler/);
recordMistake(stats, { id: 'ap' });
recordMistake(stats, { id: 'da' });
assert.match(feedback(stats), /Konjunktiv I bilden.*Konjunktiv II bilden/);
recordMistake(stats, { id: 'ep' });
assert.doesNotMatch(feedback(stats), /Konjunktiv I bilden/);
assert.match(feedback({ miss: 2 }), /unvollständig/);
