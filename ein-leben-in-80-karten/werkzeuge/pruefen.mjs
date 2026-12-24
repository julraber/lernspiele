// Prüft die Regeln aus dem Konzept („Vor dem Einsatz testen“).
// Aufruf aus dem Ordner der Website:  node ein-leben-in-80-karten/werkzeuge/pruefen.mjs
import { PHASEN, EREIGNISSE, BEREICH_IDS, TAUSCH_MAX } from '../js/inhalte.js';
import {
  neuesLeben, ziehbar, rueckenwind, umlegbar, bewerte, gaeste, tauschStarten, tauschen, summenStimmen, zahl, auftragErfuellt,
} from '../js/regeln.js';

let fehler = 0;
const pruefe = (ok, text) => {
  console.log(`${ok ? 'ok    ' : 'FEHLER'}  ${text}`);
  if (!ok) fehler++;
};

// Summen
pruefe(PHASEN.map((p) => p.karten).join() === '6,8,11,11', 'Karten je Phase 6, 8, 11, 11');
pruefe(PHASEN.reduce((s, p) => s + p.karten, 0) === 36, 'zusammen 36 Karten');
pruefe(PHASEN.map((p) => p.frei).join() === '3,5,7,9', 'freie Karten 3, 5, 7, 9');
pruefe(PHASEN.reduce((s, p) => s + p.frei, 0) === 24, 'zusammen 24 freie Karten');
pruefe(PHASEN.every((p) => p.arbeit + p.haushalt + p.frei === p.karten), 'Pflicht + frei = Karten in jeder Phase');
pruefe(Object.keys(EREIGNISSE).length === 16, '16 Ereignisse');
pruefe([1, 2, 3, 4].every((n) => Object.values(EREIGNISSE).filter((e) => e.phase === n).length === 4), 'vier Ereignisse je Phase');
pruefe(Object.values(EREIGNISSE).filter((e) => e.phase === 1).every((e) => !e.rw), 'Phase 1 ohne Rückenwind');
pruefe(Object.values(EREIGNISSE).filter((e) => e.phase > 1).every((e) => e.rw), 'Phase 2 bis 4 mit Rückenwind');
// Gelesen wird: Titel, Text und eine der Folgen
const woerter = Object.values(EREIGNISSE).flatMap((e) => [e.umlegen, e.bleiben, e.rw?.text].filter(Boolean).map((f) => [e.titel, e.text, f].join(' ').split(/\s+/).length));
pruefe(Math.max(...woerter) <= 40, `höchstens 40 Wörter je Ereignis mit Folge (längstes: ${Math.max(...woerter)})`);
const alleTexte = JSON.stringify(EREIGNISSE);
pruefe(!alleTexte.includes('!'), 'keine Ausrufezeichen in den Ereignissen');

// Alle freien Karten einer Phase in einen Bereich: Es erscheint trotzdem ein passendes Ereignis
for (let p = 0; p < 4; p++) {
  for (const b of BEREICH_IDS) {
    const L = neuesLeben(['freunde', 'familie', 'musse']);
    L.phase = p;
    L.frei[p] = L.frei[p].map(() => b);
    const pool = ziehbar(L, p);
    if (!pool.length || pool.some((id) => EREIGNISSE[id].ziel === b)) {
      pruefe(false, `Phase ${p + 1}, alles bei ${b}: passendes Ereignis`);
    }
  }
}
pruefe(true, 'alle freien Karten in einem Bereich: in jeder Phase kommt ein Ereignis, nie für genau diesen Bereich');

// Umlegen ist immer möglich, wenn ein Ereignis gezogen wurde
let umlegenImmer = true;
for (let p = 0; p < 4; p++) {
  for (let r = 0; r < 300; r++) {
    const L = neuesLeben([]);
    L.phase = p;
    L.frei[p] = L.frei[p].map(() => BEREICH_IDS[Math.floor(Math.random() * 7)]);
    for (const id of ziehbar(L, p)) if (!umlegbar(L, id).length) umlegenImmer = false;
  }
}
pruefe(umlegenImmer, 'Umlegen ist bei jedem gezogenen Ereignis möglich');

// Rückenwind zählt nur freie Karten aus abgeschlossenen früheren Phasen
{
  const L = neuesLeben([]);
  L.phase = 1;
  L.frei[0] = ['familie', 'arbeit', 'musse'];
  L.frei[1] = ['familie', 'familie', 'familie', 'arbeit', 'arbeit'];
  pruefe(!rueckenwind(L, 'p2-angebot').frei, 'Rückenwind: eine Karte bei Familie in Phase 1 reicht nicht (Phase 2 zählt nicht)');
  L.frei[0] = ['familie', 'familie', 'musse'];
  pruefe(rueckenwind(L, 'p2-angebot').frei, 'Rückenwind: zwei Karten bei Familie in Phase 1 reichen');
  pruefe(zahl(L.frei, 'arbeit', 1) === 0, 'Pflichtkarten zählen nicht (Arbeit in Phase 1 ohne freie Karte: 0)');
}

