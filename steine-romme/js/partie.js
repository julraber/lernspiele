// Ablauf einer Partie: austeilen, legen, ziehen, Zeit, Wertung. Läuft im Browser und auf dem Server.
import {
  alleSteine, handPunkte, pruefeZug, deute, zahl, istJoker, MAX_SPIELER,
  START_STEINE, STRAFSTEINE, ZUGZEIT_MS,
} from './regeln.js';

export class RegelFehler extends Error {}

// Zufallszahl von 0 bis n - 1, ohne Verzerrung
export function zufall(n) {
  const grenze = Math.floor(2 ** 32 / n) * n;
  const feld = new Uint32Array(1);
  do crypto.getRandomValues(feld); while (feld[0] >= grenze);
  return feld[0] % n;
}
function mischen(steine) {
  for (let i = steine.length - 1; i > 0; i--) {
    const j = zufall(i + 1);
    [steine[i], steine[j]] = [steine[j], steine[i]];
  }
  return steine;
}

// spieler: [{ name, computer }], jokerBeginn: dürfen Joker beim ersten Auslegen mitzählen?
export function neuePartie(spieler, { stark = false, jokerBeginn = false } = {}, jetzt = Date.now()) {
  if (spieler.length < 2 || spieler.length > MAX_SPIELER) throw new RegelFehler(`Es spielen 2 bis ${MAX_SPIELER} Personen.`);
  const p = {
    stark, jokerBeginn, runde: 0, zugNr: 0, phase: 'ende', tisch: [], pot: [], neu: [], dran: 0, passen: 0, seit: jetzt, wertung: [], sieger: null,
    spieler: spieler.map((s) => ({ name: s.name, computer: !!s.computer, offen: false, hand: [], letzte: null })),
  };
  return neueRunde(p, jetzt);
}

export function neueRunde(p, jetzt = Date.now()) {
  if (p.phase !== 'ende') throw new RegelFehler('Die Runde läuft noch.');
  const pot = mischen(alleSteine());
  // Auslosen: Wer die höchste Ziffer zieht, beginnt. Bei Gleichstand ziehen die Besten noch einmal
  // (angezeigt wird die erste Ziffer), Joker zählen nicht.
  let imRennen = p.spieler.map((_, i) => i);
  const gezogen = p.spieler.map(() => 0);
  while (imRennen.length > 1) {
    const ziffern = mischen(pot.filter((id) => !istJoker(id))).slice(0, imRennen.length).map(zahl);
    imRennen.forEach((i, k) => (gezogen[i] ||= ziffern[k]));
    const hoechste = Math.max(...ziffern);
    imRennen = imRennen.filter((_, k) => ziffern[k] === hoechste);
  }
  mischen(pot);
  p.spieler.forEach((s, i) => {
    s.hand = pot.splice(0, START_STEINE);
    s.offen = false;
    s.gesehen = [];
    s.letzte = { art: 'los', n: gezogen[i] };
  });
  Object.assign(p, { runde: p.runde + 1, zugNr: p.zugNr + 1, phase: 'laeuft', tisch: [], pot, neu: [], dran: imRennen[0], passen: 0, seit: jetzt, sieger: null });
  return p;
}

// gesehen: So lag der Tisch, als diese Person zuletzt dran war. Daran misst sicht(), was für sie neu ist.
function weiter(p, jetzt) {
  p.spieler[p.dran].gesehen = p.tisch;
  p.dran = (p.dran + 1) % p.spieler.length;
  p.zugNr++;
  p.seit = jetzt;
}
const pruefeDran = (p, i) => {
  if (p.phase !== 'laeuft') throw new RegelFehler('Die Runde ist zu Ende.');
  if (p.dran !== i) throw new RegelFehler('Du bist gerade nicht an der Reihe.');
};

