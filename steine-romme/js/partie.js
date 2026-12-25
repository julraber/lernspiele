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

// spieler: [{ name, computer }]
export function neuePartie(spieler, { stark = false } = {}, jetzt = Date.now()) {
  if (spieler.length < 2 || spieler.length > MAX_SPIELER) throw new RegelFehler(`Es spielen 2 bis ${MAX_SPIELER} Personen.`);
  const p = {
    stark, runde: 0, zugNr: 0, phase: 'ende', tisch: [], pot: [], neu: [], dran: 0, passen: 0, seit: jetzt, wertung: [], sieger: null,
    spieler: spieler.map((s) => ({ name: s.name, computer: !!s.computer, offen: false, hand: [], letzte: null })),
  };
  return neueRunde(p, jetzt);
}

export function neueRunde(p, jetzt = Date.now()) {
  if (p.phase !== 'ende') throw new RegelFehler('Die Runde läuft noch.');
  const pot = mischen(alleSteine());
  // Auslosen: Wer die höchste Ziffer zieht, beginnt. Bei Gleichstand ziehen die Besten noch einmal, Joker zählen nicht.
  let imRennen = p.spieler.map((_, i) => i);
  const gezogen = p.spieler.map(() => 0);
  while (imRennen.length > 1) {
    const ziffern = mischen(pot.filter((id) => !istJoker(id))).slice(0, imRennen.length).map(zahl);
    imRennen.forEach((i, k) => (gezogen[i] = ziffern[k]));
    const hoechste = Math.max(...ziffern);
    imRennen = imRennen.filter((_, k) => ziffern[k] === hoechste);
  }
  mischen(pot);
  p.spieler.forEach((s, i) => {
    s.hand = pot.splice(0, START_STEINE);
    s.offen = false;
    s.letzte = { art: 'los', n: gezogen[i] };
  });
  Object.assign(p, { runde: p.runde + 1, zugNr: p.zugNr + 1, phase: 'laeuft', tisch: [], pot, neu: [], dran: imRennen[0], passen: 0, seit: jetzt, sieger: null });
  return p;
}

function weiter(p, jetzt) {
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
  const r = pruefeZug({ alt: p.tisch, neu, hand: s.hand, offen: s.offen, beginn });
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

// Die 2 Minuten sind um. entwurf: { tisch, beginn }, so wie der Tisch gerade aussieht.
// Liegen nur gültige Gruppen da, zählt der Zug. Sonst gehen die nicht verbauten Steine zurück aufs Brett und es gibt
// 3 Strafsteine. Steine vom Tisch kommen nie auf ein Brett: Ist eine alte Gruppe zerlegt, liegt der Tisch wieder wie
// vorher da, und es bleiben nur die fertigen Gruppen aus eigenen Steinen.
export function zeitUm(p, i, entwurf, jetzt = Date.now()) {
  pruefeDran(p, i);
  const s = p.spieler[i];
  const lage = { alt: p.tisch, hand: s.hand, offen: s.offen };
  const tisch = entwurf?.tisch || [];
  const beginn = entwurf?.beginn || null;
  if (!pruefeZug({ ...lage, neu: tisch, beginn }).fehler) return legen(p, i, tisch, beginn, jetzt);
  const eigene = new Set(s.hand);
  const gerettet = tisch.map((g) => (deute(g) ? g : g.filter((id) => !eigene.has(id)))).filter((g) => g.length);
  const nurEigene = tisch.filter((g) => deute(g) && g.every((id) => eigene.has(id)));
  let r = pruefeZug({ ...lage, neu: gerettet, beginn });
  if (r.fehler) r = pruefeZug({ ...lage, neu: [...p.tisch, ...nurEigene], beginn });
  let gelegt = 0;
  p.neu = [];
  if (!r.fehler) {
    const weg = new Set(r.gelegt);
    s.hand = s.hand.filter((id) => !weg.has(id));
    s.offen = true;
    p.tisch = r.tisch;
    p.neu = r.gelegt;
    gelegt = r.gelegt.length;
  }
  const strafe = p.pot.splice(-STRAFSTEINE);
  s.hand.push(...strafe);
  s.letzte = { art: 'strafe', n: strafe.length, gelegt };
  // Ist der Pot leer, zählt ein abgelaufener Zug ohne Stein wie Passen, sonst könnte die Runde nie enden
  p.passen = strafe.length || gelegt ? 0 : p.passen + 1;
  if (!s.hand.length || p.passen >= p.spieler.length) beenden(p);
  else weiter(p, jetzt);
  return p;
}

// Was Person i sehen darf: eigene Steine, von den anderen nur die Anzahl.
// Nach der Runde liegen alle Bretter offen.
export function sicht(p, i, jetzt = Date.now()) {
  const ende = p.phase === 'ende';
  return {
    runde: p.runde, zugNr: p.zugNr, phase: p.phase, dran: p.dran, ich: i, sieger: p.sieger,
    rest: !ende ? Math.max(0, p.seit + ZUGZEIT_MS - jetzt) : null,
    tisch: p.tisch, pot: p.pot.length, neu: p.neu, wertung: p.wertung,
    hand: p.spieler[i]?.hand || [],
    spieler: p.spieler.map((s) => ({ name: s.name, computer: s.computer, offen: s.offen, anzahl: s.hand.length, letzte: s.letzte, hand: ende ? s.hand : undefined })),
  };
}