// Rückmeldung zu den Leitsätzen
const leer = () => PHASEN.map((p) => Array(p.frei).fill('arbeit'));
{
  const f = leer();
  f[0][0] = 'freunde'; f[1][0] = 'freunde'; f[1][1] = 'freunde'; f[2][0] = 'freunde'; f[2][1] = 'freunde';
  pruefe(bewerte(f, 'freunde').art === 'getragen', 'genau 5 Karten in 3 Phasen: getragen');
}
{
  const f = leer();
  f[1][0] = 'freunde'; f[1][1] = 'freunde'; f[1][2] = 'freunde'; f[2][0] = 'freunde'; f[2][1] = 'freunde';
  pruefe(bewerte(f, 'freunde').art === 'luecken', '5 Karten in 2 Phasen: mit Lücken');
}
{
  const f = leer();
  f[2][0] = 'freunde';
  pruefe(bewerte(f, 'freunde').art === 'kaum', '1 Karte: kaum');
  f[3][0] = 'freunde';
  const u = bewerte(f, 'freunde');
  pruefe(u.art === 'luecken', '2 Karten: mit Lücken');
  pruefe(u.text.includes('In den Phasen Aufbruch ins Leben und Aufbau des Lebens lag keine'), `Lücken nennen die leeren Phasen („${u.text}“)`);
  pruefe(bewerte(leer(), 'freunde').text.includes('keine freie Karte'), '0 Karten: eigener Satz');
}
{
  const f = leer();
  f[0][0] = 'freunde'; f[1][0] = 'freunde'; f[2][0] = 'freunde'; f[3][0] = 'freunde';
  pruefe(bewerte(f, 'freunde').text.includes('In jeder Phase war etwas Zeit'), 'Lücken mit einer Karte in jeder Phase: eigener zweiter Satz');
}
{
  // 15 von 24 reichen für drei getragene Leitsätze
  const f = PHASEN.map((p) => Array(p.frei).fill('musse'));
  const plan = [['freunde', 'familie', 'traeume'], ['freunde', 'familie', 'traeume', 'freunde', 'familie'], ['traeume', 'freunde', 'familie', 'traeume'], ['freunde', 'familie', 'traeume']];
  plan.forEach((liste, p) => liste.forEach((b, i) => { f[p][i] = b; }));
  const alle = ['freunde', 'familie', 'traeume'].every((b) => bewerte(f, b).art === 'getragen');
  pruefe(alle, 'mit 15 freien Karten können alle drei Leitsätze tragen');
}

// Gäste: Gleichstand, gewählter Leitsatz geht vor
{
  const f = PHASEN.map((p) => Array(p.frei).fill(null));
  const verteilung = ['arbeit', 'arbeit', 'arbeit', 'freunde', 'freunde', 'freunde', 'familie', 'gesundheit', 'traeume', 'engagement', 'musse', 'musse', 'musse', 'arbeit', 'freunde', 'familie', 'gesundheit', 'traeume', 'engagement', 'familie', 'gesundheit', 'traeume', 'engagement', 'familie'];
  let k = 0;
  f.forEach((ph) => ph.forEach((_, i) => { ph[i] = verteilung[k++]; }));
  const g1 = gaeste(f, ['arbeit']);
  const g2 = gaeste(f, ['freunde']);
  pruefe(g1[0].bereich === 'arbeit' && g2[0].bereich === 'freunde', 'Gleichstand bei den meisten Karten: gewählter Leitsatz geht vor');
  pruefe(g1[1].bereich !== g1[0].bereich, 'zwei verschiedene Gäste');
}

// Tauschrunde: höchstens drei Karten, kein Wechsel zwischen Phasen
{
  const L = neuesLeben(['freunde']);
  L.frei = PHASEN.map((p) => Array(p.frei).fill('arbeit'));
  L.phase = 4;
  tauschStarten(L);
  const z = [tauschen(L, 0, 0, 'freunde', TAUSCH_MAX), tauschen(L, 1, 0, 'freunde', TAUSCH_MAX), tauschen(L, 2, 0, 'freunde', TAUSCH_MAX), tauschen(L, 3, 0, 'freunde', TAUSCH_MAX)];
  pruefe(z.join() === 'true,true,true,false', 'Tauschrunde stoppt nach 3 Karten');
  pruefe(summenStimmen(L.tausch.frei), 'Tauschen ändert die Summen je Phase nicht');
  pruefe(L.frei[0][0] === 'arbeit', 'das echte Lebensbild bleibt unverändert');
  pruefe(!tauschen(L, 0, 99, 'freunde', 99), 'keine Karte außerhalb ihrer Phase');
}

// Zweites Leben: Rückenwind-Auftrag mit dem Plan aus dem Konzept erfüllbar
{
  const L = neuesLeben(['freunde', 'familie', 'musse'], 'rueckenwind');
  L.frei[0] = ['engagement', 'freunde', 'familie'];
  L.frei[1] = ['engagement', 'freunde', 'familie', 'musse', 'musse'];
  L.phase = 2;
  const geht = ['p3-anruf', 'p3-betrieb', 'p3-hochwasser', 'p3-nummer'].every((id) => rueckenwind(L, id).frei);
  pruefe(geht, 'Rückenwind-Auftrag: mit je zwei Karten bei Engagement, Freunde, Familie, Muße ist jeder Rückenwind in Phase 3 offen');
  L.ereignisse[2].push({ id: 'p3-anruf', wahl: 'rueckenwind' });
  pruefe(auftragErfuellt(L).erfuellt, 'Rückenwind-Auftrag gilt als erfüllt');
}

console.log(fehler ? `\n${fehler} Fehler` : '\nAlle Prüfungen bestanden');
process.exit(fehler ? 1 : 0);