// Wertung: Verlierer bekommen den Wert ihrer Steine als Minuspunkte, der Sieger die Summe als Pluspunkte.
// Ist der Pot leer und alle passen, gewinnt der kleinste Wert, und nur der Unterschied zu ihm zählt.
function beenden(p) {
  const werte = p.spieler.map((s) => handPunkte(s.hand));
  const kleinster = Math.min(...werte);
  // Gleich viele Punkte auf dem Brett: Es gewinnt, wer weniger Steine hat, danach wer zuerst an der Reihe wäre
  const reihe = p.spieler.map((_, k) => (p.dran + 1 + k) % p.spieler.length).filter((k) => werte[k] === kleinster);
  const sieger = reihe.reduce((a, b) => (p.spieler[b].hand.length < p.spieler[a].hand.length ? b : a));
  const punkte = werte.map((w) => kleinster - w);
  punkte[sieger] = werte.reduce((summe, w) => summe + (w - kleinster), 0);
  p.wertung.push(punkte.map((x) => x || 0));
  p.sieger = sieger;
  p.phase = 'ende';
  p.zugNr++;
}

export function legen(p, i, neu, beginn, jetzt = Date.now()) {
  pruefeDran(p, i);
  const s = p.spieler[i];
  const r = pruefeZug({ alt: p.tisch, neu, hand: s.hand, offen: s.offen, beginn, jokerBeginn: p.jokerBeginn });
  if (r.fehler) throw new RegelFehler(r.fehler);
  const weg = new Set(r.gelegt);
  s.hand = s.hand.filter((id) => !weg.has(id));
  s.offen = true;
  s.letzte = { art: 'gelegt', n: r.gelegt.length };
  p.tisch = r.tisch;
  p.neu = r.gelegt;
  p.passen = 0;
  if (!s.hand.length) beenden(p);
  else weiter(p, jetzt);
  return p;
}

export function ziehen(p, i, jetzt = Date.now()) {
  pruefeDran(p, i);
  const s = p.spieler[i];
  p.neu = [];
  if (p.pot.length) {
    s.hand.push(p.pot.pop());
    s.letzte = { art: 'gezogen', n: 1 };
    p.passen = 0;
  } else {
    s.letzte = { art: 'gepasst', n: 0 };
    p.passen++;
  }
  if (p.passen >= p.spieler.length) beenden(p);
  else weiter(p, jetzt);
  return p;
}

// Zerlegt eine Gruppe in ihre vollständigen Teile, lange zuerst. Was übrig bleibt, gehört zu keiner Serie oder Reihe.
function fertigeTeile(g) {
  if (deute(g)) return [g];
  for (let n = g.length - 1; n >= 3; n--) {
    for (let k = 0; k + n <= g.length; k++) {
      const teil = g.slice(k, k + n);
      if (deute(teil)) return [...fertigeTeile(g.slice(0, k)), teil, ...fertigeTeile(g.slice(k + n))];
    }
  }
  return [];
}

