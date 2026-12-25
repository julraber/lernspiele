// Lässt Computergegner ganze Partien spielen und prüft jeden Zug.
// Aufruf: node steine-romme/tests/partien.test.mjs [Anzahl Partien] [einfach|stark]
import assert from 'node:assert/strict';
import { deute, handPunkte, istJoker, ERSTE_PUNKTE } from '../js/regeln.js';
import { neuePartie, neueRunde } from '../js/partie.js';
import { computerZug } from '../js/computer.js';

const anzahl = Number(process.argv[2]) || 20;
const arten = process.argv[3] ? [process.argv[3] === 'stark'] : [false, true];
for (const stark of arten) {
  const zeiten = [];
  let runden = 0;
  let leer = 0;
  for (let k = 0; k < anzahl; k++) {
    const n = 2 + (k % 3);
    const p = neuePartie(Array.from({ length: n }, (_, i) => ({ name: 'P' + i, computer: true })), { stark, jokerBeginn: k % 2 === 1 });
    for (let r = 0; r < 2; r++) {
      let zuege = 0;
      while (p.phase === 'laeuft') {
        const i = p.dran;
        const { offen } = p.spieler[i];
        const t = performance.now();
        computerZug(p);
        zeiten.push(performance.now() - t);
        assert.ok(++zuege < 1000, 'Partie endet nicht');
        // Erstes Auslegen: ohne Joker müssen die eigenen echten Steine reichen
        if (!offen && p.spieler[i].offen && !p.jokerBeginn) assert.ok(handPunkte(p.neu.filter((id) => !istJoker(id))) >= ERSTE_PUNKTE);
        const alle = [...p.pot, ...p.tisch.flat(), ...p.spieler.flatMap((s) => s.hand)];
        assert.equal(alle.length, 106);
        assert.equal(new Set(alle).size, 106);
        assert.ok(p.tisch.every(deute));
      }
      runden++;
      if (p.spieler.every((s) => s.hand.length)) leer++;
      assert.equal(p.wertung.at(-1).reduce((a, b) => a + b, 0), 0);
      if (r === 0) neueRunde(p);
    }
  }
  zeiten.sort((a, b) => a - b);
  const bei = (q) => zeiten[Math.floor((zeiten.length - 1) * q)].toFixed(1);
  console.log(`ok  ${stark ? 'stark  ' : 'einfach'} ${runden} Runden, ${leer} durch leeren Pot beendet, Zug: Mitte ${bei(0.5)} ms, 99 % ${bei(0.99)} ms, längster ${bei(1)} ms`);
}
