// Spielstand im localStorage, je Konto eigener Schlüssel (die Plattform sichert ihn bei Kindern).
import { SCHICHTEN } from './daten.js';

const L = () => window.Lernspiele;
const schluessel = (name, opt) => (L()?.schluessel ? L().schluessel(name, opt) : name);

const KEY = schluessel('postamt-v1');
const KEY_POSTKARTE = schluessel('postamt-postkarte', { sync: false });

export const START_EIS = 30;

function leer() {
  return {
    eis: START_EIS,        // aktueller Vorrat an Eisblöcken
    eisVerdient: 0,        // in den Schichten verdient
    sortiert: 0,           // richtig sortierte Päckchen insgesamt
    schichten: {},         // nr -> { fertig, quote, sterne }
    verw: {},              // 'richtig>gewählt' -> Anzahl
    typ: {},               // typ -> { r, n }
    gesehen: {},           // Satz-Kennung -> 1
    ruhig: false,
    dorf: null,
  };
}

let stand = laden();

function laden() {
  try {
    const roh = localStorage.getItem(KEY);
    if (roh) return { ...leer(), ...JSON.parse(roh) };
  } catch (e) { /* beschädigter Stand: neu beginnen */ }
  return leer();
}

export function get() { return stand; }

export function speichern() {
  try { localStorage.setItem(KEY, JSON.stringify(stand)); } catch (e) { /* Speicher voll oder gesperrt */ }
  melden();
}

export const allesFrei = () => !!L()?.allesFrei;

export function schichtFertig(nr) { return !!stand.schichten[nr]?.fertig; }

export function schichtOffen(nr) {
  if (allesFrei() || nr === 0) return true;
  return schichtFertig(nr - 1);
}

// Ausbaustufe des Postamts: eine Stufe je abgeschlossener Schicht 1 bis 5
export function ausbaustufe() {
  let n = 0;
  for (let i = 1; i <= 5; i++) if (schichtFertig(i)) n++;
  return n;
}

export function sterne() {
  let s = 0;
  for (let i = 1; i <= 6; i++) s += stand.schichten[i]?.sterne || 0;
  return s;
}

export function melden() {
  const geloest = SCHICHTEN.filter((s) => schichtFertig(s.nr)).length;
  const naechste = SCHICHTEN.find((s) => !schichtFertig(s.nr));
  L()?.fortschritt?.({
    geloest,
    gesamt: SCHICHTEN.length,
    sterne: sterne(),
    sterneMax: 18,
    stand: naechste ? `Als Nächstes: ${naechste.name}` : 'Alle Schichten geschafft',
  });
}

export function postkarteLaden() {
  try { return JSON.parse(localStorage.getItem(KEY_POSTKARTE)) || { a: '', b: '' }; } catch (e) { return { a: '', b: '' }; }
}
export function postkarteSpeichern(daten) {
  try { localStorage.setItem(KEY_POSTKARTE, JSON.stringify(daten)); } catch (e) { /* ignorieren */ }
}
