// Fortschritt im Browser speichern (localStorage). Keine Daten verlassen das Gerät.
import { TASKS, ALL_TASKS } from './saetze.js';

const KEY = 'satzbahnhof-v1';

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
}

// ?lehrkraft schaltet alles frei, ?lehrkraft=aus wieder ab, ?neustart löscht den Fortschritt
const params = new URLSearchParams(location.search);
if (params.has('lehrkraft')) {
  state.teacher = params.get('lehrkraft') !== 'aus';
  save();
}
if (params.has('neustart')) {
  Object.assign(state, fresh());
  save();
}
if (params.has('lehrkraft') || params.has('neustart')) history.replaceState(null, '', location.pathname + location.hash);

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
  state.done[id] = true;
  if (stamp) state.stamps[id] = true;
  save();
}

// Fehler für die Lehrkraft-Übersicht zählen
export function fehler(mode, key, n = 1) {
  state.err[mode][key] = (state.err[mode][key] || 0) + n;
  save();
}
export function verwechslung(richtig, gewaehlt) {
  const k = `${richtig}>${gewaehlt}`;
  state.err.mix[k] = (state.err.mix[k] || 0) + 1;
  save();
}

export function addPainted(list) {
  for (const p of list) if (!state.painted.some((q) => q.k === p.k)) state.painted.push(p);
  save();
}
