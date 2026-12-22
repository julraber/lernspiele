// Grafiken: Chefin, Stempel, Korrekturzeichen und Symbole
//
// Liegen Bilder der Chefin im Ordner bilder/ (siehe BILDER.md), ersetzen sie die gezeichnete Figur.

import { CHEFIN, ABTEILUNGEN } from './abteilungen.js';

// Bilder werden als .webp oder .png gesucht (PNG mit transparentem Hintergrund direkt aus ChatGPT geht auch)
const BILDER = {
  neutral: 'bilder/chefin',
  zufrieden: 'bilder/chefin-zufrieden',
  skeptisch: 'bilder/chefin-skeptisch',
  nachdenklich: 'bilder/chefin-nachdenklich',
};
for (const a of ABTEILUNGEN) BILDER[`abteilung-${a.id}`] = `bilder/abteilung-${a.id}`;
const vorhanden = {};

// Bild einer Abteilung (bilder/abteilung-<id>.webp oder .png) mit der Chefin links davor, sonst nichts.
// Die Hintergründe lassen das linke Drittel frei, dort steht sie.
export function abteilungBild(abt, stimmung = 'neutral') {
  const src = vorhanden[`abteilung-${abt.id}`];
  if (!src) return '';
  const figur = vorhanden[stimmung] || vorhanden.neutral;
  return `<div class="brief-szene">
    <img class="brief-bild" src="${src}" alt="" width="1200" height="800">
    ${figur ? `<img class="szene-figur" src="${figur}" alt="${CHEFIN.name}" width="640" height="843">` : ''}
  </div>`;
}

const laedt = (src) => new Promise((ok) => {
  const img = new Image();
  img.onload = () => ok(true);
  img.onerror = () => ok(false);
  img.src = src;
});

// Beim Start einmal nachsehen, welche Bilder es gibt
export function bilderPruefen() {
  return Promise.all(Object.entries(BILDER).map(async ([name, basis]) => {
    for (const endung of ['.webp', '.png']) {
      if (await laedt(basis + endung)) { vorhanden[name] = basis + endung; return; }
    }
  }));
}

// ---------- Die Chefin als freigestellte Figur (Hüftbild, transparenter Hintergrund)
const MUND = {
  neutral: 'M90 130q10 5 21 0',
  zufrieden: 'M88 127q12 11 24 0',
  skeptisch: 'M90 132q11 -3 21 1',
  nachdenklich: 'M92 131q8 -2 17 1',
};
const BRAUEN = {
  neutral: 'M78 94q8-5 16 0M106 94q8-5 16 0',
  zufrieden: 'M78 92q8-6 16 0M106 92q8-6 16 0',
  skeptisch: 'M78 89q8-7 16-2M106 96q8-2 16 0',
  nachdenklich: 'M78 93q8-6 16-1M106 90q8-6 16 1',
};
const NEIGUNG = { skeptisch: 4, nachdenklich: -4 };
const HAUT = '#e6b597';
const ARM = {
  // erhobener Zeigefinger: „So nicht.“
  skeptisch: `<path d="M166 228q30 22 10-58" stroke="#7b2f2b" stroke-width="22" fill="none" stroke-linecap="round"/>
    <ellipse cx="176" cy="164" rx="11" ry="13" fill="${HAUT}"/><rect x="172" y="124" width="8" height="34" rx="4" fill="${HAUT}"/>`,
  // Daumen hoch
  zufrieden: `<path d="M168 228q22 30-8 20" stroke="#7b2f2b" stroke-width="22" fill="none" stroke-linecap="round"/>
    <ellipse cx="156" cy="240" rx="13" ry="12" fill="${HAUT}"/><rect x="151" y="210" width="9" height="26" rx="4.5" fill="${HAUT}"/>`,
  // Stift am Kinn
  nachdenklich: `<path d="M168 230q14 40-36-36" stroke="#7b2f2b" stroke-width="22" fill="none" stroke-linecap="round"/>
    <g transform="rotate(-62 126 186)"><rect x="104" y="183" width="40" height="6" rx="2" fill="#c3302a"/><path d="M104 183l-7 3 7 3z" fill="#e7c9a6"/></g>
    <ellipse cx="128" cy="190" rx="11" ry="12" fill="${HAUT}"/>`,
};

