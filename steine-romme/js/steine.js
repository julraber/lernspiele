// Aussehen der Steine und kleine Helfer für die Oberfläche
import { farbe, zahl, istJoker, deute, FARBEN } from './regeln.js';

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const PFADE = {
  uhr: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2"/><path d="M9 2h6"/>',
  zurueck: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
  neu: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
  leisteZu: '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 9h18"/><path d="m9 16 3-3 3 3"/>',
  leisteAuf: '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 9h18"/><path d="m15 14-3 3-3-3"/>',
  raus: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
  computer: '<rect width="16" height="16" x="4" y="4" rx="2"/><rect width="6" height="6" x="9" y="9" rx="1"/><path d="M15 2v2"/><path d="M15 20v2"/><path d="M2 15h2"/><path d="M2 9h2"/><path d="M20 15h2"/><path d="M20 9h2"/><path d="M9 2v2"/><path d="M9 20v2"/>',
  person: '<circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/>',
  plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
  zu: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
};
export const icon = (name, g = 18) => `<svg class="ic" width="${g}" height="${g}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PFADE[name]}</svg>`;

// Ziffern und Buchstaben als Rillen im Holz: Mittellinien wie von einer Fräse mit rundem Kopf, 24 hoch. [Breite, Linie]
const ZEICHEN = {
  0: [14, 'M7 0C2.5 0 0 4.5 0 12s2.5 12 7 12 7-4.5 7-12S11.5 0 7 0z'],
  1: [6, 'M0 4.8 6 0v24'],
  2: [14, 'M.5 6.2C.5 2.3 3.3 0 7 0s6.5 2.4 6.5 6.2c0 3.3-2 5.8-5 8.8L0 24h14'],
  3: [14, 'M1 3.5C2.2 1.2 4.3 0 7 0c3.6 0 6 2.3 6 5.6S10.4 11 6 11c4.8 0 8 2.4 8 6.4S11 24 7 24c-3.2 0-5.8-1.4-7-4.2'],
  4: [14.5, 'M10.5 24V0L0 16.8h14.5'],
  5: [14, 'M12.5 0h-10L1.2 10.6c1.5-1.3 3.5-2 5.6-2 4.2 0 7.2 3.1 7.2 7.5S11 24 6.6 24C3.7 24 1.3 22.8 0 20.6'],
  6: [14, 'M11.5 0C5.5 2.5 0 9 0 16.3 0 21 2.9 24 7 24s7-3.1 7-7.5-3-7.3-6.8-7.3C3.8 9.2 1 11.5.2 14.5'],
  7: [14, 'M0 0h14L5 24'],
  8: [14, 'M7 11C3.4 11 1 8.8 1 5.5S3.4 0 7 0s6 2.2 6 5.5S10.6 11 7 11c-4.1 0-7 2.6-7 6.5S2.9 24 7 24s7-2.6 7-6.5S11.1 11 7 11z'],
  9: [14, 'M2.5 24C8.5 21.5 14 15 14 7.7 14 3 11.1 0 7 0S0 3.1 0 7.5s3 7.3 6.8 7.3c3.4 0 6.2-2.3 7-5.3'],
  A: [14, 'M0 24 7 0l7 24M2.6 16h8.8'],
  B: [14, 'M7.5 12C10.8 12 12.6 9.6 12.6 6S10.8 0 7.2 0H0v24h7.5c4.1 0 6.5-2.4 6.5-6s-2.4-6-6.5-6H0'],
  C: [14, 'M14 4.5C12.4 1.6 10.2 0 7.4 0 3 0 0 4.6 0 12s3 12 7.4 12c2.8 0 5-1.6 6.6-4.5'],
  D: [14, 'M0 0v24h5.5C10.8 24 14 19.4 14 12S10.8 0 5.5 0z'],
  E: [12.5, 'M12.5 0H0v24h12.5M0 12h10.5'],
  F: [12.5, 'M12.5 0H0v24M0 12h10.5'],
  G: [14, 'M13.6 4.5C12.2 1.6 10.2 0 7.4 0 3 0 0 4.6 0 12s3 12 7.4 12c4.1 0 6.6-3 6.6-8v-3H8.5'],
  H: [14, 'M0 0v24M14 0v24M0 12h14'],
  J: [12, 'M12 0v16.5C12 21.4 9.8 24 6 24c-3 0-5.2-1.6-6-4.4'],
  K: [14, 'M0 0v24M13.5 0 0 14M5 9.2 14 24'],
  M: [17, 'M0 24V0l8.5 14L17 0v24'],
  N: [14, 'M0 24V0l14 24V0'],
  P: [14, 'M0 24V0h7.5C11.6 0 14 2.7 14 6.8s-2.4 6.8-6.5 6.8H0'],
  Q: [14, 'M7 0C2.5 0 0 4.5 0 12s2.5 12 7 12 7-4.5 7-12S11.5 0 7 0zM9 18.5l5.5 6'],
  R: [14, 'M0 24V0h7.5C11.6 0 14 2.7 14 6.8s-2.4 6.8-6.5 6.8H0M7.5 13.6 14 24'],
  S: [14, 'M13 4.2C11.8 1.5 9.6 0 6.9 0 3.2 0 .8 2.3.8 5.6c0 3.7 2.8 5 6.2 6.1 3.9 1.2 7 2.6 7 6.3S11.2 24 7.2 24C3.9 24 1.3 22.5 0 19.6'],
  T: [14, 'M0 0h14M7 0v24'],
  U: [14, 'M0 0v15.5C0 21 2.6 24 7 24s7-3 7-8.5V0'],
  V: [14, 'M0 0l7 24 7-24'],
  W: [20, 'M0 0l5 24 5-20 5 20 5-24'],
  X: [14, 'M0 0l14 24M14 0 0 24'],
  Y: [14, 'M0 0l7 12 7-12M7 12v12'],
  Z: [14, 'M.5 0h13L0 24h14'],
};
// Von unten nach oben: Lichtkante unten rechts, dunkle Rillenwand, halber Schatten, Farbe auf dem Grund.
// Jede Lage ist schmaler und weiter nach unten versetzt, so fällt oben links der Schatten in die Rille.
// Die Strichbreiten stehen im Stylesheet unter „Prägung“.
const LAGEN = [['licht', .5, .95], ['wand', 0, 0], ['mitte', .15, .35], ['grund', .4, .8]];
const rille = (linie) => LAGEN.map(([lage, x, y]) => `<path class="${lage}" d="${linie}" transform="translate(${x} ${y})"/>`).join('');
function gravur(text, klasse) {
  let x = 0;
  const teile = [...String(text)].map((z) => {
    const [breite, linie] = ZEICHEN[z] || [0, ''];
    const teil = `<g transform="translate(${x} 0)">${rille(linie)}</g>`;
    x += breite + 7.4;
    return teil;
  });
  return `<svg class="gravur ${klasse}" viewBox="-3.5 -3.5 ${x - 7.4 + 7} 31" aria-hidden="true">${teile.join('')}</svg>`;
}
// Der Stern der Rückseite: vier lange und vier kurze Zacken
const STERN = 'M24 2.5 27.6 14.3Q28.6 17 31.2 15.6L37.2 10.8 32.4 16.8Q31 19.4 33.7 20.4L45.5 24 33.7 27.6Q31 28.6 32.4 31.2L37.2 37.2 31.2 32.4Q28.6 31 27.6 33.7L24 45.5 20.4 33.7Q19.4 31 16.8 32.4L10.8 37.2 15.6 31.2Q17 28.6 14.3 27.6L2.5 24 14.3 20.4Q17 19.4 15.6 16.8L10.8 10.8 16.8 15.6Q19.4 17 20.4 14.3Z';
const stern = `<svg class="gravur stern" viewBox="0 0 48 48" aria-hidden="true">${rille(STERN)}</svg>`;

