// Fortschritt im Browser speichern (localStorage). Bei Kindern sichert /gemeinsam/spiel.js ihn zusätzlich auf dem Server.
import { CLUES, CHAPTERS } from './scenes.js';

// Jedes Konto hat seinen eigenen Spielstand (siehe /gemeinsam/spiel.js)
const KEY = window.Lernspiele?.schluessel ? window.Lernspiele.schluessel('pronomen-detektive-v1') : 'pronomen-detektive-v1';

function load() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || {};
  } catch {
    return {};
  }
}

export const state = Object.assign({ done: {}, lupen: {}, solved: false, name: '', form: 'm', avatar: 'lea', trophy: false, teacher: false }, load());

export function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* privater Modus: dann eben ohne Speichern */
  }  fortschrittMelden();
}

// Zusammenfassung für die Auswertung der Lehrkräfte (auch gleich beim Öffnen)
function fortschrittMelden() {
  const offen = CLUES.findIndex((h) => !state.done[h.id]);
  window.Lernspiele?.fortschritt?.({
    geloest: CLUES.filter((h) => state.done[h.id]).length,
    gesamt: CLUES.length,
    sterne: Object.values(state.done).reduce((a, b) => a + b, 0),
    sterneMax: CLUES.length * 3,
    stand: offen < 0 ? 'Alle Hinweise gelöst' : `Hinweis ${offen + 1}`,
  });
}

// Lehrkräfte schalten im Konto-Menü alles frei. ?neustart löscht den Fortschritt
const params = new URLSearchParams(location.search);
state.teacher = !!window.Lernspiele?.allesFrei;
if (params.has('neustart')) {
  Object.assign(state, { done: {}, lupen: {}, solved: false, trophy: false });
  save();
}
if (params.has('neustart')) history.replaceState(null, '', location.pathname + location.hash);

export const MAX_STARS = CLUES.length * 3;
export const STARS_NEEDED = MAX_STARS - 2; // zwei kleine Fehler sind erlaubt
export const LUPEN_NEEDED = 20;

export const isDone = (id) => !!state.done[id];
export const starsOf = (id) => state.done[id] || 0;
export const hasLupe = (id) => !!state.lupen[id];
export const totalStars = () => Object.values(state.done).reduce((a, b) => a + b, 0);
export const totalLupen = () => Object.values(state.lupen).filter(Boolean).length;
export const doneCount = () => CLUES.filter((h) => isDone(h.id)).length;

export function finish(id, stars) {
  state.done[id] = Math.max(state.done[id] || 0, stars);
  save();
}

export function giveLupe(id) {
  state.lupen[id] = true;
  save();
}

export function isUnlocked(h) {
  if (state.teacher) return true;
  const i = CLUES.indexOf(h);
  return i === 0 || isDone(CLUES[i - 1].id);
}

export const nextClue = () => CLUES.find((h) => !isDone(h.id)) || null;
export const chapterDone = (ci) => CHAPTERS[ci].clues.every((h) => isDone(h.id));
export const lineupOpen = () => state.teacher || doneCount() === CLUES.length;
export const features = () => CLUES.filter((h) => h.feature && (state.teacher || isDone(h.id)));

// Ränge nach Sternen. Der letzte Titel braucht zusätzlich goldene Lupen.
const RANKS = [
  [0, 'Hilfsdetektiv', 'Hilfsdetektivin'],
  [18, 'Spurensucher', 'Spurensucherin'],
  [36, 'Kommissar', 'Kommissarin'],
  [54, 'Hauptkommissar', 'Hauptkommissarin'],
  [MAX_STARS, 'Meisterdetektiv', 'Meisterdetektivin'],
];
export const WORLD_TITLE = ['Weltbester Detektiv', 'Weltbeste Detektivin'];

export const worldBest = () => totalStars() >= STARS_NEEDED && totalLupen() >= LUPEN_NEEDED;

export function rank() {
  const f = state.form === 'w' ? 2 : 1;
  if (worldBest()) return { title: WORLD_TITLE[f - 1], next: null, world: true };
  const st = totalStars();
  let i = 0;
  while (i + 1 < RANKS.length && st >= RANKS[i + 1][0]) i++;
  const nx = RANKS[i + 1];
  return {
    title: RANKS[i][f],
    next: nx ? { title: nx[f], missing: nx[0] - st } : { title: WORLD_TITLE[f - 1], missing: 0, lupen: LUPEN_NEEDED - totalLupen() },
    world: false,
  };
}

fortschrittMelden();