export function chefin(stimmung = 'neutral') {
  const src = vorhanden[stimmung] || vorhanden.neutral;
  if (src) return `<img class="figur" src="${src}" alt="${CHEFIN.name}" width="640" height="843">`;
  const kopf = NEIGUNG[stimmung] ? ` transform="rotate(${NEIGUNG[stimmung]} 100 150)"` : '';
  return `<svg class="figur figur-gezeichnet" viewBox="0 0 200 300" role="img" aria-label="${CHEFIN.name}">
  <g${kopf}>
    <path d="M100 30c-40 0-58 30-56 70 1 22-6 44-14 56 18 6 40 4 54-6V100z" fill="#a9a39a"/>
    <path d="M100 30c40 0 58 30 56 70-1 22 6 44 14 56-18 6-40 4-54-6V100z" fill="#a9a39a"/>
  </g>
  <path d="M14 300c4-72 36-116 86-118 50 2 82 46 86 118z" fill="#7b2f2b"/>
  <path d="M100 182l-20 6 20 50 20-50z" fill="#f2eee6"/>
  <path d="M64 194l36 68h-6L56 202zM136 194l-36 68h6l38-60z" fill="#64241f"/>
  <rect x="87" y="140" width="26" height="46" rx="12" fill="#d39b80"/>
  <g${kopf}>
    <ellipse cx="100" cy="104" rx="35" ry="43" fill="${HAUT}"/>
    <path d="M66 112c-6-34 8-62 36-62 26 0 40 20 36 50-10-20-28-30-52-26-8 10-14 24-20 38z" fill="#c9c4bc"/>
    <path d="M86 50c18-4 40 4 50 22-14-8-30-10-46-6z" fill="#dcd8d1"/>
    <ellipse cx="65" cy="112" rx="5" ry="9" fill="#d9a588"/>
    <ellipse cx="135" cy="112" rx="5" ry="9" fill="#d9a588"/>
    <circle cx="65" cy="124" r="3" fill="#c3302a"/>
    <circle cx="135" cy="124" r="3" fill="#c3302a"/>
    <path d="${BRAUEN[stimmung] || BRAUEN.neutral}" stroke="#6f6860" stroke-width="3" fill="none" stroke-linecap="round"/>
    <rect x="73" y="98" width="24" height="17" rx="6" fill="#fff" fill-opacity=".25" stroke="#2a2522" stroke-width="2.5"/>
    <rect x="103" y="98" width="24" height="17" rx="6" fill="#fff" fill-opacity=".25" stroke="#2a2522" stroke-width="2.5"/>
    <path d="M97 105h6" stroke="#2a2522" stroke-width="2.5"/>
    <circle cx="85" cy="107" r="2.6" fill="#2a2522"/>
    <circle cx="115" cy="107" r="2.6" fill="#2a2522"/>
    <path d="M100 110q-3 8 1 12" stroke="#c48b70" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path d="${MUND[stimmung] || MUND.neutral}" stroke="#a44a3e" stroke-width="3" fill="none" stroke-linecap="round"/>
    <g transform="rotate(-28 146 80)"><rect x="128" y="76" width="44" height="7" rx="2" fill="#c3302a"/><path d="M172 76l8 3.5-8 3.5z" fill="#e7c9a6"/><path d="M178 78.5l2 1-2 1z" fill="#3a3330"/><rect x="128" y="76" width="5" height="7" fill="#8f1f1b"/></g>
  </g>
  <g transform="rotate(-8 60 262)">
    <rect x="22" y="222" width="72" height="90" rx="4" fill="#ecd9a4"/>
    <rect x="22" y="214" width="30" height="12" rx="3" fill="#ecd9a4"/>
    <path d="M32 244h44M32 256h36" stroke="#cbb680" stroke-width="3" stroke-linecap="round"/>
  </g>
  <ellipse cx="90" cy="262" rx="10" ry="12" fill="${HAUT}"/>
  ${ARM[stimmung] || ''}
</svg>`;
}

