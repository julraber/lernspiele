// Alle Stationen, Aufgaben und Regale. Lösungen stehen hier nicht: Sie werden in mathe.js berechnet.
// Brüche sind immer [Zähler, Nenner] mit ganzen Zahlen.

export const STATIONEN = [
  { nr: 1, name: 'Etikettenkeller', thema: 'Kürzen', einheit: 'Flaschen', pflicht: 5, bild: 'bg-2-etikettenkeller',
    auftrag: 'Auf den alten Flaschen stehen unnötig große Brüche. Kürze sie so weit wie möglich und stemple das Etikett.' },
  { nr: 2, name: 'Messkammer', thema: 'Erweitern', einheit: 'Skalen', pflicht: 5, bild: 'bg-3-messkammer',
    auftrag: 'Das Messglas bekommt rechts eine feinere Skala. Erweitere den Bruch, damit beide Seiten dieselbe Höhe zeigen.' },
  { nr: 3, name: 'Kleiner Kessel', thema: 'Gleiche Nenner addieren', einheit: 'Rezepte', pflicht: 4, bild: 'bg-4-braukueche',
    auftrag: 'Zwei Zutaten mit gleichem Nenner kommen in den Kessel. Gib die Summe an und kürze sie.' },
  { nr: 4, name: 'Großer Braukessel', thema: 'Verschiedene Nenner addieren', einheit: 'Rezepte', pflicht: 4, bild: 'bg-5-brauhalle',
    auftrag: 'Zutaten mit verschiedenen Nennern vertragen sich nicht. Bringe sie zuerst auf einen gemeinsamen Nenner.' },
  { nr: 5, name: 'Meistertrank', thema: 'Genau 1 Liter', einheit: 'Regale', pflicht: 2, bild: 'bg-6-meistertrank',
    auftrag: 'Genau drei der sechs Zutaten füllen den Kessel auf 1 Liter. Finde sie.' },
];

export const KUERZEN = [[6, 8], [4, 12], [10, 15], [8, 20], [12, 18], [14, 35], [18, 24], [9, 16]];

// [Bruch, geforderter Nenner]
export const ERWEITERN = [
  [[1, 2], 8], [[2, 3], 12], [[3, 4], 20], [[2, 5], 15], [[5, 6], 18], [[3, 8], 24], [[4, 7], 21], [[3, 4], 10],
];

export const GLEICH = [
  [[1, 5], [2, 5]], [[1, 8], [3, 8]], [[2, 9], [4, 9]], [[3, 10], [1, 10]], [[5, 12], [1, 12]], [[3, 7], [2, 7]],
];

export const UNGLEICH = [
  [[1, 2], [1, 4]], [[1, 3], [1, 6]], [[1, 2], [1, 3]], [[3, 8], [1, 4]],
  [[2, 5], [3, 10]], [[1, 4], [2, 3]], [[1, 6], [3, 4]], [[1, 6], [3, 10]],
];

export const REGALE = [
  [[1, 2], [1, 3], [1, 6], [1, 4], [2, 5], [3, 8]],
  [[2, 5], [1, 2], [1, 10], [1, 3], [1, 4], [3, 8]],
  [[1, 3], [5, 12], [1, 4], [1, 2], [1, 5], [3, 8]],
];

// Das geheime Labor (Zusatzaufgabe)
export const LABOR = {
  regal: [[1, 2], [1, 4], [1, 5], [3, 10], [1, 3], [5, 12]],
  riesen: [[[3, 4], [5, 6]], [[2, 3], [1, 2], [3, 4]]],
};

// Einheitliches Format für die Stationen: { id, st, titel, ...Zahlen }
export function aufgabenVon(nr) {
  if (nr === 1) return KUERZEN.map((b) => ({ id: `st1-${b[0]}-${b[1]}`, st: 1, b, titel: `Kürzen: ${b[0]}/${b[1]}` }));
  if (nr === 2) return ERWEITERN.map(([b, m]) => ({ id: `st2-${b[0]}-${b[1]}-auf-${m}`, st: 2, b, m, titel: `Erweitern: ${b[0]}/${b[1]} auf Nenner ${m}` }));
  if (nr === 3 || nr === 4) {
    return (nr === 3 ? GLEICH : UNGLEICH).map((z) => ({ id: `st${nr}-${z[0].join('-')}-plus-${z[1].join('-')}`, st: nr, z, titel: `Addieren: ${z[0].join('/')} + ${z[1].join('/')}` }));
  }
  return REGALE.map((regal, i) => ({ id: `st5-regal-${i + 1}`, st: 5, regal, titel: `Meistertrank: Regal ${i + 1}` }));
}