const BEUGUNG = ['schwarze', 'rote', 'blaue', 'gelbe'];
export const steinName = (id) => (istJoker(id) ? 'Joker' : `${BEUGUNG[farbe(id)]} ${zahl(id)}`);

function gesicht(id, wert) {
  if (istJoker(id)) return stern + (wert ? gravur(wert, 'steht') : '');
  return gravur(zahl(id), 'ziffer');
}
const farbKlasse = (id) => (istJoker(id) ? 'f-joker' : `f-${FARBEN[farbe(id)]}`);

// Stein zum Anfassen
export function stein(id, { klassen = '', wert = 0, zusatz = '', gewaehlt = false } = {}) {
  const name = steinName(id) + (istJoker(id) && wert ? ` als ${wert}` : '');
  return `<button type="button" class="stein ${farbKlasse(id)} ${klassen}" data-id="${id}" aria-pressed="${gewaehlt}" aria-label="${name}${zusatz}">${gesicht(id, wert)}</button>`;
}
// Stein nur zum Ansehen
export const bildStein = (id, wert = 0) => `<span class="stein ${farbKlasse(id)}" role="img" aria-label="${steinName(id)}">${gesicht(id, wert)}</span>`;
export const buchstabenStein = (z) => `<span class="stein f-schwarz">${gravur(z, 'ziffer')}</span>`;
export const rueckseite = (klasse = '') => `<span class="stein rueck ${klasse}" aria-hidden="true"></span>`;

// Kurzschrift für Beispiele: „r8“ = rote 8, „J“ = Joker
const KURZ = { s: 0, r: 1, b: 2, g: 3 };
export const ausText = (t) => t.split(' ').map((x) => (x[0] === 'J' ? 200 : KURZ[x[0]] * 13 + Number(x.slice(1)) - 1));
export function gruppe(t) {
  const steine = ausText(t);
  const werte = deute(steine)?.werte;
  return `<span class="gruppe">${steine.map((id, i) => bildStein(id, werte?.[i])).join('')}</span>`;
}
