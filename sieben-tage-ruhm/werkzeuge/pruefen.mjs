// Rechnet alle möglichen Spielverläufe durch und prüft die Eckwerte aus dem Konzept.
// Aufruf aus dem Ordner der Website:  node sieben-tage-ruhm/werkzeuge/pruefen.mjs
import { simuliere, optionen, REIHENFOLGE, zeitreise, laborFeed, laborStimme } from '../js/regeln.js';
import { LABOR } from '../js/inhalte.js';

// Für die Zimmertour reichen drei Vertreter: 0, 3 und 6 Funde (0, 1 und 2 Punkte)
const SUCH = [0, 3, 6];

let anzahl = 0;
let min = Infinity, max = -Infinity, maxWeg = null, maxFair = 0;
let fairMin = Infinity, fairMax = -Infinity;
let rueckWeg = null;
const varianten = new Set();

function weiter(i, ent) {
  if (i === REIHENFOLGE.length) {
    const r = simuliere(ent);
    anzahl++;
    if (r.offen) throw new Error('Verlauf unvollständig: ' + JSON.stringify(ent));
    varianten.add(ent.t3a === 'ohne' || ent.t3a === 'ad' ? 'A' : 'B');
    if (r.follower < min) min = r.follower;
    if (r.follower > max || (r.follower === max && r.summe > maxFair)) { max = r.follower; maxWeg = { ...ent }; maxFair = r.summe; }
    if (r.summe === 20) { fairMin = Math.min(fairMin, r.follower); fairMax = Math.max(fairMax, r.follower); }
    return;
  }
  const id = REIHENFOLGE[i];
  if (id === 't6b') {
    for (const n of SUCH) weiter(i + 1, { ...ent, t6b: n });
    return;
  }
  for (const o of optionen(id, ent)) weiter(i + 1, { ...ent, [id]: o.id });
}
weiter(0, {});

// Rücksichtslos: immer 0 Punkte, davon die höchste Zahl
function gierig(punkte) {
  const ent = {};
  for (const id of REIHENFOLGE) {
    if (id === 't6b') { ent.t6b = punkte === 0 ? 0 : 6; continue; }
    const kandidaten = optionen(id, ent).filter((o) => o.f === punkte);
    const wert = (o) => (typeof o.follower === 'number' ? o.follower * (1 - (o.verlust || 0)) : 0);
    kandidaten.sort((a, b) => wert(b) - wert(a));
    ent[id] = kandidaten[0].id;
  }
  return simuliere(ent);
}
const rueck = gierig(0);
const fair = gierig(2);

const zeilen = [
  ['Verläufe', anzahl, 78732],
  ['Rücksichtslos, Follower', rueck.follower, 920],
  ['Rücksichtslos, Fairness', rueck.summe, 0],
  ['Fair, höchste Zahl, Follower', fair.follower, 1080],
  ['Fair, höchste Zahl, Fairness', fair.summe, 20],
  ['Fair, niedrigster Stand', fairMin, 920],
  ['Fair, höchster Stand', fairMax, 1080],
  ['Meiste Follower', max, 1420],
  ['Tag 5, beide Varianten', [...varianten].sort().join(' und '), 'A und B'],
];
// Zeitreise: Wechsel der Variante an Tag 5 muss immer eine passende Antwort finden
let zeitreiseOk = true;
for (const t3a of ['ad', 'nein', 'ohne', 'anfang']) {
  const basis = { t1: 'kuchen', t2: 'neugierig', t3a, t3b: 'ehrlich', t4a: 'eigene', t4b: 'nein', t6a: 'ablehnen', t6b: 6, t7: 'ablehnen' };
  for (const o5 of optionen('t5', basis)) {
    for (const neu of ['ad', 'nein', 'ohne', 'anfang']) {
      const z = zeitreise({ ...basis, t5: o5.id }, 't3a', neu);
      if (simuliere(z.ent).offen) zeitreiseOk = false;
    }
  }
}
zeilen.push(['Zeitreise über beide Varianten von Tag 5', zeitreiseOk ? 'ja' : 'nein', 'ja']);

// Labor: Zapplos Startstellung macht nicht alle zufrieden, mindestens eine Stellung schon
let loesungen = 0;
for (let a = 0; a < 5; a++) for (let b = 0; b < 5; b++) for (let c = 0; c < 5; c++) for (let d = 0; d < 5; d++) {
  const feed = laborFeed({ streit: a, neu: b, ehrlich: c, freunde: d });
  if (LABOR.personen.every((p) => laborStimme(p, feed).stimmung === 'zufrieden')) loesungen++;
}
const startFeed = laborFeed(LABOR.start);
const startZufrieden = LABOR.personen.filter((p) => laborStimme(p, startFeed).stimmung === 'zufrieden').length;
zeilen.push(['Labor, zufrieden mit Zapplos Startstellung', startZufrieden, 0]);
zeilen.push(['Labor lösbar', loesungen > 0 ? 'ja' : 'nein', 'ja']);

let ok = true;
for (const [name, ist, soll] of zeilen) {
  const passt = String(ist) === String(soll);
  if (!passt) ok = false;
  console.log(`${passt ? 'ok    ' : 'FEHLER'}  ${name}: ${ist}${passt ? '' : ` (soll ${soll})`}`);
}
console.log(`\nWeg zu ${max} Followern (Fairness ${maxFair}):`, JSON.stringify(maxWeg));
console.log(`Niedrigster Stand überhaupt: ${min}`);
console.log(`Labor: ${loesungen} von 625 Reglerstellungen machen alle drei zufrieden`);
process.exit(ok ? 0 : 1);
