// Spielregeln ohne Oberfläche. Wird auch von werkzeuge/pruefen.mjs mit Node getestet.
import { BEREICHE, BEREICH, BEREICH_IDS, PHASEN, EREIGNISSE, URTEIL, GAESTE } from './inhalte.js';

// ---------- Ein neues Leben

export function neuesLeben(leitsaetze = [], auftrag = null) {
  return {
    leitsaetze: [...leitsaetze],
    auftrag,
    phase: 0,                                   // Index 0 bis 3, 4 heißt: alle Phasen gelebt
    stufe: 'verteilen',                         // 'verteilen' | 'ereignis' | 'abschluss'
    frei: PHASEN.map((p) => Array(p.frei).fill(null)), // je freie Karte: Bereich oder null (noch in der Hand)
    ereignisse: PHASEN.map(() => []),           // je Phase: [{ id, wahl, karte, von }]
    offen: null,                                // laufendes Ereignis: { id, wahl, karte, von, fertig }
    gezogen: PHASEN.map(() => []),              // schon gezogene Ereignisse je Phase
    maxLetzte: 2,                               // Ereignisse in Phase 4 (1 bei langsamem Tempo)
    start: null,                                // Zeitpunkt, als Phase 1 begann
    rb: 0,                                      // wie weit der Rückblick aufgedeckt ist
    tausch: null,                               // { frei, zuege: [{ p, i, von, nach }], fertig }
    fertig: false,
  };
}

// ---------- Zählen

// Freie Karten eines Bereichs in einer Phase
export const zahlInPhase = (frei, p, bereich) => frei[p].filter((b) => b === bereich).length;

// Freie Karten eines Bereichs über alle Phasen (bis ausschließlich bisPhase)
export function zahl(frei, bereich, bisPhase = PHASEN.length) {
  let n = 0;
  for (let p = 0; p < bisPhase; p++) n += zahlInPhase(frei, p, bereich);
  return n;
}

export const handKarten = (leben) => leben.frei[leben.phase].filter((b) => b === null).length;
export const gelegtGesamt = (frei) => frei.reduce((s, ph) => s + ph.filter((b) => b !== null).length, 0);

// Alle Karten einer Phase in einem Bereich, Pflicht eingeschlossen
export function kartenImBereich(frei, p, bereich) {
  const ph = PHASEN[p];
  const pflicht = bereich === 'arbeit' ? ph.arbeit : bereich === 'familie' ? ph.haushalt : 0;
  return pflicht + zahlInPhase(frei, p, bereich);
}

// Minuten am Tag, die eine Karte in dieser Phase bedeutet
export const minutenProKarte = (p) => (24 * 60) / PHASEN[p].jahre;

export function zeitText(minuten) {
  const m = Math.round(minuten);
  if (m <= 0) return 'keine Zeit';
  const h = Math.floor(m / 60);
  const r = m % 60;
  if (!h) return `${r} Min. am Tag`;
  if (!r) return `${h} Std. am Tag`;
  return `${h} Std. ${r} Min. am Tag`;
}

// ---------- Ereignisse

// Ein Ereignis kommt nur, wenn mindestens eine freie Karte dieser Phase außerhalb seines Zielbereichs liegt
export function ziehbar(leben, p) {
  const nr = p + 1;
  return Object.keys(EREIGNISSE).filter((id) => {
    const e = EREIGNISSE[id];
    if (e.phase !== nr || leben.gezogen[p].includes(id)) return false;
    return leben.frei[p].some((b) => b !== null && b !== e.ziel);
  });
}

export function maxEreignisse(leben, p) {
  return p === PHASEN.length - 1 ? leben.maxLetzte : PHASEN[p].ereignisse;
}

// Rückenwind: ab Phase 2, wenn in abgeschlossenen früheren Phasen mindestens zwei freie Karten im passenden Bereich lagen
export function rueckenwind(leben, id) {
  const e = EREIGNISSE[id];
  if (!e.rw) return { gibt: false, frei: false };
  const p = e.phase - 1;
  const n = zahl(leben.frei, e.rw.bereich, Math.min(p, leben.phase));
  return { gibt: true, frei: n >= 2, n, bereich: e.rw.bereich };
}

// Karten, die beim Umlegen in den Zielbereich wandern dürfen
export function umlegbar(leben, id) {
  const e = EREIGNISSE[id];
  const p = e.phase - 1;
  return leben.frei[p].map((b, i) => ({ b, i })).filter(({ b }) => b !== null && b !== e.ziel).map(({ i }) => i);
}

export function hatRueckenwindGenutzt(leben) {
  return leben.ereignisse.some((liste) => liste.some((x) => x.wahl === 'rueckenwind'));
}

// ---------- Rückblick

const PHASEN_NAMEN = (liste) => {
  const namen = liste.map((p) => PHASEN[p].name);
  if (namen.length === 1) return `der Phase ${namen[0]}`;
  return `den Phasen ${namen.slice(0, -1).join(', ')} und ${namen[namen.length - 1]}`;
};
const karten = (n) => (n === 1 ? 'freie Karte' : 'freie Karten');

