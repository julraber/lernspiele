// Was passiert, wenn man Steine an eine Gruppe legt oder herausnimmt. Reine Funktionen, siehe tests/legehilfe.test.mjs
import { deute, farbe, zahl, istJoker, punkteVon, ERSTE_PUNKTE } from './regeln.js';

// Legt Steine an eine Gruppe. Nimmt ein Stein in einer Serie den Platz eines Jokers ein, rückt der Joker ans Ende. Ergebnis: eine Liste von Gruppen, meistens nur eine.
export function einfuegen(gruppe, ids, stelle = gruppe.length) {
  const neu = [...gruppe.slice(0, stelle), ...ids, ...gruppe.slice(stelle)];
  const fertig = deute(neu);
  if (fertig) return [fertig.steine];
  const alt = deute(gruppe);
  const id = ids[0];
  if (alt && ids.length === 1 && !istJoker(id)) {
    const echte = alt.steine.filter((x) => !istJoker(x));
    if (alt.art === 'serie' && farbe(id) === farbe(echte[0])) {
      const k = alt.werte.indexOf(zahl(id));
      if (k >= 0) {
        // Doppelter Stein teilt eine lange Serie in zwei
        const teile = [[...alt.steine.slice(0, k), id], alt.steine.slice(k)];
        if (teile.every(deute)) return teile;
      }
    }
    // Volle Reihe mit Joker: Der richtige Stein löst ihn ab, der Joker liegt danach frei daneben
    if (alt.art === 'reihe' && alt.steine.length === 4 && echte.length === 3 && zahl(id) === zahl(echte[0]) && !echte.some((x) => farbe(x) === farbe(id))) {
      return [[...echte, id], alt.steine.filter(istJoker)];
    }
  }
  return [neu];
}

// Könnte aus diesen Steinen noch eine Serie oder Reihe werden?
function kannWerden(steine) {
  const echte = steine.filter((id) => !istJoker(id));
  const zahlen = new Set(echte.map(zahl));
  const farben = new Set(echte.map(farbe));
  const reihe = zahlen.size <= 1 && farben.size === echte.length && steine.length <= 4;
  const serie = farben.size <= 1 && zahlen.size === echte.length && steine.length <= 13;
  return reihe || serie;
}
// Meint ein Tipp auf diese Gruppe „hier anlegen“?
export function passt(gruppe, ids) {
  const neu = einfuegen(gruppe, ids);
  if (neu.length > 1 || deute(neu[0])) return true;
  return !deute(gruppe) && kannWerden(neu[0]);
}

// Nimmt Steine aus einer Gruppe. Bleiben links und rechts der Lücke vollständige Serien, werden daraus zwei Gruppen.
export function herausnehmen(gruppe, ids) {
  const weg = new Set(ids);
  const rest = gruppe.filter((id) => !weg.has(id));
  if (!rest.length) return [];
  if (deute(gruppe)?.art === 'serie' && !deute(rest)) {
    const teile = [[]];
    for (const id of gruppe) {
      if (weg.has(id)) teile.push([]);
      else teile.at(-1).push(id);
    }
    const volle = teile.filter((t) => t.length);
    if (volle.length > 1 && volle.every(deute)) return volle;
  }
  return [rest];
}

// Die fertigen Teile einer Gruppe, die ohne ihre Joker übrig bleiben
function teileOhneJoker(gruppe) {
  const d = deute(gruppe);
  if (!d) return [];
  if (d.art === 'reihe') return [d.steine.filter((id) => !istJoker(id))].filter(deute);
  const teile = [[]];
  for (const id of d.steine) {
    if (istJoker(id)) teile.push([]);
    else teile.at(-1).push(id);
  }
  return teile.filter(deute);
}

// Beginnserie: die fertigen Gruppen nur aus eigenen Steinen, sobald sie 30 Punkte wert sind.
// Ohne jokerBeginn zählen nur Teile, die auch ohne Joker vollständig sind. Hat man danach weitergebaut, gilt der gemerkte Stand, solange seine Steine noch auf dem Tisch liegen.
export function beginnSuchen(tisch, eigene, bisher, jokerBeginn = true) {
  const fertige = tisch.filter((g) => deute(g) && g.every((id) => eigene.has(id)));
  const gruppen = jokerBeginn ? fertige : fertige.flatMap(teileOhneJoker);
  const punkte = punkteVon(gruppen);
  if (punkte >= ERSTE_PUNKTE) return { beginn: gruppen.map((g) => [...g]), punkte };
  const liegt = new Set(tisch.flat());
  if (bisher && bisher.flat().every((id) => liegt.has(id))) return { beginn: bisher, punkte: ERSTE_PUNKTE };
  return { beginn: null, punkte };
}

