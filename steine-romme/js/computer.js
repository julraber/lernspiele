// Computergegner. Zwei Spielweisen:
// - einfach: legt fertige Gruppen vom Brett und legt an vorhandene an
// - stark: baut den ganzen Tisch in Gedanken neu und findet so das beste Auslegen
import { deute, farbe, zahl, istJoker, punkteVon, ERSTE_PUNKTE } from './regeln.js';
import { legen, ziehen } from './partie.js';

// So viele Möglichkeiten darf eine Suche höchstens ansehen, damit das Spiel auch am Handy nicht stockt
const GRENZE = 400000;

// ---------- Bestes Auslegen
// Geht die Ziffern 1 bis 13 der Reihe nach durch und merkt sich je Farbe, wie lang die offenen Serien sind
// (0, 1, 2 oder „3 und mehr“). Alle Steine vom Tisch müssen wieder vorkommen, Steine vom Brett dürfen.
// wert(id) bewertet einen Stein vom Brett. Ergebnis: { gruppen, wert } oder null, wenn die Suche zu groß wird.
export function bestesAuslegen(tisch, hand, wert, grenze = GRENZE) {
  const leer = () => Array.from({ length: 4 }, () => Array.from({ length: 14 }, () => []));
  const pflicht = leer();
  const frei = leer();
  const jokerTisch = tisch.filter(istJoker);
  const jokerHand = hand.filter(istJoker);
  for (const id of tisch) if (!istJoker(id)) pflicht[farbe(id)][zahl(id)].push(id);
  for (const id of hand) if (!istJoker(id)) frei[farbe(id)][zahl(id)].push(id);
  const jokerAlle = jokerTisch.length + jokerHand.length;
  const jokerWert = jokerHand.length ? wert(jokerHand[0]) : 0;
  const bahnen = 2; // jeden Stein gibt es zweimal

  // Zustand einer Farbe: [Anzahl Serien mit Länge 1, mit Länge 2, mit Länge 3 und mehr]
  const nr = (z) => z[0] + z[1] * 4 + z[2] * 16;
  const memo = new Map();
  let schritte = 0;
  const gruppenZahl = (g, summe) => {
    if (!summe) return 0;
    const k = Math.max(Math.ceil(summe / 4), ...g);
    return k * 3 <= summe ? k : -1;
  };

  function suche(z, stand, joker) {
    if (z === 14) {
      if (stand.some((s) => s[0] || s[1])) return null;
      // Joker vom Tisch müssen wieder liegen
      const benutzt = jokerAlle - joker;
      if (benutzt < jokerTisch.length) return null;
      return { wert: (benutzt - jokerTisch.length) * jokerWert };
    }
    const key = `${z}|${nr(stand[0])}|${nr(stand[1])}|${nr(stand[2])}|${nr(stand[3])}|${joker}`;
    if (memo.has(key)) return memo.get(key);
    let beste = null;
    const wahl = [];
    const g = [0, 0, 0, 0];
    const farbeWaehlen = (f, jRest, summe) => {
      if (f === 4) {
        if (gruppenZahl(g, summe) < 0) return;
        const rest = suche(z + 1, wahl.map((w) => w.neu), jRest);
        if (!rest) return;
        const w = rest.wert + wahl.reduce((a, x) => a + x.wert, 0);
        if (!beste || w > beste.wert) beste = { wert: w, wahl: wahl.map((x) => ({ ...x })), joker: jRest };
        return;
      }
      const [l1, l2, l3] = stand[f];
      const mussTisch = pflicht[f][z].length;
      const da = mussTisch + frei[f][z].length;
      const muss = l1 + l2; // zu kurze Serien müssen weitergehen
      const platz = bahnen - muss;
      for (let e = 0; e <= Math.min(l3, platz); e++) {
        for (let s = 0; s + e <= platz; s++) {
          const inSerien = muss + e + s;
          if (inSerien > da + jRest) break;
          for (let inReihen = 0; inReihen <= bahnen; inReihen++) {
            if (++schritte > grenze) throw new Error('zu groß');
            const alle = inSerien + inReihen;
            if (alle < mussTisch) continue;
            const j = Math.max(0, alle - da);
            if (j > jRest) break;
            const vomBrett = Math.max(0, Math.min(alle, da) - mussTisch);
            g[f] = inReihen;
            wahl[f] = { neu: [s, l1, l2 + e], weiter: e, start: s, inReihen, vomBrett, wert: vomBrett ? vomBrett * wert(frei[f][z][0]) : 0 };
            farbeWaehlen(f + 1, jRest - j, summe + inReihen);
          }
        }
      }
      g[f] = 0;
    };
    farbeWaehlen(0, joker, 0);
    memo.set(key, beste);
    return beste;
  }

  let stand = [[0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0]];
  let ergebnis;
  try {
    ergebnis = suche(1, stand, jokerAlle);
  } catch {
    return null;
  }
  if (!ergebnis) return null;

  // Den besten Weg noch einmal gehen und die Steine wirklich verteilen
  const jokerVorrat = [...jokerTisch, ...jokerHand];
  const fertig = [];
  const offen = [[], [], [], []];
  let joker = jokerAlle;
  for (let z = 1; z <= 13; z++) {
    const e = suche(z, stand, joker);
    const topf = [];
    e.wahl.forEach((w, f) => {
      const steine = [...pflicht[f][z], ...frei[f][z].slice(0, w.vomBrett)];
      const nimm = () => steine.shift() ?? jokerVorrat.shift();
      const kurz = offen[f].filter((s) => s.length < 3);
      const lang = offen[f].filter((s) => s.length >= 3);
      kurz.forEach((s) => s.push(nimm()));
      lang.slice(0, w.weiter).forEach((s) => s.push(nimm()));
      fertig.push(...lang.slice(w.weiter));
      const neu = Array.from({ length: w.start }, () => [nimm()]);
      offen[f] = [...kurz, ...lang.slice(0, w.weiter), ...neu];
      for (let i = 0; i < w.inReihen; i++) topf.push(nimm());
    });
    if (topf.length) {
      const k = gruppenZahl(e.wahl.map((w) => w.inReihen), topf.length);
      const reihen = Array.from({ length: k }, () => []);
      topf.forEach((id, i) => reihen[i % k].push(id));
      fertig.push(...reihen);
    }
    stand = e.wahl.map((w) => w.neu);
    joker = e.joker;
  }
  fertig.push(...offen.flat());
  return { gruppen: fertig, wert: ergebnis.wert };
}

