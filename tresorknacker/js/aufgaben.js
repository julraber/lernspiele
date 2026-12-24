// Alle Aufgaben des Spiels. Hier stehen nur die Aufgaben selbst, keine Lösungen:
// Die Lösungen berechnet mathe.js. Neue Aufgaben einfach in die Listen schreiben.

export const STOCKWERKE = [
  { nr: 1, name: 'Schließfächer', thema: 'Endziffern', regel: 'Teilbar durch 2, 5 und 10', pflicht: 5, gesamt: 8, einheit: 'Fächer' },
  { nr: 2, name: 'Zahlenrad', thema: 'Quersummen', regel: 'Teilbar durch 3 und 9', pflicht: 4, gesamt: 7, einheit: 'Schlösser' },
  { nr: 3, name: 'Lasergitter', thema: 'Primzahlen', regel: 'Primzahlen erkennen', pflicht: 1, gesamt: 2, einheit: 'Räume' },
  { nr: 4, name: 'Zahnradwerk', thema: 'Primfaktoren', regel: 'In Primfaktoren zerlegen', pflicht: 4, gesamt: 8, einheit: 'Türen' },
  { nr: 5, name: 'Haupttresor', thema: 'Alles zusammen', regel: 'Eigenschaften kombinieren', pflicht: 1, gesamt: 1, einheit: 'Tresor' },
];

// Stockwerk 1: Zahl auf dem Fach. Zu jedem Fach gehört ein kleiner Fund.
export const FAECHER = [130, 45, 76, 213, 590, 1005, 348, 777];
export const FUNDE = ['uhr', 'marke', 'schluessel', 'muenze', 'orden', 'brief', 'brille', 'fueller'];
export const FUND_NAME = {
  uhr: 'eine Taschenuhr', marke: 'eine alte Briefmarke', schluessel: 'ein Messingschlüssel', muenze: 'eine Goldmünze',
  orden: 'ein Orden', brief: 'ein versiegelter Brief', brille: 'eine Lesebrille', fueller: 'ein Füllhalter',
};

// Stockwerk 2: _ ist die fehlende Ziffer. bed: Bedingungen, nicht: true heißt „nicht teilbar“.
export const SCHLOESSER = [
  { id: '5x4', muster: '5_4', bed: [{ t: 3 }] },
  { id: '2x7', muster: '2_7', bed: [{ t: 9 }] },
  { id: 'x18', muster: '_18', bed: [{ t: 9 }] },
  { id: '3x5', muster: '3_5', bed: [{ t: 9 }] },
  { id: '71x', muster: '71_', bed: [{ t: 2 }, { t: 3 }] },
  { id: '46x', muster: '46_', bed: [{ t: 3 }, { t: 5 }] },
  { id: '8x2', muster: '8_2', bed: [{ t: 3 }, { t: 9, nicht: true }] },
];

// Stockwerk 3: zwei Räume, je vier Reihen mit sechs Platten
export const RAEUME = [
  { id: 'A', gitter: [
    [2, 3, 51, 9, 57, 49],
    [15, 7, 11, 21, 43, 47],
    [27, 33, 17, 23, 29, 91],
    [1, 39, 87, 25, 63, 77],
  ] },
  { id: 'B', gitter: [
    [21, 93, 31, 37, 41, 65],
    [1, 19, 13, 75, 53, 51],
    [2, 5, 57, 39, 59, 61],
    [9, 49, 85, 27, 33, 95],
  ] },
];

// Stockwerk 4: Zahlen hinter den Türen
export const TUEREN = [12, 30, 45, 84, 126, 350, 198, 260];

// Stockwerk 5: Das Spiel lost je ein Rätsel A und B aus
export const RAETSEL_A = [
  [{ art: 'prim' }, { art: 'qs', w: 10 }, { art: 'gt', w: 50 }],
  [{ art: 'prim' }, { art: 'qs', w: 8 }, { art: 'lt', w: 50 }],
  [{ art: 'prim' }, { art: 'zw', w: [80, 88] }],
  [{ art: 'prim' }, { art: 'qs', w: 16 }, { art: 'lt', w: 90 }],
  [{ art: 'prim' }, { art: 'qs', w: 7 }, { art: 'gt', w: 50 }],
  [{ art: 'prim' }, { art: 'qs', w: 11 }, { art: 'zw', w: [40, 60] }],
];
export const RAETSEL_B = [
  [{ art: 'teil', w: [9] }, { art: 'end', w: 2 }],
  [{ art: 'teil', w: [3, 5] }, { art: 'ungerade' }, { art: 'gt', w: 50 }],
  [{ art: 'faktoren', w: [3, 3, 7] }],
  [{ art: 'teil', w: [10, 3] }, { art: 'gt', w: 70 }],
  [{ art: 'teil', w: [9, 5] }, { art: 'ungerade' }],
  [{ art: 'teil', w: [2, 3] }, { art: 'nicht', w: 9 }, { art: 'qs', w: 12 }, { art: 'zw', w: [50, 80] }],
];

// Werkstatt: Aufträge mit dem Codebuch
export const AUFTRAEGE = [
  { id: 'vier', titel: 'Vier verschiedene Räder', text: 'Baue mit vier verschiedenen Rädern eine Zahl zwischen 900 und 1000.' },
  { id: 'viele', titel: 'Möglichst viele Räder', text: 'Baue eine Zahl unter 1000 mit möglichst vielen Rädern.' },
  { id: 'zwei', titel: 'Zwei Radsätze', text: 'Finde zwei verschiedene Radsätze für dieselbe Zahl.' },
];
export const BEGRUENDUNGEN = [
  { id: 'eindeutig', text: 'Jede Zahl hat nur eine Primfaktorzerlegung. Andere Räder ergeben eine andere Zahl.', richtig: true },
  { id: 'gross', text: 'Die Räder 11 und 13 sind zu groß dafür.', richtig: false },
  { id: 'tausend', text: 'Mit zwei Radsätzen wäre das Produkt immer größer als 1000.', richtig: false },
];