// ---------- Größe der Steine
export const HOEHE = 4 / 3; // Verhältnis Höhe zu Breite
// Das Brett hat zwei Reihen. Größte Steinbreite b, bei der n Steine darauf stehen können, und platz: so viele je Reihe
export function brettMass(n, breite, hoehe, max, abstand = 3) {
  for (let b = max; b > 10; b--) {
    const platz = Math.floor((breite + abstand) / (b + abstand));
    if (b * HOEHE <= hoehe && platz * 2 >= n) return { b, platz };
  }
  return { b: 10, platz: Math.max(1, Math.ceil(n / 2)) };
}
// Verteilt die Steine auf die beiden Reihen. unten: Steine, die schon in der unteren Reihe stehen.
// Ohne unten füllt sich erst die obere Reihe. Was in einer Reihe keinen Platz hat, rückt in die andere.
export function aufstellen(hand, platz, unten = null) {
  if (!unten) return [hand.slice(0, platz), hand.slice(platz)];
  const reihen = [hand.filter((id) => !unten.has(id)), hand.filter((id) => unten.has(id))];
  while (reihen[0].length > platz) reihen[1].unshift(reihen[0].pop());
  while (reihen[1].length > platz && reihen[0].length < platz) reihen[0].push(reihen[1].shift());
  return reihen;
}

// ---------- Gruppen auf dem Tisch verteilen
export const RAND = 8; // Innenabstand und Rahmen einer Gruppe, beide Seiten zusammen
// Von luftig bis eng. bis: kleinste Steinbreite dieser Stufe als Anteil von max, quer und hoch: Abstände in Steinbreiten
const STUFEN = [
  { bis: 0.9, quer: 0.8, hoch: 0.36 },
  { bis: 0.78, quer: 0.5, hoch: 0.2 },
  { bis: 0, quer: 0.2, hoch: 0.12 },
];
// Erst bekommt jede Gruppe eine eigene Zeile, danach entsteht rechts daneben die nächste Spalte
function inSpalten(masse, zeilen, breite, quer) {
  const orte = [];
  let x = 0;
  for (let k = 0; k < masse.length; k += zeilen) {
    const spalte = masse.slice(k, k + zeilen);
    spalte.forEach((w, z) => orte.push({ x, zeile: z }));
    const w = Math.max(...spalte);
    if (x + w > breite) return null;
    x += w + quer;
  }
  return orte;
}
// Passen keine geraden Spalten mehr, kommt jede weitere Gruppe in die Zeile, in der am meisten Platz ist
function inLuecken(masse, zeilen, breite, quer) {
  const enden = Array(zeilen).fill(0);
  const orte = [];
  for (const w of masse) {
    const z = enden.indexOf(Math.min(...enden));
    if (enden[z] + w > breite) return null;
    orte.push({ x: enden[z], zeile: z });
    enden[z] += w + quer;
  }
  return orte;
}
function derReiheNach(masse, breite, quer) {
  let x = 0;
  let zeile = 0;
  return masse.map((w) => {
    if (x && x + w > breite) [x, zeile] = [0, zeile + 1];
    const ort = { x, zeile };
    x += w + quer;
    return ort;
  });
}
// Verteilt Gruppen mit so vielen Steinen wie in laengen. Ergebnis: Steinbreite b, Stufe, Orte in Pixeln und Gesamthöhe.
// Ab min wird gescrollt. ab: Stufe und Breite, mit denen es höchstens weitergeht, damit der Tisch im Zug ruhig bleibt.
export function verteilen(laengen, breite, hoehe, max, min, ab = null) {
  const passend = Math.floor((breite - RAND) / Math.max(3, ...laengen)) - 1; // die längste Serie braucht Platz in einer Zeile
  const oben = Math.max(20, Math.min(max, passend, ab?.b ?? max));
  const unten = Math.min(oben, min);
  const fertig = (b, stufe, orte) => {
    const { hoch } = STUFEN[stufe];
    const h = b * HOEHE + RAND;
    const schritt = h + Math.round(b * hoch);
    return { b, stufe, orte: orte.map((o) => ({ x: o.x, y: Math.round(o.zeile * schritt) })), hoehe: orte.length ? Math.ceil(Math.max(...orte.map((o) => o.zeile)) * schritt + h) : 0 };
  };
  for (let stufe = ab?.stufe ?? 0; stufe < STUFEN.length; stufe++) {
    const { bis, quer, hoch } = STUFEN[stufe];
    const beginn = stufe ? Math.min(oben, Math.ceil(max * STUFEN[stufe - 1].bis)) : oben;
    for (let b = beginn; b >= Math.max(unten, Math.floor(max * bis)); b--) {
      const masse = laengen.map((n) => n * (b + 1) + RAND);
      const q = Math.round(b * quer);
      const luft = Math.round(b * hoch);
      const zeilen = Math.max(1, Math.floor((hoehe + luft) / (b * HOEHE + RAND + luft)));
      const orte = inSpalten(masse, zeilen, breite, q) || inLuecken(masse, zeilen, breite, q);
      if (orte) return fertig(b, stufe, orte);
      const reihum = derReiheNach(masse, breite, q);
      if (reihum.at(-1).zeile < zeilen) return fertig(b, stufe, reihum);
    }
  }
  const stufe = STUFEN.length - 1;
  return fertig(unten, stufe, derReiheNach(laengen.map((n) => n * (unten + 1) + RAND), breite, Math.round(unten * STUFEN[stufe].quer)));
}