// ---------- Einfache Züge
// Steine anlegen, ohne den Tisch umzubauen
function anlegen(tisch, hand) {
  const neu = tisch.map((g) => [...g]);
  let rest = [...hand];
  for (let nochmal = true; nochmal;) {
    nochmal = false;
    for (const id of rest) {
      if (istJoker(id) && rest.length > 1) continue; // Joker für später aufheben
      const k = neu.findIndex((g) => deute([...g, id]));
      if (k < 0) continue;
      neu[k] = deute([...neu[k], id]).steine;
      rest = rest.filter((x) => x !== id);
      nochmal = true;
      break;
    }
  }
  return { tisch: neu, rest };
}

// Neue Gruppen möglichst dort lassen, wo die alten lagen, damit der Tisch nicht springt
function ruhigOrdnen(alt, neu) {
  const uebrig = neu.map((g) => deute(g)?.steine || g);
  const platz = alt.map((a) => {
    const menge = new Set(a);
    let k = -1;
    let treffer = 0;
    uebrig.forEach((g, i) => {
      const n = g ? g.filter((id) => menge.has(id)).length : 0;
      if (n > treffer) [k, treffer] = [i, n];
    });
    if (k < 0) return null;
    const g = uebrig[k];
    uebrig[k] = null;
    return g;
  });
  return [...platz, ...uebrig].filter(Boolean);
}

const anzahlWert = (id) => (istJoker(id) ? 1 : 100 + zahl(id));
const punkteWert = (id) => (istJoker(id) ? 5 : zahl(id));

// Überlegt einen Zug. Ergebnis: { tisch, beginn } oder null (dann wird gezogen)
export function computerPlan(p, i, stark = p.stark, grenze = GRENZE) {
  const s = p.spieler[i];
  const ohneJoker = (steine) => steine.filter((id) => !istJoker(id));
  let tisch = p.tisch;
  let hand = s.hand;
  let beginn = null;
  if (!s.offen) {
    // Reichen die Punkte ohne Joker, bleibt der Joker auf dem Brett. Je nach Partie darf er hier gar nicht mitzählen
    const ohne = bestesAuslegen([], ohneJoker(hand), punkteWert, grenze)?.gruppen;
    beginn = ohne && punkteVon(ohne) >= ERSTE_PUNKTE ? ohne : p.jokerBeginn !== false && bestesAuslegen([], hand, punkteWert, grenze)?.gruppen;
    if (!beginn || punkteVon(beginn) < ERSTE_PUNKTE) return null;
    beginn = beginn.map((g) => deute(g).steine);
    tisch = [...tisch, ...beginn];
    const weg = new Set(beginn.flat());
    hand = hand.filter((id) => !weg.has(id));
  }
  // Fertige Gruppen vom Brett, danach anlegen
  let bester = { tisch, rest: hand };
  const eigene = bestesAuslegen([], ohneJoker(hand), anzahlWert, grenze);
  if (eigene) {
    const weg = new Set(eigene.gruppen.flat());
    bester = { tisch: [...tisch, ...eigene.gruppen.map((g) => deute(g).steine)], rest: hand.filter((id) => !weg.has(id)) };
  }
  bester = anlegen(bester.tisch, bester.rest);
  if (stark && hand.length) {
    // Tisch umbauen: erst ohne Joker (Gruppen mit Joker bleiben liegen), dann alles zusammen, falls das nicht zu lange dauert
    const fest = tisch.filter((g) => g.some(istJoker));
    const los = tisch.filter((g) => !g.some(istJoker));
    const wege = [
      () => { const r = bestesAuslegen(los.flat(), ohneJoker(hand), anzahlWert, grenze); return r && [...fest, ...r.gruppen]; },
      () => ([...tisch.flat(), ...hand].some(istJoker) ? bestesAuslegen(tisch.flat(), hand, anzahlWert, grenze)?.gruppen : null),
    ];
    for (const weg of wege) {
      const gruppen = weg();
      if (!gruppen) continue;
      const liegt = new Set(gruppen.flat());
      const rest = hand.filter((id) => !liegt.has(id));
      if (rest.length >= bester.rest.length) continue;
      bester = anlegen(ruhigOrdnen(tisch, gruppen), rest);
    }
  }
  if (!beginn && bester.rest.length === hand.length) return null;
  return { tisch: bester.tisch, beginn };
}

export function computerZug(p, jetzt = Date.now(), stark = p.stark, grenze = GRENZE) {
  const i = p.dran;
  const plan = computerPlan(p, i, stark, grenze);
  return plan ? legen(p, i, plan.tisch, plan.beginn, jetzt) : ziehen(p, i, jetzt);
}
