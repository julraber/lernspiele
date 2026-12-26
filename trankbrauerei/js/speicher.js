// Spielstand im localStorage, je Konto ein eigener Schlüssel. Bei Kindern sichert die Plattform ihn auf dem Server.
// Getippte Zahlen werden nie gespeichert, nur Fehlerart und Aufgabe.
import { STATIONEN, aufgabenVon } from './aufgaben.js';
import { ARTEN } from './mathe.js';

const L = () => window.Lernspiele;
const KEY = L()?.schluessel ? L().schluessel('trankbrauerei-v1') : 'trankbrauerei-v1';

const leer = () => ({
  v: 1,
  aufgaben: {},   // Kennung -> { geloest, fehler, anhieb, druck, phase, ersatz, beispiel }
  fehlerLog: [],  // { art, id }, die letzten 40
  labor: { regal: [], drei: false, vier: [], riesen: [] },
  intro: false,
});

function laden() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && typeof s === 'object') { const l = leer(); return { ...l, ...s, labor: { ...l.labor, ...s.labor } }; }
  } catch (e) { /* beschädigter Stand: neu beginnen */ }
  return leer();
}
const stand = laden();

export const get = () => stand;
export const allesFrei = () => L()?.allesFrei === true;
export function speichern() {
  try { localStorage.setItem(KEY, JSON.stringify(stand)); } catch (e) { /* Speicher voll oder gesperrt */ }
  melden();
}

export const neueAufgabe = () => ({ geloest: false, fehler: 0, anhieb: false, druck: 0, phase: '', ersatz: null, beispiel: null });
export const aufgabe = (id) => (stand.aufgaben[id] ||= neueAufgabe());
export const istGeloest = (id) => !!stand.aufgaben[id]?.geloest;

// Gemeldet wird nur die feste Bezeichnung der Fehlerart, nie die Eingabe
export function fehlerMelden(t, art) {
  stand.fehlerLog.push({ art, id: t.id });
  if (stand.fehlerLog.length > 40) stand.fehlerLog.shift();
  L()?.falsch?.(t.id, t.titel, ARTEN[art]);
}
export function geloestMelden(id, titel) { L()?.geloest?.(id, titel); }

// ---------- Stationen

const ALLE = STATIONEN.map((s) => aufgabenVon(s.nr));
export const aufgabeZu = (id) => ALLE.flat().find((t) => t.id === id);
export const gesamt = (nr) => ALLE[nr - 1].length;
export const anzahl = (nr) => ALLE[nr - 1].filter((t) => istGeloest(t.id)).length;
export const fertig = (nr) => anzahl(nr) >= STATIONEN[nr - 1].pflicht;
export const offen = (nr) => allesFrei() || nr === 1 || fertig(nr - 1);
export const laborOffen = () => allesFrei() || fertig(5);
export const naechsteStation = () => STATIONEN.find((s) => !fertig(s.nr)) || null;
export const gesamtAlle = () => ALLE.flat().length;
export const anzahlAlle = () => STATIONEN.reduce((n, s) => n + anzahl(s.nr), 0);

// ---------- Braubericht: Anteil der bearbeiteten Aufgaben, die auf Anhieb gelöst wurden

export const FAEHIGKEITEN = [
  { name: 'Kürzen', stationen: [1], uebung: 1, regel: 'Zähler und Nenner durch dieselbe Zahl teilen, bis es nicht mehr geht.' },
  { name: 'Erweitern', stationen: [2], uebung: 2, regel: 'Zähler und Nenner mit derselben Zahl multiplizieren.' },
  { name: 'Addieren', stationen: [3, 4], uebung: 4, regel: 'Erst gemeinsamer Nenner, dann die Zähler addieren. Der Nenner bleibt.' },
];
export function faehigkeit(f) {
  const t = f.stationen.flatMap((n) => ALLE[n - 1]).map((x) => stand.aufgaben[x.id]).filter((a) => a && (a.geloest || a.fehler));
  const gut = t.filter((a) => a.geloest && a.anhieb).length;
  const q = t.length ? gut / t.length : null;
  return { gut, von: t.length, rang: q === null ? null : q >= 0.8 ? 'Braumeister' : q >= 0.5 ? 'Geselle' : 'Lehrling' };
}
export function haeufigsterFehler() {
  const z = {};
  for (const f of stand.fehlerLog) (z[f.art] ||= []).push(f.id);
  const [art, ids] = Object.entries(z).sort((a, b) => b[1].length - a[1].length)[0] || [];
  return art ? { art, id: ids[ids.length - 1], mal: ids.length } : null;
}

export function melden() {
  const n = naechsteStation();
  L()?.fortschritt?.({
    geloest: anzahlAlle(), gesamt: gesamtAlle(),
    sterne: STATIONEN.filter((s) => fertig(s.nr)).length, sterneMax: STATIONEN.length,
    stand: n ? `Station ${n.nr}: ${n.name}` : 'Meistertrank gebraut',
  });
}