// Bühne: die Figur steht vor dem Hintergrund, unten das Namensschild auf der Tischkante.
// steht: Die Figur endet nicht am Rand, darum eine Kante mit Schatten darunter.
// gespiegelt: Die Figur schaut nach links (auf dem Schreibtisch zur Sprechblase hin).
export function buehne(stimmung = 'neutral', { schild = true, auftritt = false, steht = false, gespiegelt = false } = {}) {
  const cls = ['buehne', auftritt && 'auftritt', steht && 'steht', gespiegelt && 'gespiegelt'].filter(Boolean).join(' ');
  return `<figure class="${cls}">${chefin(stimmung)}${schild ? `<figcaption class="tischschild">${CHEFIN.name}<span>${CHEFIN.rolle}</span></figcaption>` : ''}</figure>`;
}

let stempelNr = 0;
export function stempel(text) {
  const id = `stempel${++stempelNr}`;
  return `<svg class="stamp" viewBox="0 0 120 120" aria-hidden="true">
  <defs><path id="${id}" d="M60 60m-42 0a42 42 0 1 1 84 0a42 42 0 1 1-84 0"/></defs>
  <g fill="none" stroke="#c3302a" stroke-width="3"><circle cx="60" cy="60" r="56"/><circle cx="60" cy="60" r="32" stroke-width="1.5"/></g>
  <text font-family="system-ui,sans-serif" font-size="10.5" font-weight="600" fill="#c3302a" letter-spacing="1.6"><textPath href="#${id}">OBERSTUFENLEKTORAT · GEPRÜFT ·</textPath></text>
  <text x="60" y="65" text-anchor="middle" font-family="Iowan Old Style,Palatino,Georgia,serif" font-size="${text.length > 8 ? 13 : 15}" fill="#c3302a">${text}</text>
</svg>`;
}

// Korrekturzeichen am Rand: so markiert eine Lektorin
export const ZEICHEN = {
  richtig: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13.5l5 5L20 5.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  moeglich: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12c2.5-4 4.5-4 6 0s3.5 4 6 0 4.5-4 6 0" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
  fehler: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
  bearbeitet: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M13 7l4 4" stroke="currentColor" stroke-width="2"/></svg>',
  unbekannt: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 9a3.5 3.5 0 1 1 5 3.2c-1 .5-1.5 1.2-1.5 2.3v.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><circle cx="12" cy="19" r="1.4" fill="currentColor"/></svg>',
};

const svg = (inhalt, gr = 18) => `<svg class="ic" width="${gr}" height="${gr}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inhalt}</svg>`;
export const IC = {
  pfeil: svg('<path d="M5 12h14M13 6l6 6-6 6"/>', 16),
  zurueck: svg('<path d="M19 12H5M11 18l-6-6 6-6"/>'),
  zahnrad: svg('<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>'),
  schere: svg('<circle cx="6" cy="6" r="3"/><path d="M8.12 8.12 12 12"/><path d="M20 4 8.12 15.88"/><circle cx="6" cy="18" r="3"/><path d="M14.8 14.8 20 20"/>', 16),
  stift: svg('<path d="M12 20h9"/><path d="M16.38 3.62a1 1 0 0 1 3 3L7.37 18.64a2 2 0 0 1-.86.5l-2.87.84a.5.5 0 0 1-.62-.62l.84-2.87a2 2 0 0 1 .5-.86z"/>', 16),
};
