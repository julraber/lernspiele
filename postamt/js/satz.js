// Zerlegt die Satz-Schreibweise aus daten.js, bildet die Frage für die Lupe
// und erzeugt das HTML für ein Päckchen.
import { TYPEN, SAETZE, KNIFFLIG, GRUPPEN } from './daten.js';

const NAMEN = new Set(['Pit', 'Mo', 'Frieda', 'Opa', 'Bert']);

export function zerlege(roh) {
  const [satz, zusatz = ''] = roh.split('|');
  const teile = [];
  satz.split(/(\[[^\]]+\]|\{[^}]+\})/).forEach((stueck) => {
    if (!stueck) return;
    if (stueck.startsWith('[')) teile.push({ art: 'ziel', text: stueck.slice(1, -1) });
    else if (stueck.startsWith('{')) teile.push({ art: 'praed', text: stueck.slice(1, -1) });
    else teile.push({ art: 'text', text: stueck });
  });
  return { teile, zusatz };
}

function kleinAmAnfang(text) {
  const t = text.trim();
  const erstes = t.split(/\s+/)[0];
  if (NAMEN.has(erstes)) return t;
  return t.charAt(0).toLowerCase() + t.slice(1);
}

function glaetten(text) {
  return text.replace(/\s+/g, ' ').replace(/\s+([.,?])/g, '$1').trim();
}

// Frage nach dem Muster: Fragewort + Prädikat + Rest ohne das gesuchte Satzglied
export function frage(typ, roh) {
  const { teile, zusatz } = zerlege(roh);
  if (zusatz.startsWith('=')) return zusatz.slice(1);
  const fragewort = zusatz || TYPEN[typ].frage;
  const p = teile.findIndex((t) => t.art === 'praed');
  const z = teile.findIndex((t) => t.art === 'ziel');
  const vorfeld = teile.slice(0, p).filter((t) => t.art !== 'ziel').map((t) => t.text).join(' ');
  const rest = teile.slice(p + 1).filter((t) => t.art !== 'ziel').map((t) => t.text).join(' ');
  let ergebnis = fragewort + ' ' + teile[p].text + ' ';
  if (z > p && vorfeld.trim()) ergebnis += kleinAmAnfang(vorfeld) + ' ';
  ergebnis += rest;
  return glaetten(ergebnis).replace(/\.$/, '') + '?';
}

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ESC[c]);

export function satzHtml(roh) {
  const { teile } = zerlege(roh);
  return teile.map((t) => {
    if (t.art === 'ziel') return `<span class="ziel">${esc(t.text)}</span>`;
    if (t.art === 'praed') return `<span class="stempel">${esc(t.text)}</span>`;
    return esc(t.text);
  }).join('');
}

export function klartext(roh) {
  return glaetten(zerlege(roh).teile.map((t) => t.text).join(''));
}

export function ziel(roh) {
  return zerlege(roh).teile.find((t) => t.art === 'ziel').text;
}

export function praedikat(roh) {
  return zerlege(roh).teile.filter((t) => t.art === 'praed').map((t) => t.text).join(' … ');
}

// Alle Päckchen als Liste mit fester Kennung
export const ALLE = [];
for (const [typ, liste] of Object.entries(SAETZE)) {
  liste.forEach((roh, i) => ALLE.push({ id: `${typ}-${i + 1}`, typ, roh }));
}
export const KNIFFLIGE = KNIFFLIG.map(([typ, roh], i) => ({ id: `knifflig-${i + 1}`, typ, roh }));
export const GRUPPEN_PAKETE = GRUPPEN.map((g) => ({
  ...g,
  pakete: g.pakete.map(([typ, roh], i) => ({ id: `${g.id}-${i + 1}`, typ, roh })),
}));
