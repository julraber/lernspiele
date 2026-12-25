// Prüft Regeln, Ablauf und Computergegner. Aufruf: node steine-romme/tests/regeln.test.mjs
import assert from 'node:assert/strict';
import { deute, pruefeZug, alleSteine, handPunkte } from '../js/regeln.js';
import { neuePartie, legen, ziehen, zeitUm, sicht } from '../js/partie.js';
import { bestesAuslegen } from '../js/computer.js';

const F = { s: 0, r: 1, b: 2, g: 3 };
// st('r8') = rote 8, st('r8*') = zweite rote 8, st('J') und st('J*') = Joker
const st = (t) => (t[0] === 'J' ? 200 + (t[1] ? 1 : 0) : F[t[0]] * 13 + parseInt(t.slice(1), 10) - 1 + (t.endsWith('*') ? 52 : 0));
const G = (t) => t.split(' ').map(st);
const test = (name, fn) => { fn(); console.log('ok  ' + name); };

test('106 verschiedene Steine, 2 bis 4 Personen', () => {
  assert.equal(alleSteine().length, 106);
  assert.equal(new Set(alleSteine()).size, 106);
  assert.throws(() => neuePartie([{ name: 'A' }]), /2 bis 4/);
  assert.throws(() => neuePartie(Array(5).fill({ name: 'A' })), /2 bis 4/);
});
test('Serien und Reihen', () => {
  assert.equal(deute(G('r8 r9 r10')).art, 'serie');
  assert.equal(deute(G('g13 r13 b13')).art, 'reihe');
  assert.equal(deute(G('r8 r9')), null);
  assert.equal(deute(G('r12 r13 r1')), null);
  assert.equal(deute(G('r8 b9 r10')), null);
  assert.equal(deute(G('r8 r8* b8')), null);
  assert.equal(deute(G('s1 r1 b1 g1 J')), null);
  assert.deepEqual(deute(G('r10 r8 r9')).steine, G('r8 r9 r10'));
  assert.equal(deute([...Array(13).keys()]).punkte, 91);
});
test('Joker', () => {
  assert.equal(deute(G('r8 J r10')).punkte, 27);
  assert.equal(deute(G('b6 b7 J')).punkte, 21);
  assert.equal(deute(G('J b6 b7')).punkte, 18);
  assert.equal(deute(G('s12 s13 J')).punkte, 36, 'Joker rückt vor die 12');
  assert.equal(deute(G('b3 r3 J')).punkte, 9);
  assert.equal(deute(G('r2 r3 J r5 r6')).art, 'serie');
  assert.equal(deute(G('r2 r6 J')), null);
  assert.deepEqual(deute(G('b4 b6 b7 J')).steine, G('b4 J b6 b7'));
});
const zug = (alt, neu, hand, rest = {}) => pruefeZug({ alt: alt.map(G), neu: neu.map(G), hand: G(hand), offen: true, ...rest });
test('Abbildungen A bis D der Anleitung', () => {
  assert.equal(zug(['b4 b5 b6', 'g8 r8 s8'], ['b3 b4 b5 b6', 'g8 r8 s8 b8'], 'b3 b8').fehler, undefined);
  assert.equal(zug(['b8 b9 b10'], ['b9 b10 b11', 'b8 s8 g8'], 'b11 s8 g8').fehler, undefined);
  assert.equal(zug(['r4 r5 r6 r7 r8'], ['r4 r5 r6', 'r6* r7 r8'], 'r6*').fehler, undefined);
  assert.equal(zug(['g5 g6 g7', 'r5 r6 r7', 's5 s6 s7 s8 s9'], ['b5 g5 r5 s5', 'g6 r6 s6', 'g7 r7 s7', 's8 s9 s10'], 's10 b5').fehler, undefined);
});
test('Vier Jokerbeispiele der Anleitung', () => {
  assert.equal(zug(['b3 r3 J'], ['b3 r3 g3', 'J s7 s8'], 'g3 s7 s8').fehler, undefined);
  assert.equal(zug(['r2 r3 J r5 r6'], ['r1 r2 r3', 'r5 r6 r7', 'J g9 b9'], 'r1 r7 g9 b9').fehler, undefined);
  assert.equal(zug(['b6 b7 J'], ['b4 J b6 b7'], 'b4').fehler, undefined);
  assert.equal(zug(['s1 s2 J', 'b1 g1 r1', 'b2 g2 r2'], ['b1 g1 r1 s1', 'b2 g2 r2 s2', 'J s11 s12'], 's11 s12').fehler, undefined);
});
test('Verbotene Züge', () => {
  assert.match(zug(['b3 r3 J'], ['b3 r3 g3'], 'g3').fehler, /nicht auf das Brett/);
  assert.match(zug(['b3 r3 g3'], ['b3 r3 g3'], 'g4').fehler, /mindestens einen/);
  assert.match(zug(['b3 r3 g3'], ['b3 r3 g3 s3'], 'g4').fehler, /nicht auf deinem/);
  assert.match(zug([], ['b3 r3'], 'b3 r3').fehler, /vollständige/);
});
test('Beginnserie ab 30 Punkten nur aus eigenen Steinen', () => {
  const o = (beginn) => ({ offen: false, beginn: beginn.map(G) });
  assert.match(zug([], ['r8 r9 r10'], 'r8 r9 r10', o(['r8 r9 r10'])).fehler, /erst 27/);
  assert.equal(zug([], ['r9 r10 r11'], 'r9 r10 r11', o(['r9 r10 r11'])).fehler, undefined);
  assert.equal(zug([], ['b8 r8 g8', 's1 s2 s3'], 'b8 r8 g8 s1 s2 s3', o(['b8 r8 g8', 's1 s2 s3'])).fehler, undefined);
  assert.match(zug(['r12 r13 r11'], ['r10 r11 r12 r13'], 'r10', o([])).fehler, /Beginnserie/);
  // im selben Zug danach anlegen ist erlaubt
  assert.equal(zug(['g4 g5 g6'], ['r9 r10 r11', 'g4 g5 g6 g7'], 'r9 r10 r11 g7', o(['r9 r10 r11'])).fehler, undefined);
});
const stelle = (haende, rest = {}) => {
  const p = neuePartie(haende.map((_, i) => ({ name: 'P' + i })), rest);
  haende.forEach((h, i) => { p.spieler[i].hand = G(h); p.spieler[i].offen = true; });
  return Object.assign(p, { dran: 0, tisch: [], ...rest });
};
test('Wertung wie in der Anleitung', () => {
  const p = stelle(['r1 r2 r3', 's5', 'b13 b3', 'g3']);
  legen(p, 0, [G('r1 r2 r3')], null);
  assert.equal(p.phase, 'ende');
  assert.deepEqual(p.wertung[0], [24, -5, -16, -3]);
  assert.equal(handPunkte(G('J g3')), 28);
});
test('Leerer Pot: passen alle, gewinnt der kleinste Wert', () => {
  const p = stelle(['r10', 's5', 'b13'], { pot: [] });
  ziehen(p, 0); ziehen(p, 1);
  assert.equal(p.phase, 'laeuft');
  ziehen(p, 2);
  assert.equal(p.sieger, 1);
  assert.deepEqual(p.wertung[0], [-5, 13, -8]);
});
test('Zeit um: lose Steine zurück, 3 Strafsteine', () => {
  let p = stelle(['r1 r2 r3 g9', 's5']);
  zeitUm(p, 0, { tisch: [G('r1 r2 r3'), G('g9')] });
  assert.deepEqual(p.tisch, [G('r1 r2 r3')]);
  assert.equal(p.spieler[0].hand.length, 4);
  assert.equal(p.dran, 1);
  p = stelle(['r1 r2 r3 g9', 's5']);
  zeitUm(p, 0, { tisch: [G('r1 r2 r3')] });
  assert.equal(p.spieler[0].hand.length, 1, 'gültiger Zug ohne Strafe');
  p = stelle(['g9', 's5'], { tisch: [G('r1 r2 r3 r4')] });
  zeitUm(p, 0, { tisch: [G('r1 r2'), G('r3 r4')] });
  assert.deepEqual(p.tisch, [G('r1 r2 r3 r4')], 'zerlegter Tisch wird wiederhergestellt');
  assert.equal(p.spieler[0].hand.length, 4);
  p = stelle(['r9 r10 r11 g9', 's5'], { tisch: [G('r1 r2 r3 r4')] });
  zeitUm(p, 0, { tisch: [G('r1 r2'), G('r3 r4 g9'), G('r9 r10 r11')] });
  assert.deepEqual(p.tisch, [G('r1 r2 r3 r4'), G('r9 r10 r11')], 'fertige eigene Gruppe bleibt, Tisch wie vorher');
  assert.equal(p.spieler[0].hand.length, 4, 'gelbe 9 zurück und 3 Strafsteine');
  p = stelle(['g9', 's5'], { pot: [] });
  zeitUm(p, 0, null); zeitUm(p, 1, null);
  assert.equal(p.phase, 'ende');
});
test('Auslosen und Austeilen', () => {
  for (let n = 2; n <= 4; n++) {
    const p = neuePartie(Array.from({ length: n }, (_, i) => ({ name: 'P' + i })));
    assert.ok(p.spieler.every((s) => s.hand.length === 14));
    assert.equal(p.pot.length, 106 - n * 14);
    const hoch = Math.max(...p.spieler.map((s) => s.letzte.n));
    assert.equal(p.spieler[p.dran].letzte.n, hoch);
  }
});
test('Sicht verrät keine fremden Steine und keinen Pot', () => {
  const p = neuePartie([{ name: 'A' }, { name: 'B' }]);
  const s = sicht(p, 0);
  assert.equal(typeof s.pot, 'number');
  assert.equal(s.spieler[1].hand, undefined);
  const text = JSON.stringify(s.spieler);
  assert.ok(!text.includes('[' + p.spieler[1].hand.join(',') + ']'));
});
test('Bestes Auslegen findet den Umbau aus Abbildung D', () => {
  const r = bestesAuslegen(G('g5 g6 g7 r5 r6 r7 s5 s6 s7 s8 s9'), G('s10 b5'), () => 1);
  assert.equal(r.wert, 2);
  assert.ok(r.gruppen.every(deute));
});
console.log('Alles in Ordnung');
