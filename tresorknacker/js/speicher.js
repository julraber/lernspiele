// Spielstand im localStorage, je Konto ein eigener Schlüssel. Bei Kindern sichert die Plattform ihn auf dem Server.
// Gespeichert wird nach jeder gelösten Aufgabe und nach jedem Zwischenschritt.
import { STOCKWERKE, FAECHER, SCHLOESSER, RAEUME, TUEREN, RAETSEL_A, RAETSEL_B } from './aufgaben.js';

const L = () => window.Lernspiele;
const schluessel = (name, opt) => (L()?.schluessel ? L().schluessel(name, opt) : name);
const KEY = schluessel('tresorknacker-v1');

function leer() {
  return {
    v: 1,
    aufgaben: {},      // Kennung -> { geloest, fehler, anhieb }
    laser: {},         // Raum -> { pos, besucht, laser, falsch, fertig }
    rad: { schloss: 0, markiert: [] },
    zahnrad: { tuer: 0, eingesetzt: [] },
    tresor: { a: null, b: null, geloest: false, fehler: 0, notizA: [], notizB: [] },
    werkstatt: { vier: false, viele: false, zwei: false, besterViele: 0 },
    fehlerLog: [],     // die letzten Fehler für den Werkstattbericht
    intro: false,
  };
}

let stand = laden();

function laden() {
  try {
    const roh = localStorage.getItem(KEY);
    if (roh) {
      const s = JSON.parse(roh);
      const l = leer();
      return { ...l, ...s, tresor: { ...l.tresor, ...s.tresor }, werkstatt: { ...l.werkstatt, ...s.werkstatt } };
    }
  } catch (e) { /* beschädigter Stand: neu beginnen */ }
  return leer();
}

export const get = () => stand;
export const allesFrei = () => !!L()?.allesFrei;

export function speichern() {
  try { localStorage.setItem(KEY, JSON.stringify(stand)); } catch (e) { /* Speicher voll oder gesperrt */ }
  melden();
}

export function aufgabe(id) {
  if (!stand.aufgaben[id]) stand.aufgaben[id] = { geloest: false, fehler: 0, anhieb: false };
  return stand.aufgaben[id];
}
export const istGeloest = (id) => !!stand.aufgaben[id]?.geloest;
export const hilfeStufe = (id) => Math.min(3, stand.aufgaben[id]?.fehler || 0);

// Falsche Antwort. antwort nur bei festen Antwortmöglichkeiten (Lampen, Ziffern, Platten, Räder).
export function fehler(id, titel, antwort, log) {
  const a = aufgabe(id);
  if (!a.geloest) a.fehler++;
  if (log) {
    stand.fehlerLog.push(log);
    if (stand.fehlerLog.length > 30) stand.fehlerLog.shift();
  }
  L()?.falsch?.(id, titel, antwort);
  speichern();
}

export function geloest(id, titel) {
  const a = aufgabe(id);
  if (a.geloest) return;
  a.geloest = true;
  a.anhieb = a.fehler === 0;
  L()?.geloest?.(id, titel);
  speichern();
}

// ---------- Stockwerke

export const ID = {
  fach: (n) => `st1-${n}`,
  schloss: (s) => `st2-${s.id}`,
  raum: (r) => `st3-${r.id}`,
  tuer: (n) => `st4-${n}`,
  tresor: 'st5-haupttresor',
};

export function idsVon(nr) {
  if (nr === 1) return FAECHER.map(ID.fach);
  if (nr === 2) return SCHLOESSER.map(ID.schloss);
  if (nr === 3) return RAEUME.map(ID.raum);
  if (nr === 4) return TUEREN.map(ID.tuer);
  return [ID.tresor];
}

export const anzahlGeloest = (nr) => idsVon(nr).filter(istGeloest).length;
export const stockwerkFertig = (nr) => anzahlGeloest(nr) >= STOCKWERKE[nr - 1].pflicht;
export const stockwerkOffen = (nr) => allesFrei() || nr === 1 || stockwerkFertig(nr - 1);
export const werkstattOffen = () => allesFrei() || stockwerkFertig(5);
export const alleAufgaben = () => STOCKWERKE.reduce((s, st) => s + st.gesamt, 0);
export const geloestGesamt = () => STOCKWERKE.reduce((s, st) => s + anzahlGeloest(st.nr), 0);

export function naechstesStockwerk() {
  return STOCKWERKE.find((s) => !stockwerkFertig(s.nr)) || null;
}

// Haupttresor: je ein Rätsel A und B auslosen, einmal pro Spielstand
export function tresorRaetsel() {
  const t = stand.tresor;
  if (t.a === null || t.a >= RAETSEL_A.length) t.a = Math.floor(Math.random() * RAETSEL_A.length);
  if (t.b === null || t.b >= RAETSEL_B.length) t.b = Math.floor(Math.random() * RAETSEL_B.length);
  return { a: t.a, b: t.b };
}

export function melden() {
  const naechste = naechstesStockwerk();
  L()?.fortschritt?.({
    geloest: geloestGesamt(),
    gesamt: alleAufgaben(),
    sterne: STOCKWERKE.filter((s) => stockwerkFertig(s.nr)).length,
    sterneMax: STOCKWERKE.length,
    stand: naechste ? `Stockwerk ${naechste.nr}: ${naechste.name}` : 'Haupttresor geöffnet',
  });
}