// Wie sehr hat ein Leitsatz das Leben getragen? Zählt nur freie Karten.
export function bewerte(frei, bereich) {
  const proPhase = PHASEN.map((_, p) => zahlInPhase(frei, p, bereich));
  const n = proPhase.reduce((a, b) => a + b, 0);
  const phasen = proPhase.filter((x) => x > 0).length;
  let art;
  let text;
  if (n >= 5 && phasen >= 3) {
    art = 'getragen';
    text = `Das war dir wichtig, und man sieht es. ${n} freie Karten in ${phasen} Lebensphasen. Was hast du dafür weggelassen?`;
  } else if (n <= 1) {
    art = 'kaum';
    text = n === 0
      ? 'Du hast diesen Satz am Anfang gewählt, aber keine freie Karte dafür genutzt. Was kam dazwischen? Oder ist dir unterwegs etwas anderes wichtiger geworden?'
      : 'Du hast diesen Satz am Anfang gewählt, aber nur eine freie Karte dafür genutzt. Was kam dazwischen? Oder ist dir unterwegs etwas anderes wichtiger geworden?';
  } else {
    art = 'luecken';
    const leer = proPhase.map((x, p) => (x ? null : p)).filter((p) => p !== null);
    text = leer.length
      ? `${n} ${karten(n)}. In ${PHASEN_NAMEN(leer)} lag keine. Hast du das so entschieden, oder kam etwas dazwischen?`
      : `${n} ${karten(n)}. In jeder Phase war etwas Zeit dafür da, aber nie viel. Hat dir das gereicht?`;
  }
  return { bereich, art, label: URTEIL[art], text, n, phasen, proPhase };
}

// Gast mit den meisten und Gast mit den wenigsten freien Karten.
// Bei Gleichstand geht ein gewählter Leitsatz vor, danach die Reihenfolge der Tabelle.
export function gaeste(frei, leitsaetze) {
  const liste = BEREICH_IDS.map((id, rang) => ({ id, rang, n: zahl(frei, id), gewaehlt: leitsaetze.includes(id) }));
  const vor = (a, b) => (a.gewaehlt !== b.gewaehlt ? (a.gewaehlt ? -1 : 1) : a.rang - b.rang);
  const meiste = [...liste].sort((a, b) => b.n - a.n || vor(a, b))[0];
  const wenigste = [...liste].filter((x) => x.id !== meiste.id).sort((a, b) => a.n - b.n || vor(a, b))[0];
  return [
    { art: 'meiste', bereich: meiste.id, n: meiste.n, text: GAESTE[meiste.id].meiste },
    { art: 'wenigste', bereich: wenigste.id, n: wenigste.n, text: GAESTE[wenigste.id].wenigste },
  ];
}

// Zusatzaufgabe: erfüllt?
export function auftragErfuellt(leben) {
  const urteile = leben.leitsaetze.map((b) => bewerte(leben.frei, b));
  const getragen = urteile.filter((u) => u.art === 'getragen').length;
  if (leben.auftrag === 'fremde') return { erfuellt: getragen >= 2, getragen };
  if (leben.auftrag === 'alles') {
    const leer = BEREICH_IDS.filter((id) => zahl(leben.frei, id) === 0);
    return { erfuellt: getragen === 3, getragen, leer };
  }
  if (leben.auftrag === 'rueckenwind') return { erfuellt: hatRueckenwindGenutzt(leben) };
  return { erfuellt: false };
}

// Drei Leitsätze, die im ersten Leben nicht gewählt waren
export function fremdeLeitsaetze(eigene, zufall = Math.random) {
  const rest = BEREICH_IDS.filter((id) => !eigene.includes(id));
  for (let i = rest.length - 1; i > 0; i--) {
    const j = Math.floor(zufall() * (i + 1));
    [rest[i], rest[j]] = [rest[j], rest[i]];
  }
  return rest.slice(0, 3).sort((a, b) => BEREICH_IDS.indexOf(a) - BEREICH_IDS.indexOf(b));
}

// ---------- Tauschrunde

export function tauschStarten(leben) {
  leben.tausch = { frei: leben.frei.map((ph) => [...ph]), zuege: [], fertig: false };
}

// Eine freie Karte innerhalb ihrer Phase umlegen. Gibt false zurück, wenn das nicht erlaubt ist.
export function tauschen(leben, p, i, nach, max) {
  const t = leben.tausch;
  if (!t || t.fertig || t.zuege.length >= max) return false;
  const von = t.frei[p]?.[i];
  if (!von || !BEREICH[nach] || von === nach) return false;
  t.frei[p][i] = nach;
  t.zuege.push({ p, i, von, nach });
  return true;
}

export function tauschZurueck(leben) {
  const t = leben.tausch;
  if (!t || t.fertig || !t.zuege.length) return;
  const z = t.zuege.pop();
  t.frei[z.p][z.i] = z.von;
}

// Prüft die festen Summen aus dem Konzept
export function summenStimmen(frei) {
  return PHASEN.every((ph, p) => frei[p].length === ph.frei && ph.arbeit + ph.haushalt + ph.frei === ph.karten);
}

export { BEREICHE, PHASEN, EREIGNISSE };
