// Fortschritt im Browser speichern (localStorage). Bei Kindern sichert /gemeinsam/spiel.js ihn zusätzlich auf dem Server.
import { TASKS, ALL_TASKS, GLIEDER, KELLEN, UMSTELL, DREH, HALLE, KONTROLLE } from './saetze.js';

// Jedes Konto hat seinen eigenen Spielstand (siehe /gemeinsam/spiel.js)
const KEY = window.Lernspiele?.schluessel ? window.Lernspiele.schluessel('satzbahnhof-v1') : 'satzbahnhof-v1';

function load() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || {};
  } catch {
    return {};
  }
}

const fresh = () => ({ done: {}, stamps: {}, intro: false, err: { m1: {}, m2: {}, m3: {}, mix: {} }, ohr: { gut: 0, schief: 0 }, painted: [], finale: false });
export const state = Object.assign({ ...fresh(), name: '', form: 'w', sound: true, teacher: false }, load());

export function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* privater Modus: dann eben ohne Speichern */
  }
  fortschrittMelden();
}

// ---------- Meldungen für die Auswertung der Lehrkräfte (siehe /gemeinsam/spiel.js)
const LS = window.Lernspiele;
const GLEIS = Object.fromEntries(KELLEN.map((k) => [k.id, k.name]));
const SATZ = {};
for (const [liste, wo] of [[UMSTELL, 'Rangierschule'], [DREH, 'Rangierschule'], [HALLE, 'Kuppelhalle'], [KONTROLLE, 'Frachtkontrolle']]) {
  for (const z of liste) {
    const text = z.teile.map((t) => t.text).join(' ');
    SATZ[z.id] = `${wo}: ${text.charAt(0).toUpperCase()}${text.slice(1)}`;
  }
}
// In der Rangierschule heißen die Aufgaben b1 … (Sätze u1 …), dazu die Sortieraufgabe
const titelVon = (id) => SATZ[id] || SATZ['u' + id.slice(1)] || (id === 'sort' ? 'Rangierschule: Züge nach Satzart sortieren' : id);
const FEHLERART = {
  umstellprobe: 'Umstellprobe', zaehlen: 'Satzglieder zählen', praedikat: 'Prädikat finden', sonst: 'Satzglied zusammenpacken',
  aussage: 'Lok im Aussagesatz', 'ja-nein': 'Lok in der Ja/Nein-Frage', nebensatz: 'Lok im Nebensatz', 'w-frage': 'Lok in der W-Frage', aufforderung: 'Lok in der Aufforderung', ausruf: 'Lok im Ausrufesatz',
};
const fehlerTitel = (mode, key) => `${GLEIS[mode] || mode}: ${GLIEDER[key]?.name || FEHLERART[key] || key}`;
let letzteVerwechslung = null;
function fortschrittMelden() {
  if (!LS?.fortschritt) return;
  const offen = ALL_TASKS.find((id) => !state.done[id]);
  LS.fortschritt({
    geloest: ALL_TASKS.filter((id) => state.done[id]).length,
    gesamt: ALL_TASKS.length,
    sterne: ALL_TASKS.filter((id) => state.stamps[id]).length,
    sterneMax: ALL_TASKS.length,
    stand: offen ? titelVon(offen).split(':')[0] : 'Alle Aufgaben gelöst',
  });
}

// Lehrkräfte schalten im Konto-Menü alles frei. ?neustart löscht den Fortschritt
const params = new URLSearchParams(location.search);
state.teacher = !!window.Lernspiele?.allesFrei;
if (params.has('neustart')) {
  Object.assign(state, fresh());
  save();
}
if (params.has('neustart')) history.replaceState(null, '', location.pathname + location.hash);

export const MAX_STAMPS = ALL_TASKS.length;
export const isDone = (id) => !!state.done[id];
export const hasStamp = (id) => !!state.stamps[id];
export const stampCount = () => ALL_TASKS.filter((id) => state.stamps[id]).length;
export const modeDone = (m) => TASKS[m].filter(isDone).length;
export const modeComplete = (m) => TASKS[m].every(isDone);
export const allComplete = () => ALL_TASKS.every(isDone);
export const nextTask = (m) => TASKS[m].find((id) => !isDone(id)) || null;

// Freigeschaltet ist die erste offene Aufgabe eines Modus und alles davor
export function isOpen(m, id) {
  if (state.teacher) return true;
  const list = TASKS[m];
  const i = list.indexOf(id);
  return i === 0 || isDone(list[i - 1]);
}

export function finish(id, stamp) {
  LS?.geloest?.(id, titelVon(id));
  state.done[id] = true;
  if (stamp) state.stamps[id] = true;
  save();
}

// Fehler für die Lehrkraft-Übersicht zählen
export function fehler(mode, key, n = 1) {
  state.err[mode][key] = (state.err[mode][key] || 0) + n;
  // Die Fehlerart ist die Aufgabe; eine gerade gewählte falsche Plakette ist die Antwort
  const antwort = letzteVerwechslung && letzteVerwechslung.richtig === key ? letzteVerwechslung.text : '';
  letzteVerwechslung = null;
  for (let i = 0; i < n; i++) LS?.falsch?.(`${mode}-${key}`, fehlerTitel(mode, key), antwort);
  save();
}
export function verwechslung(richtig, gewaehlt) {
  letzteVerwechslung = { richtig, text: gewaehlt === 'adv' ? 'Adverbiale Bestimmung' : GLIEDER[gewaehlt]?.name || gewaehlt };
  const k = `${richtig}>${gewaehlt}`;
  state.err.mix[k] = (state.err.mix[k] || 0) + 1;
  save();
}

export function addPainted(list) {
  for (const p of list) if (!state.painted.some((q) => q.k === p.k)) state.painted.push(p);
  save();
}

fortschrittMelden();