// Die 2 Minuten sind um. entwurf: { tisch, beginn }, so wie der Tisch gerade aussieht.
// Liegen nur gültige Gruppen da, zählt der Zug. Sonst bleibt der Umbau liegen, und alle Steine, die zu keiner
// vollständigen Serie oder Reihe gehören, kommen auf das Brett, auch wenn sie vorher auf dem Tisch lagen. Dazu gibt es
// 3 Strafsteine. Ohne Entwurf oder ohne geschaffte Beginnserie liegt der gemeinsame Tisch wieder wie vorher da.
export function zeitUm(p, i, entwurf, jetzt = Date.now()) {
  pruefeDran(p, i);
  const s = p.spieler[i];
  const lage = { hand: s.hand, offen: s.offen, jokerBeginn: p.jokerBeginn };
  const tisch = entwurf?.tisch || [];
  const beginn = entwurf?.beginn || null;
  if (!pruefeZug({ ...lage, alt: p.tisch, neu: tisch, beginn }).fehler) return legen(p, i, tisch, beginn, jetzt);
  const eigene = new Set(s.hand);
  const vorher = p.tisch.flat();
  const steine = tisch.flat();
  const da = new Set(steine);
  let neu = null;
  // Der Entwurf muss genau aus den Steinen vom Tisch und vom eigenen Brett bestehen
  if (da.size === steine.length && vorher.every((id) => da.has(id)) && steine.every((id) => eigene.has(id) || vorher.includes(id))) {
    neu = tisch.flatMap((g) => {
      const alle = fertigeTeile(g);
      const ohneEigene = fertigeTeile(g.filter((id) => !eigene.has(id)));
      return ohneEigene.flat().length > alle.flat().length ? ohneEigene : alle;
    });
    if (!s.offen) {
      const bleibt = new Set(neu.flat());
      if (pruefeZug({ ...lage, alt: [vorher.filter((id) => bleibt.has(id))], neu, beginn }).fehler) {
        neu = [...p.tisch, ...tisch.filter((g) => deute(g) && g.every((id) => eigene.has(id)))];
        if (pruefeZug({ ...lage, alt: p.tisch, neu, beginn }).fehler) neu = null;
      }
    }
  }
  let gelegt = 0;
  let vomTisch = 0;
  p.neu = [];
  if (neu) {
    const liegt = new Set(neu.flat());
    const lose = vorher.filter((id) => !liegt.has(id));
    p.neu = s.hand.filter((id) => liegt.has(id));
    p.tisch = neu.map((g) => deute(g).steine);
    s.hand = [...s.hand.filter((id) => !liegt.has(id)), ...lose];
    gelegt = p.neu.length;
    vomTisch = lose.length;
    if (gelegt) s.offen = true;
  }
  const strafe = p.pot.splice(-STRAFSTEINE);
  s.hand.push(...strafe);
  s.letzte = { art: 'strafe', n: strafe.length, gelegt, vomTisch };
  // Ist der Pot leer, zählt ein abgelaufener Zug ohne Stein wie Passen, sonst könnte die Runde nie enden
  p.passen = strafe.length || gelegt || vomTisch ? 0 : p.passen + 1;
  if (!s.hand.length || p.passen >= p.spieler.length) beenden(p);
  else weiter(p, jetzt);
  return p;
}

// Was hat sich auf dem Tisch geändert? neu: lag vorher nicht da, umgelegt: gehörte vorher zu einer anderen Gruppe.
// Jede Gruppe von jetzt wird mit der alten verglichen, der sie am ähnlichsten ist.
export function aenderungen(vorher, jetzt) {
  const lag = new Set(vorher.flat());
  const paare = [];
  jetzt.forEach((g, i) => vorher.forEach((a, k) => {
    const n = g.filter((id) => a.includes(id)).length;
    if (n) paare.push({ i, k, n });
  }));
  paare.sort((x, y) => y.n - x.n || x.i - y.i || x.k - y.k);
  const partner = new Map();
  const vergeben = new Set();
  for (const { i, k } of paare) {
    if (partner.has(i) || vergeben.has(k)) continue;
    partner.set(i, vorher[k]);
    vergeben.add(k);
  }
  const neu = [];
  const umgelegt = [];
  jetzt.forEach((g, i) => g.forEach((id) => {
    if (!lag.has(id)) neu.push(id);
    else if (!partner.get(i)?.includes(id)) umgelegt.push(id);
  }));
  return { neu, umgelegt };
}

// Was Person i sehen darf: eigene Steine, von den anderen nur die Anzahl.
// Nach der Runde liegen alle Bretter offen.
export function sicht(p, i, jetzt = Date.now()) {
  const ende = p.phase === 'ende';
  return {
    runde: p.runde, zugNr: p.zugNr, phase: p.phase, dran: p.dran, ich: i, sieger: p.sieger, jokerBeginn: p.jokerBeginn !== false,
    rest: !ende ? Math.max(0, p.seit + ZUGZEIT_MS - jetzt) : null,
    tisch: p.tisch, pot: p.pot.length, ...(p.spieler[i]?.gesehen ? aenderungen(p.spieler[i].gesehen, p.tisch) : { neu: p.neu, umgelegt: [] }), wertung: p.wertung,
    hand: p.spieler[i]?.hand || [],
    spieler: p.spieler.map((s) => ({ name: s.name, computer: s.computer, offen: s.offen, anzahl: s.hand.length, letzte: s.letzte, hand: ende ? s.hand : undefined })),
  };
}
