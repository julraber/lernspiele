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
// Größte Steinbreite, bei der n Steine auf das Brett passen
export function brettBreite(n, breite, hoehe, max, abstand = 3, min = 20) {
  for (let b = max; b > min; b--) {
    const proZeile = Math.floor((breite + abstand) / (b + abstand));
    const zeilen = Math.ceil(n / proZeile);
    if (zeilen * (b * HOEHE + abstand + 4) <= hoehe) return b;
  }
  return min;
}
// Größte Steinbreite, bei der alle Gruppen auf den Tisch passen. Unter min wird gescrollt.
export function tischBreite(laengen, breite, hoehe, max, min, abstand, rand) {
  for (let b = max; b > min; b--) {
    let zeilen = 1;
    let x = 0;
    let passtAlles = true;
    for (const n of laengen) {
      const w = n * (b + 1) + rand;
      if (w > breite) { passtAlles = false; break; }
      if (x && x + abstand + w > breite) { zeilen++; x = w; } else x += (x ? abstand : 0) + w;
    }
    if (passtAlles && zeilen * (b * HOEHE + rand) + (zeilen - 1) * abstand <= hoehe) return b;
  }
  return min;
}
